import {
  COUPLE_BOARD,
  COUPLE_MODES,
  getFieldChallenge,
  HEART_QUESTIONS,
  SPARK_CARDS,
  SURPRISE_EVENTS,
  WISH_VOUCHERS,
} from "../../shared/data/couple-monopoly";
import type {
  ActiveCoupleCard,
  CoupleMode,
  CoupleMonopolyPublicState,
  Player,
  WishVoucher,
} from "../../shared/protocol";

export interface CoupleMonopolyInternal {
  mode: CoupleMode;
  phase: CoupleMonopolyPublicState["phase"];
  playerIds: [string, string];
  currentTurnIndex: 0 | 1;
  round: number;
  maxRounds: number;
  positions: Record<string, number>;
  sparks: Record<string, number>;
  bondPoints: number;
  ownership: Record<number, { ownerId: string; level: 1 | 2 }>;
  lastDice: [number, number] | null;
  lastMoveSteps: number;
  activeCard: ActiveCoupleCard | null;
  vouchers: WishVoucher[];
  usedSparkIdx: number[];
  usedHeartIdx: number[];
  usedSurpriseIdx: number[];
  usedVoucherIdx: number[];
  log: string[];
  winnerId: string | null;
  soundCue?: CoupleMonopolyPublicState["soundCue"];
}

const STARTING_SPARKS = 220;
const PASS_START_BONUS = 50;

export function createCoupleMonopolyState(
  players: Player[],
  mode: CoupleMode,
  maxRounds: number
): CoupleMonopolyInternal {
  const p0 = players[0].id;
  const p1 = players[1].id;

  return {
    mode,
    phase: "rolling",
    playerIds: [p0, p1],
    currentTurnIndex: 0,
    round: 1,
    maxRounds,
    positions: { [p0]: 0, [p1]: 0 },
    sparks: { [p0]: STARTING_SPARKS, [p1]: STARTING_SPARKS },
    bondPoints: 0,
    ownership: {},
    lastDice: null,
    lastMoveSteps: 0,
    activeCard: null,
    vouchers: [],
    usedSparkIdx: [],
    usedHeartIdx: [],
    usedSurpriseIdx: [],
    usedVoucherIdx: [],
    log: [
      `Herz & Funke gestartet – ${COUPLE_MODES[mode].name} ${COUPLE_MODES[mode].emoji}`,
    ],
    winnerId: null,
    soundCue: "heart",
  };
}

function activePlayerId(state: CoupleMonopolyInternal): string {
  return state.playerIds[state.currentTurnIndex];
}

function partnerPlayerId(state: CoupleMonopolyInternal): string {
  return state.playerIds[state.currentTurnIndex === 0 ? 1 : 0];
}

function nameOf(players: Player[], id: string): string {
  return players.find((p) => p.id === id)?.name ?? "Spieler";
}

function pushLog(state: CoupleMonopolyInternal, line: string): void {
  state.log.unshift(line);
  if (state.log.length > 10) state.log = state.log.slice(0, 10);
}

function drawFromDeck<T>(list: T[], used: number[]): T {
  if (used.length >= list.length) {
    used.length = 0;
  }
  const available = list
    .map((_, idx) => idx)
    .filter((idx) => !used.includes(idx));
  const chosen = available[Math.floor(Math.random() * available.length)] ?? 0;
  used.push(chosen);
  return list[chosen];
}

function endTurn(state: CoupleMonopolyInternal, players: Player[]): void {
  state.activeCard = null;
  if (state.currentTurnIndex === 1) {
    state.round += 1;
    state.currentTurnIndex = 0;
  } else {
    state.currentTurnIndex = 1;
  }

  if (state.maxRounds > 0 && state.round > state.maxRounds) {
    finishCoupleGame(state, players);
    return;
  }

  state.phase = "rolling";
}

