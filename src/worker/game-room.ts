import { DurableObject } from "cloudflare:workers";
import type {
  ClientMessage,
  ClientRole,
  CoupleMode,
  GameId,
  PlayableGameId,
  Player,
  RoomPrivateState,
  RoomPublicState,
  ServerMessage,
} from "../shared/protocol";
import {
  addMontagsmalerStroke,
  advanceMontagsmalerTurn,
  chooseMontagsmalerWord,
  clearMontagsmalerCanvas,
  createMontagsmalerState,
  getNextMontagsmalerAlarm,
  submitMontagsmalerGuess,
  tickMontagsmaler,
  toMontagsmalerPrivate,
  toMontagsmalerPublic,
  undoMontagsmalerStroke,
  type MontagsmalerInternal,
} from "./engines/montagsmaler";
import {
  createWerwolfState,
  handleWerwolfAmorPick,
  handleWerwolfDayVote,
  handleWerwolfHunterShoot,
  handleWerwolfReady,
  handleWerwolfSeerInspect,
  handleWerwolfSkipPhase,
  handleWerwolfWitchAct,
  handleWerwolfWolfVote,
  tickWerwolf,
  toWerwolfPrivate,
  toWerwolfPublic,
  type WerwolfInternal,
} from "./engines/werwolf";
import {
  createCoupleMonopolyState,
  finishCoupleGame,
  handleCoupleBuyField,
  handleCoupleBackOut,
  handleCoupleChooseCover,
  handleCoupleCompleteCard,
  handleCouplePassBuy,
  handleCouplePlayWildcard,
  handleCoupleRedeemVoucher,
  handleCoupleRoll,
  handleCoupleSetAlias,
  handleCoupleStartTimer,
  handleCoupleStoryReady,
  handleCoupleUpgradeField,
  handleCoupleUseFreePass,
  toCoupleMonopolyPublic,
  type CoupleMonopolyInternal,
} from "./engines/couple-monopoly";

import {
  createMonopolyState,
  finishMonopolyGame,
  handleMonopolyBuildHouse,
  handleMonopolyBuy,
  handleMonopolyEndTurn,
  handleMonopolyPassBuy,
  handleMonopolyPayBail,
  handleMonopolyRoll,
  toMonopolyPublic,
  type MonopolyInternal,
} from "./engines/monopoly";

interface SocketAttachment {
  role: ClientRole;
  playerId?: string;
}

interface PersistedRoomState {
  roomCode: string;
  activeGame: GameId;
  selectedLobbyGame: PlayableGameId | null;
  players: Player[];
  selectedCoupleMode: CoupleMode;
  coupleMaxRounds: number;
  montagsmalerRounds: number;
  montagsmalerDuration: number;
  werwolfDiscussionSec: number;
  montagsmaler: MontagsmalerInternal | null;
  werwolf: WerwolfInternal | null;
  monopoly: MonopolyInternal | null;
  coupleMonopoly: CoupleMonopolyInternal | null;
}

const PLAYER_COLORS = [
  "#38bdf8",
  "#f43f5e",
  "#a855f7",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
  "#f97316",
  "#84cc16",
];

function createDefaultRoom(roomCode: string): PersistedRoomState {
  return {
    roomCode,
    activeGame: "lobby",
    selectedLobbyGame: null,
    players: [],
    selectedCoupleMode: "romantic",
    coupleMaxRounds: 16,
    montagsmalerRounds: 2,
    montagsmalerDuration: 75,
    werwolfDiscussionSec: 150,
    montagsmaler: null,
    werwolf: null,
    monopoly: null,
    coupleMonopoly: null,
  };
}