export function handleCoupleRoll(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rolling") return false;
  if (activePlayerId(state) !== playerId) return false;

  // Two balanced dice (1..4 each -> 2..8 steps on a 20-field board for frequent, rich landings)
  const d1 = 1 + Math.floor(Math.random() * 4);
  const d2 = 1 + Math.floor(Math.random() * 4);
  const steps = d1 + d2;
  state.lastDice = [d1, d2];
  state.lastMoveSteps = steps;
  state.soundCue = "dice";

  const oldPos = state.positions[playerId] ?? 0;
  const newPos = (oldPos + steps) % COUPLE_BOARD.length;
  state.positions[playerId] = newPos;

  const actorName = nameOf(players, playerId);
  const partnerId = partnerPlayerId(state);

  if (oldPos + steps >= COUPLE_BOARD.length) {
    state.sparks[playerId] = (state.sparks[playerId] ?? 0) + PASS_START_BONUS;
    pushLog(state, `${actorName} überquert „Unser Abend“ (+${PASS_START_BONUS} ♥)`);
  }

  const field = COUPLE_BOARD[newPos];
  pushLog(state, `${actorName} würfelt ${d1}+${d2} → ${field.emoji} ${field.name}`);

  switch (field.kind) {
    case "start": {
      state.sparks[playerId] = (state.sparks[playerId] ?? 0) + 25;
      pushLog(state, `Perfekte Landung auf Start! +25 ♥ Extra-Funken`);
      endTurn(state, players);
      break;
    }

    case "date": {
      const own = state.ownership[newPos];
      if (!own) {
        state.phase = "buy_or_pass";
      } else if (own.ownerId === playerId) {
        if (own.level === 1 && (state.sparks[playerId] ?? 0) >= (field.upgradeCost ?? 50)) {
          state.phase = "buy_or_pass";
        } else {
          state.sparks[playerId] = (state.sparks[playerId] ?? 0) + 15;
          pushLog(state, `${actorName} genießt das eigene Date-Feld (+15 ♥)`);
          endTurn(state, players);
        }
      } else {
        // Landed on partner's field -> pay sparks OR do romantic/sensual challenge!
        const rent = (field.rent ?? 30) * (own.level === 2 ? 2 : 1);
        const challenge = getFieldChallenge(state.mode, field.index);
        state.activeCard = {
          id: crypto.randomUUID(),
          kind: "field_challenge",
          title: `${field.emoji} ${field.name}`,
          subtitle: `${nameOf(players, own.ownerId)} gehört dieses Date-Feld`,
          prompt: challenge.prompt,
          timerSec: challenge.timerSec,
          timerEndsAt: null,
          actorId: playerId,
          partnerId,
          canPayInstead: true,
          rentAmount: rent,
          fieldIndex: field.index,
        };
        state.phase = "rent_or_dare";
        state.soundCue = "card";
      }
      break;
    }

    case "spark_card": {
      const card = drawFromDeck(SPARK_CARDS[state.mode], state.usedSparkIdx);
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "spark_card",
        title: `✨ ${card.title}`,
        subtitle: "Funken-Karte",
        prompt: card.prompt,
        timerSec: card.timerSec,
        timerEndsAt: null,
        rewardSparks: card.rewardSparks,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "card";
      break;
    }

    case "heart_question": {
      const card = drawFromDeck(HEART_QUESTIONS[state.mode], state.usedHeartIdx);
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "heart_question",
        title: `💌 ${card.title}`,
        subtitle: "Herzensfrage",
        prompt: card.prompt,
        rewardSparks: card.rewardSparks,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "card";
      break;
    }

    case "cuddle_break": {
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "cuddle_break",
        title: "🫂 Kuschelpause",
        subtitle: "Kurze Auszeit nur für euch",
        prompt:
          state.mode === "sensual"
            ? "Rück ganz nah aneinander, legt eure Arme umeinander und genießt 30 Sekunden Stille & Nähe – gekrönt mit einem langsamen Kuss."
            : "Macht es euch 30 Sekunden lang eng im Arm des anderen gemütlich und atmet gemeinsam tief durch.",
        timerSec: 30,
        timerEndsAt: null,
        rewardSparks: 25,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "heart";
      break;
    }

    case "wish_well": {
      const voucherTemplate = drawFromDeck(
        WISH_VOUCHERS[state.mode],
        state.usedVoucherIdx
      );
      const voucher: WishVoucher = {
        id: crypto.randomUUID(),
        ownerId: playerId,
        title: voucherTemplate.title,
        description: voucherTemplate.description,
        redeemed: false,
      };
      state.vouchers.push(voucher);
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "wish_well",
        title: `🌠 ${voucher.title}`,
        subtitle: "Neuer Wunsch-Gutschein gewonnen!",
        prompt: `${voucher.description} (Gespeichert in deinem Handy-Inventar – jederzeit einlösbar!)`,
        rewardSparks: 20,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "heart";
      pushLog(state, `${actorName} zieht den Gutschein „${voucher.title}“!`);
      break;
    }

    case "surprise": {
      const ev = drawFromDeck(SURPRISE_EVENTS[state.mode], state.usedSurpriseIdx);
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "surprise",
        title: `🎁 ${ev.title}`,
        subtitle: "Spontane Überraschung",
        prompt: ev.prompt,
        timerSec: ev.timerSec,
        timerEndsAt: null,
        rewardSparks: ev.rewardSparks,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "card";
      break;
    }
  }

  return true;
}

export function handleCoupleBuyField(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "buy_or_pass") return false;
  if (activePlayerId(state) !== playerId) return false;

  const pos = state.positions[playerId];
  const field = COUPLE_BOARD[pos];
  if (!field || field.kind !== "date") return false;
  if (state.ownership[pos]) return false;

  const price = field.price ?? 60;
  if ((state.sparks[playerId] ?? 0) < price) return false;

  state.sparks[playerId] -= price;
  state.ownership[pos] = { ownerId: playerId, level: 1 };
  state.bondPoints += 5;
  state.soundCue = "buy";
  pushLog(state, `${nameOf(players, playerId)} beansprucht ${field.emoji} ${field.name} (-${price} ♥)`);
  endTurn(state, players);
  return true;
}

export function handleCoupleUpgradeField(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "buy_or_pass") return false;
  if (activePlayerId(state) !== playerId) return false;

  const pos = state.positions[playerId];
  const field = COUPLE_BOARD[pos];
  const own = state.ownership[pos];
  if (!field || !own || own.ownerId !== playerId || own.level !== 1) return false;

  const cost = field.upgradeCost ?? 50;
  if ((state.sparks[playerId] ?? 0) < cost) return false;

  state.sparks[playerId] -= cost;
  own.level = 2;
  state.bondPoints += 8;
  state.soundCue = "buy";
  pushLog(state, `${nameOf(players, playerId)} verzaubert ${field.emoji} ${field.name} auf Stufe 2! ✨`);
  endTurn(state, players);
  return true;
}

export function handleCouplePassBuy(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "buy_or_pass") return false;
  if (activePlayerId(state) !== playerId) return false;
  endTurn(state, players);
  return true;
}

export function handleCouplePayRent(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rent_or_dare" || !state.activeCard) return false;
  if (activePlayerId(state) !== playerId) return false;

  const rent = state.activeCard.rentAmount ?? 30;
  const partnerId = partnerPlayerId(state);
  const actualPaid = Math.min(state.sparks[playerId] ?? 0, rent);
  state.sparks[playerId] = (state.sparks[playerId] ?? 0) - actualPaid;
  state.sparks[partnerId] = (state.sparks[partnerId] ?? 0) + actualPaid;
  state.soundCue = "buy";

  pushLog(
    state,
    `${nameOf(players, playerId)} zahlt ${actualPaid} ♥ Funken an ${nameOf(players, partnerId)}`
  );
  endTurn(state, players);
  return true;
}