export class GameRoom extends DurableObject<Env> {
  private room: PersistedRoomState | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_kv (
          k TEXT PRIMARY KEY,
          v TEXT NOT NULL
        )
      `);
      this.loadFromStorage();
    });
  }

  private loadFromStorage(): void {
    const rows = this.ctx.storage.sql
      .exec<{ v: string }>("SELECT v FROM room_kv WHERE k = 'state'")
      .toArray();
    if (rows.length > 0) {
      try {
        this.room = JSON.parse(rows[0].v) as PersistedRoomState;
      } catch {
        this.room = null;
      }
    }
  }

  private ensureRoom(roomCode: string): PersistedRoomState {
    if (!this.room) {
      this.room = createDefaultRoom(roomCode);
      this.saveRoom();
    } else if (roomCode && this.room.roomCode !== roomCode) {
      this.room.roomCode = roomCode;
      this.saveRoom();
    }
    return this.room;
  }

  private saveRoom(): void {
    if (!this.room) return;
    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO room_kv (k, v) VALUES ('state', ?)",
      JSON.stringify(this.room)
    );
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const roomCode = (url.searchParams.get("code") ?? "ROOM").toUpperCase();
    const roleParam = url.searchParams.get("role") === "tv" ? "tv" : "player";

    if (request.headers.get("Upgrade") !== "websocket") {
      const state = this.ensureRoom(roomCode);
      return Response.json({
        roomCode: state.roomCode,
        activeGame: state.activeGame,
        playerCount: state.players.filter((p) => p.connected).length,
      });
    }

    this.ensureRoom(roomCode);

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);
    const attachment: SocketAttachment = { role: roleParam };
    server.serializeAttachment(attachment);

    this.sendToSocket(server, {
      type: "welcome",
      role: roleParam,
      roomCode,
    });
    this.sendStateToSocket(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== "string") return;
    const room = this.ensureRoom(this.room?.roomCode ?? "ROOM");
    const attachment = (ws.deserializeAttachment() as SocketAttachment | null) ?? {
      role: "player" as ClientRole,
    };

    let msg: ClientMessage;
    try {
      msg = JSON.parse(message) as ClientMessage;
    } catch {
      this.sendToSocket(ws, { type: "error", message: "Ungültige Nachricht." });
      return;
    }

    const now = Date.now();

    switch (msg.type) {
      case "tv_hello": {
        attachment.role = "tv";
        ws.serializeAttachment(attachment);
        this.sendStateToSocket(ws);
        return;
      }

      case "player_join": {
        const cleanName = msg.name.trim().slice(0, 18);
        if (!cleanName) {
          this.sendToSocket(ws, { type: "error", message: "Bitte gib einen Namen ein." });
          return;
        }
        const avatar = msg.avatar?.trim().slice(0, 4) || "🎮";

        // Reconnect existing player if matching msg.playerId or already attached to this socket
        const effectivePlayerId = msg.playerId || attachment.playerId;
        let player = effectivePlayerId
          ? room.players.find((p) => p.id === effectivePlayerId)
          : undefined;

        if (player) {
          player.name = cleanName;
          player.avatar = avatar;
          player.connected = true;
        } else {
          if (room.players.length >= 12) {
            this.sendToSocket(ws, {
              type: "error",
              message: "Der Raum ist voll (maximal 12 Spieler).",
            });
            return;
          }
          const newId = crypto.randomUUID().slice(0, 8);
          const color = PLAYER_COLORS[room.players.length % PLAYER_COLORS.length];
          const hasHost = room.players.some((p) => p.isHost && p.connected);
          player = {
            id: newId,
            name: cleanName,
            avatar,
            color,
            connected: true,
            isHost: !hasHost,
            joinedAt: now,
          };
          room.players.push(player);
        }

        attachment.role = "player";
        attachment.playerId = player.id;
        ws.serializeAttachment(attachment);

        this.ensureHost(room);
        this.saveRoom();
        this.sendToSocket(ws, {
          type: "welcome",
          role: "player",
          playerId: player.id,
          roomCode: room.roomCode,
        });
        this.broadcastState();
        return;
      }

      case "kick_player": {
        if (!this.isHostOrTv(room, attachment)) return;
        room.players = room.players.filter((p) => p.id !== msg.targetId);
        // Detach any open socket belonging to the kicked player and notify them
        for (const sock of this.ctx.getWebSockets()) {
          const att = sock.deserializeAttachment() as SocketAttachment | null;
          if (att?.playerId === msg.targetId) {
            sock.serializeAttachment({ role: "player" });
            this.sendToSocket(sock, {
              type: "error",
              message: "Du wurdest aus der Lobby entfernt.",
            });
          }
        }
        this.ensureHost(room);
        this.saveRoom();
        this.broadcastState();
        return;
      }

      case "update_lobby_settings": {
        if (!this.isHostOrTv(room, attachment)) return;
        if (msg.coupleMode) room.selectedCoupleMode = msg.coupleMode;
        if (typeof msg.coupleMaxRounds === "number") {
          room.coupleMaxRounds = msg.coupleMaxRounds;
        }
        if (typeof msg.montagsmalerRounds === "number") {
          room.montagsmalerRounds = Math.max(1, Math.min(4, msg.montagsmalerRounds));
        }
        if (typeof msg.montagsmalerDuration === "number") {
          room.montagsmalerDuration = Math.max(45, Math.min(120, msg.montagsmalerDuration));
        }
        if (typeof msg.werwolfDiscussionSec === "number") {
          room.werwolfDiscussionSec = Math.max(60, Math.min(300, msg.werwolfDiscussionSec));
        }
        this.saveRoom();
        this.broadcastState();
        return;
      }

      case "select_lobby_game": {
        if (!this.isHostOrTv(room, attachment)) return;
        room.selectedLobbyGame = msg.game;
        this.saveRoom();
        this.broadcastState();
        return;
      }

      case "start_game": {
        if (!this.isHostOrTv(room, attachment)) {
          this.sendToSocket(ws, {
            type: "error",
            message: "Nur der Host (👑) oder der TV kann ein Spiel starten.",
          });
          return;
        }
        const activePlayers = room.players.filter((p) => p.connected);
        const list = activePlayers.length > 0 ? activePlayers : room.players;

        if (msg.game === "montagsmaler") {
          if (list.length < 2) {
            this.sendToSocket(ws, {
              type: "error",
              message: "Für Montagsmaler braucht ihr mindestens 2 Spieler.",
            });
            return;
          }
          room.activeGame = "montagsmaler";
          room.montagsmaler = createMontagsmalerState(
            list,
            room.montagsmalerRounds,
            room.montagsmalerDuration,
            now
          );
          room.werwolf = null;
          room.monopoly = null;
          room.coupleMonopoly = null;
          await this.scheduleAlarm(getNextMontagsmalerAlarm(room.montagsmaler, now));
        } else if (msg.game === "werwolf") {
          if (list.length < 3) {
            this.sendToSocket(ws, {
              type: "error",
              message: "Für Werwolf braucht ihr mindestens 3 Spieler (empfohlen ab 4).",
            });
            return;
          }
          room.activeGame = "werwolf";
          room.werwolf = createWerwolfState(list, room.werwolfDiscussionSec, now);
          room.montagsmaler = null;
          room.monopoly = null;
          room.coupleMonopoly = null;
          await this.scheduleAlarm(room.werwolf.phaseEndsAt);
        } else if (msg.game === "monopoly") {
          if (list.length < 2) {
            this.sendToSocket(ws, {
              type: "error",
              message: "Für Monopoly braucht ihr mindestens 2 verbundene Handys.",
            });
            return;
          }
          room.activeGame = "monopoly";
          room.monopoly = createMonopolyState(list);
          room.montagsmaler = null;
          room.werwolf = null;
          room.coupleMonopoly = null;
          await this.scheduleAlarm(null);
        } else if (msg.game === "couple-monopoly") {
          if (list.length < 2) {
            this.sendToSocket(ws, {
              type: "error",
              message: "Für Herz & Funke (Paar-Monopoly) braucht ihr 2 verbundene Handys.",
            });
            return;
          }
          room.activeGame = "couple-monopoly";
          room.coupleMonopoly = createCoupleMonopolyState(
            list.slice(0, 2),
            room.selectedCoupleMode,
            room.coupleMaxRounds
          );
          room.montagsmaler = null;
          room.werwolf = null;
          room.monopoly = null;
          await this.scheduleAlarm(null);
        }

        console.log(
          JSON.stringify({
            event: "game_started",
            roomCode: room.roomCode,
            game: room.activeGame,
            players: list.length,
          })
        );
        this.saveRoom();
        this.broadcastState();
        return;
      }

      case "return_lobby": {
        if (!this.isHostOrTv(room, attachment)) return;
        room.activeGame = "lobby";
        room.selectedLobbyGame = null;
        room.montagsmaler = null;
        room.werwolf = null;
        room.monopoly = null;
        room.coupleMonopoly = null;
        await this.scheduleAlarm(null);
        this.saveRoom();
        this.broadcastState();
        return;
      }

      /* ===== MONTAGSMALER ACTIONS ===== */
      case "mm_choose_word": {
        if (!room.montagsmaler || !attachment.playerId) return;
        if (chooseMontagsmalerWord(room.montagsmaler, attachment.playerId, msg.word, now)) {
          await this.scheduleAlarm(getNextMontagsmalerAlarm(room.montagsmaler, now));
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mm_stroke": {
        if (!room.montagsmaler || !attachment.playerId) return;
        if (addMontagsmalerStroke(room.montagsmaler, attachment.playerId, msg.stroke)) {
          this.saveRoom();
          // Stream stroke directly for ultra-low latency on TV!
          this.broadcastRaw({ type: "draw_stroke", stroke: msg.stroke }, ws);
        }
        return;
      }

      case "mm_clear": {
        if (!room.montagsmaler || !attachment.playerId) return;
        if (clearMontagsmalerCanvas(room.montagsmaler, attachment.playerId)) {
          this.saveRoom();
          this.broadcastRaw({ type: "draw_clear" });
        }
        return;
      }

      case "mm_undo": {
        if (!room.montagsmaler || !attachment.playerId) return;
        const removedId = undoMontagsmalerStroke(room.montagsmaler, attachment.playerId);
        if (removedId) {
          this.saveRoom();
          this.broadcastRaw({ type: "draw_undo", strokeId: removedId });
        }
        return;
      }

      case "mm_guess": {
        if (!room.montagsmaler || !attachment.playerId) return;
        const player = room.players.find((p) => p.id === attachment.playerId);
        if (!player) return;
        const connectedIds = room.players
          .filter((p) => p.connected)
          .map((p) => p.id);
        const res = submitMontagsmalerGuess(
          room.montagsmaler,
          player,
          msg.text,
          connectedIds,
          now
        );
        if (res.changed) {
          if (res.roundEnded) {
            await this.scheduleAlarm(getNextMontagsmalerAlarm(room.montagsmaler, now));
          }
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mm_next_turn": {
        if (!room.montagsmaler || !this.isHostOrTv(room, attachment)) return;
        if (room.montagsmaler.phase === "round_end") {
          advanceMontagsmalerTurn(room.montagsmaler, room.players, now);
          await this.scheduleAlarm(getNextMontagsmalerAlarm(room.montagsmaler, now));
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      /* ===== WERWOLF ACTIONS ===== */
      case "ww_ready": {
        if (!room.werwolf || !attachment.playerId) return;
        if (handleWerwolfReady(room.werwolf, attachment.playerId, room.players, now)) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_amor_pick": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfAmorPick(
            room.werwolf,
            attachment.playerId,
            msg.targets,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_wolf_vote": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfWolfVote(
            room.werwolf,
            attachment.playerId,
            msg.targetId,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_seer_inspect": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfSeerInspect(
            room.werwolf,
            attachment.playerId,
            msg.targetId,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_witch_act": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfWitchAct(
            room.werwolf,
            attachment.playerId,
            msg.heal,
            msg.poisonTargetId,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_start_vote":
      case "ww_next_phase": {
        if (!room.werwolf || !this.isHostOrTv(room, attachment)) return;
        if (handleWerwolfSkipPhase(room.werwolf, room.players, now)) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_day_vote": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfDayVote(
            room.werwolf,
            attachment.playerId,
            msg.targetId,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "ww_hunter_shoot": {
        if (!room.werwolf || !attachment.playerId) return;
        if (
          handleWerwolfHunterShoot(
            room.werwolf,
            attachment.playerId,
            msg.targetId,
            room.players,
            now
          )
        ) {
          await this.scheduleAlarm(room.werwolf.phaseEndsAt || null);
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      /* ===== PAAR-MONOPOLY ACTIONS ===== */
      case "cm_set_alias": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleSetAlias(room.coupleMonopoly, attachment.playerId, msg.alias)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_story_ready": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleStoryReady(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_play_wildcard": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (
          handleCouplePlayWildcard(
            room.coupleMonopoly,
            attachment.playerId,
            msg.wildcardId,
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_roll": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleRoll(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_buy_field": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleBuyField(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_upgrade_field": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleUpgradeField(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_pass_buy": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCouplePassBuy(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_choose_cover": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (
          handleCoupleChooseCover(
            room.coupleMonopoly,
            attachment.playerId,
            msg.tier,
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_choose_rent_pay": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (
          handleCoupleChooseCover(
            room.coupleMonopoly,
            attachment.playerId,
            "base",
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_choose_rent_dare": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (
          handleCoupleChooseCover(
            room.coupleMonopoly,
            attachment.playerId,
            "bold",
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_start_timer": {
        if (!room.coupleMonopoly) return;
        if (handleCoupleStartTimer(room.coupleMonopoly, now)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_complete_card": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleCompleteCard(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_use_free_pass": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleUseFreePass(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_back_out": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (handleCoupleBackOut(room.coupleMonopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_redeem_voucher": {
        if (!room.coupleMonopoly || !attachment.playerId) return;
        if (
          handleCoupleRedeemVoucher(
            room.coupleMonopoly,
            attachment.playerId,
            msg.voucherId,
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "cm_finish_game": {
        if (!room.coupleMonopoly || !this.isHostOrTv(room, attachment)) return;
        finishCoupleGame(room.coupleMonopoly, room.players);
        this.saveRoom();
        this.broadcastState();
        return;
      }

      /* ===== CLASSIC MONOPOLY ACTIONS ===== */
      case "mp_roll": {
        if (!room.monopoly || !attachment.playerId) return;
        if (handleMonopolyRoll(room.monopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_pay_bail": {
        if (!room.monopoly || !attachment.playerId) return;
        if (handleMonopolyPayBail(room.monopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_buy": {
        if (!room.monopoly || !attachment.playerId) return;
        if (handleMonopolyBuy(room.monopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_pass_buy": {
        if (!room.monopoly || !attachment.playerId) return;
        if (handleMonopolyPassBuy(room.monopoly, attachment.playerId)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_build_house": {
        if (!room.monopoly || !attachment.playerId) return;
        if (
          handleMonopolyBuildHouse(
            room.monopoly,
            attachment.playerId,
            msg.fieldIndex,
            room.players
          )
        ) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_end_turn": {
        if (!room.monopoly || !attachment.playerId) return;
        if (handleMonopolyEndTurn(room.monopoly, attachment.playerId, room.players)) {
          this.saveRoom();
          this.broadcastState();
        }
        return;
      }

      case "mp_finish_game": {
        if (!room.monopoly || !this.isHostOrTv(room, attachment)) return;
        finishMonopolyGame(room.monopoly, room.players);
        this.saveRoom();
        this.broadcastState();
        return;
      }
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.handleDisconnect(ws);
  }

  private handleDisconnect(ws: WebSocket): void {
    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    if (!attachment?.playerId || !this.room) return;

    // Check if player still has another open socket
    const stillConnected = this.ctx.getWebSockets().some((other) => {
      if (other === ws) return false;
      const att = other.deserializeAttachment() as SocketAttachment | null;
      return att?.playerId === attachment.playerId;
    });

    if (!stillConnected) {
      const player = this.room.players.find((p) => p.id === attachment.playerId);
      if (player) {
        player.connected = false;
        this.ensureHost(this.room);
        this.saveRoom();
        this.broadcastState();
      }
    }
  }

  async alarm(): Promise<void> {
    if (!this.room) return;
    const now = Date.now();

    if (this.room.activeGame === "montagsmaler" && this.room.montagsmaler) {
      const res = tickMontagsmaler(this.room.montagsmaler, this.room.players, now);
      await this.scheduleAlarm(res.nextAlarmAt);
      if (res.changed) {
        this.saveRoom();
        this.broadcastState();
      }
    } else if (this.room.activeGame === "werwolf" && this.room.werwolf) {
      const res = tickWerwolf(this.room.werwolf, this.room.players, now);
      await this.scheduleAlarm(res.nextAlarmAt);
      if (res.changed) {
        this.saveRoom();
        this.broadcastState();
      }
    }
  }

  private async scheduleAlarm(targetMs: number | null): Promise<void> {
    if (targetMs && targetMs > 0) {
      await this.ctx.storage.setAlarm(Math.max(Date.now() + 250, targetMs));
    } else {
      await this.ctx.storage.deleteAlarm();
    }
  }

  private ensureHost(room: PersistedRoomState): void {
    const connected = room.players.filter((p) => p.connected);
    if (connected.some((p) => p.isHost)) return;
    for (const p of room.players) p.isHost = false;
    if (connected.length > 0) {
      connected[0].isHost = true;
    } else if (room.players.length > 0) {
      room.players[0].isHost = true;
    }
  }

  private isHostOrTv(room: PersistedRoomState, att: SocketAttachment): boolean {
    if (att.role === "tv") return true;
    if (!att.playerId) return false;
    return Boolean(room.players.find((p) => p.id === att.playerId && p.isHost));
  }

  private buildPublicState(): RoomPublicState {
    const room = this.ensureRoom(this.room?.roomCode ?? "ROOM");
    return {
      roomCode: room.roomCode,
      activeGame: room.activeGame,
      selectedLobbyGame: room.selectedLobbyGame ?? null,
      players: room.players,
      selectedCoupleMode: room.selectedCoupleMode,
      coupleMaxRounds: room.coupleMaxRounds,
      montagsmalerRounds: room.montagsmalerRounds,
      montagsmalerDuration: room.montagsmalerDuration,
      werwolfDiscussionSec: room.werwolfDiscussionSec,
      montagsmaler: room.montagsmaler
        ? toMontagsmalerPublic(room.montagsmaler)
        : null,
      werwolf: room.werwolf ? toWerwolfPublic(room.werwolf) : null,
      monopoly: room.monopoly ? toMonopolyPublic(room.monopoly) : null,
      coupleMonopoly: room.coupleMonopoly
        ? toCoupleMonopolyPublic(room.coupleMonopoly)
        : null,
      serverTime: Date.now(),
    };
  }

  private buildPrivateState(playerId: string): RoomPrivateState {
    const room = this.ensureRoom(this.room?.roomCode ?? "ROOM");
    return {
      playerId,
      montagsmaler: room.montagsmaler
        ? toMontagsmalerPrivate(room.montagsmaler, playerId)
        : undefined,
      werwolf: room.werwolf
        ? toWerwolfPrivate(room.werwolf, playerId, room.players)
        : undefined,
    };
  }

  private sendStateToSocket(ws: WebSocket): void {
    const att = ws.deserializeAttachment() as SocketAttachment | null;
    const publicState = this.buildPublicState();
    const privateState =
      att?.role === "player" && att.playerId
        ? this.buildPrivateState(att.playerId)
        : undefined;

    this.sendToSocket(ws, {
      type: "state",
      publicState,
      privateState,
    });
  }

  private broadcastState(): void {
    const publicState = this.buildPublicState();
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment() as SocketAttachment | null;
      const privateState =
        att?.role === "player" && att.playerId
          ? this.buildPrivateState(att.playerId)
          : undefined;
      this.sendToSocket(ws, {
        type: "state",
        publicState,
        privateState,
      });
    }
  }

  private broadcastRaw(msg: ServerMessage, exclude?: WebSocket): void {
    const payload = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exclude) continue;
      try {
        ws.send(payload);
      } catch {
        // Ignore broken sockets; close event will clean up
      }
    }
  }

  private sendToSocket(ws: WebSocket, msg: ServerMessage): void {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Ignore closed socket
    }
  }
}