export function handleCoupleAcceptDare(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rent_or_dare" || !state.activeCard) return false;
  if (activePlayerId(state) !== playerId) return false;

  state.phase = "card_active";
  state.activeCard.canPayInstead = false;
  state.soundCue = "heart";
  pushLog(state, `${nameOf(players, playerId)} nimmt die Date-Aufgabe an! 🔥`);
  return true;
}

export function handleCoupleStartTimer(
  state: CoupleMonopolyInternal,
  now: number
): boolean {
  if (state.phase !== "card_active" || !state.activeCard) return false;
  if (!state.activeCard.timerSec) return false;
  state.activeCard.timerEndsAt = now + state.activeCard.timerSec * 1000;
  return true;
}

export function handleCoupleCompleteCard(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "card_active" || !state.activeCard) return false;
  // Either partner confirms (typically partner, or actor if wish_well)
  if (!state.playerIds.includes(playerId)) return false;

  const card = state.activeCard;
  const reward = card.rewardSparks ?? 0;
  if (reward > 0) {
    state.sparks[card.actorId] = (state.sparks[card.actorId] ?? 0) + reward;
  }
  state.bondPoints += 12;
  state.soundCue = "heart";

  if (card.kind === "field_challenge") {
    // Small mutual warmth bonus
    state.sparks[card.partnerId] = (state.sparks[card.partnerId] ?? 0) + 15;
    pushLog(state, `Aufgabe erfüllt! +12 Nähe & +15 ♥ Bonus für ${nameOf(players, card.partnerId)}`);
  } else {
    pushLog(state, `${card.title} abgeschlossen! (+${reward} ♥, +12 Nähe)`);
  }

  endTurn(state, players);
  return true;
}

export function handleCoupleRedeemVoucher(
  state: CoupleMonopolyInternal,
  playerId: string,
  voucherId: string,
  players: Player[]
): boolean {
  const v = state.vouchers.find((item) => item.id === voucherId && item.ownerId === playerId);
  if (!v || v.redeemed) return false;
  v.redeemed = true;
  state.bondPoints += 15;
  state.soundCue = "heart";
  pushLog(state, `🌠 ${nameOf(players, playerId)} löst „${v.title}“ ein!`);
  return true;
}

export function finishCoupleGame(
  state: CoupleMonopolyInternal,
  players: Player[]
): void {
  const [p0, p1] = state.playerIds;
  const totalValue = (id: string): number => {
    let val = state.sparks[id] ?? 0;
    for (const [idxStr, own] of Object.entries(state.ownership)) {
      if (own.ownerId === id) {
        const field = COUPLE_BOARD[Number(idxStr)];
        val += (field?.price ?? 50) * own.level;
      }
    }
    return val;
  };

  const s0 = totalValue(p0);
  const s1 = totalValue(p1);
  state.winnerId = s0 >= s1 ? p0 : p1;
  state.phase = "game_over";
  state.activeCard = null;
  state.soundCue = "victory";
  pushLog(
    state,
    `Abend-Auswertung: ${nameOf(players, state.winnerId)} gewinnt mit den meisten Funken! 🥂`
  );
}

export function toCoupleMonopolyPublic(
  state: CoupleMonopolyInternal
): CoupleMonopolyPublicState {
  return {
    mode: state.mode,
    phase: state.phase,
    playerIds: state.playerIds,
    currentTurnIndex: state.currentTurnIndex,
    round: state.round,
    maxRounds: state.maxRounds,
    positions: state.positions,
    sparks: state.sparks,
    bondPoints: state.bondPoints,
    ownership: state.ownership,
    lastDice: state.lastDice,
    lastMoveSteps: state.lastMoveSteps,
    activeCard: state.activeCard,
    vouchers: state.vouchers,
    log: state.log,
    winnerId: state.winnerId,
    soundCue: state.soundCue,
  };
}
