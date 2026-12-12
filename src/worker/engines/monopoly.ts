import {
  CHANCE_CARDS,
  COMMUNITY_CARDS,
  getGroupFieldIndices,
  MONOPOLY_BOARD,
} from "../../shared/data/monopoly";
import type {
  MonopolyPublicState,
  Player,
} from "../../shared/protocol";

export interface MonopolyInternal {
  phase: MonopolyPublicState["phase"];
  playerOrder: string[];
  currentTurnIndex: number;
  round: number;
  positions: Record<string, number>;
  money: Record<string, number>;
  inJail: Record<string, boolean>;
  jailTurns: Record<string, number>;
  bankruptIds: string[];
  ownership: Record<number, { ownerId: string; houses: number }>;
  freeParkingPot: number;
  lastDice: [number, number] | null;
  doublesCount: number;
  extraRollEarned: boolean;
  activeCard: { kind: "chance" | "community"; title: string; text: string } | null;
  pendingBuyIndex: number | null;
  log: string[];
  winnerId: string | null;
  soundCue?: MonopolyPublicState["soundCue"];
}

const STARTING_MONEY = 1500;
const GO_BONUS = 200;
const JAIL_INDEX = 6;
const JAIL_BAIL = 50;

export function createMonopolyState(players: Player[]): MonopolyInternal {
  const order = players.slice(0, 6).map((p) => p.id);
  const positions: Record<string, number> = {};
  const money: Record<string, number> = {};
  const inJail: Record<string, boolean> = {};
  const jailTurns: Record<string, number> = {};

  for (const id of order) {
    positions[id] = 0;
    money[id] = STARTING_MONEY;
    inJail[id] = false;
    jailTurns[id] = 0;
  }

  return {
    phase: "rolling",
    playerOrder: order,
    currentTurnIndex: 0,
    round: 1,
    positions,
    money,
    inJail,
    jailTurns,
    bankruptIds: [],
    ownership: {},
    freeParkingPot: 100,
    lastDice: null,
    doublesCount: 0,
    extraRollEarned: false,
    activeCard: null,
    pendingBuyIndex: null,
    log: [`🎩 Monopoly gestartet mit ${order.length} Spielern (Startkapital: ${STARTING_MONEY} €)`],
    winnerId: null,
    soundCue: "buy",
  };
}

function activePlayerId(state: MonopolyInternal): string {
  return state.playerOrder[state.currentTurnIndex] ?? state.playerOrder[0] ?? "";
}

function nameOf(players: Player[], id: string): string {
  return players.find((p) => p.id === id)?.name ?? "Spieler";
}

function pushLog(state: MonopolyInternal, text: string): void {
  state.log.unshift(text);
  if (state.log.length > 10) state.log = state.log.slice(0, 10);
}

function ownsFullGroup(
  state: MonopolyInternal,
  playerId: string,
  group: string
): boolean {
  const indices = getGroupFieldIndices(group);
  return (
    indices.length > 0 &&
    indices.every((idx) => state.ownership[idx]?.ownerId === playerId)
  );
}

function countOwnedStations(state: MonopolyInternal, ownerId: string): number {
  return MONOPOLY_BOARD.filter(
    (f) => f.kind === "station" && state.ownership[f.index]?.ownerId === ownerId
  ).length;
}

function calculateRent(state: MonopolyInternal, fieldIndex: number): number {
  const field = MONOPOLY_BOARD[fieldIndex];
  const own = state.ownership[fieldIndex];
  if (!field || !own || !field.rents) return 0;

  if (field.kind === "station") {
    const stations = Math.max(1, countOwnedStations(state, own.ownerId));
    return field.rents[Math.min(stations - 1, field.rents.length - 1)] ?? 50;
  }

  const houses = Math.max(0, Math.min(4, own.houses));
  let rent = field.rents[houses] ?? field.rents[0] ?? 20;
  if (houses === 0 && field.group && ownsFullGroup(state, own.ownerId, field.group)) {
    rent *= 2; // Classic Monopoly double rent for full color set!
  }
  return rent;
}

function sendToJail(
  state: MonopolyInternal,
  playerId: string,
  players: Player[],
  reason: string
): void {
  state.positions[playerId] = JAIL_INDEX;
  state.inJail[playerId] = true;
  state.jailTurns[playerId] = 0;
  state.extraRollEarned = false;
  state.doublesCount = 0;
  state.soundCue = "jail";
  pushLog(state, `🚔 ${nameOf(players, playerId)} muss ins Gefängnis! (${reason})`);
}

function transferMoney(
  state: MonopolyInternal,
  fromId: string,
  toId: string | "pot" | "bank",
  amount: number,
  players: Player[]
): void {
  if (amount <= 0) return;
  const available = state.money[fromId] ?? 0;
  const paid = Math.min(Math.max(0, available), amount);
  state.money[fromId] = available - amount;

  if (toId === "pot") {
    state.freeParkingPot += paid;
  } else if (toId !== "bank") {
    state.money[toId] = (state.money[toId] ?? 0) + paid;
  }

  if (state.money[fromId] < 0) {
    declareBankrupt(state, fromId, toId === "pot" || toId === "bank" ? null : toId, players);
  }
}

function declareBankrupt(
  state: MonopolyInternal,
  playerId: string,
  creditorId: string | null,
  players: Player[]
): void {
  if (state.bankruptIds.includes(playerId)) return;
  state.bankruptIds.push(playerId);
  state.money[playerId] = 0;

  // Transfer or release properties
  for (const [idxStr, own] of Object.entries(state.ownership)) {
    if (own.ownerId === playerId) {
      if (creditorId) {
        own.ownerId = creditorId;
        own.houses = 0;
      } else {
        delete state.ownership[Number(idxStr)];
      }
    }
  }

  pushLog(state, `💥 ${nameOf(players, playerId)} ist bankrott und scheidet aus!`);

  const alive = state.playerOrder.filter((id) => !state.bankruptIds.includes(id));
  if (alive.length <= 1) {
    state.winnerId = alive[0] ?? null;
    state.phase = "game_over";
    state.soundCue = "victory";
    if (state.winnerId) {
      pushLog(state, `🏆 ${nameOf(players, state.winnerId)} gewinnt Monopoly!`);
    }
  }
}

function advanceTurnOrExtraRoll(state: MonopolyInternal, players: Player[]): void {
  if (state.phase === "game_over") return;

  const currentId = activePlayerId(state);
  if (
    state.extraRollEarned &&
    !state.inJail[currentId] &&
    !state.bankruptIds.includes(currentId)
  ) {
    state.extraRollEarned = false;
    state.phase = "rolling";
    pushLog(state, `🎲 Pasch! ${nameOf(players, currentId)} darf nochmal würfeln!`);
    return;
  }

  state.doublesCount = 0;
  state.extraRollEarned = false;
  state.pendingBuyIndex = null;
  state.activeCard = null;

  const n = state.playerOrder.length;
  for (let step = 1; step <= n; step++) {
    const nextIdx = (state.currentTurnIndex + step) % n;
    if (nextIdx <= state.currentTurnIndex) {
      state.round += 1;
    }
    const candidate = state.playerOrder[nextIdx];
    if (!state.bankruptIds.includes(candidate)) {
      state.currentTurnIndex = nextIdx;
      state.phase = "rolling";
      return;
    }
  }
}

function resolveLanding(
  state: MonopolyInternal,
  playerId: string,
  players: Player[]
): void {
  const pos = state.positions[playerId];
  const field = MONOPOLY_BOARD[pos];
  const actor = nameOf(players, playerId);

  switch (field.kind) {
    case "go":
      state.money[playerId] += 100;
      pushLog(state, `🏁 Punktlandung auf LOS! ${actor} erhält +100 € Extra-Bonus!`);
      state.phase = "turn_end";
      break;

    case "jail":
      pushLog(state, `⛓️ ${actor} ist nur zu Besuch im Gefängnis.`);
      state.phase = "turn_end";
      break;

    case "free_parking":
      if (state.freeParkingPot > 0) {
        const pot = state.freeParkingPot;
        state.money[playerId] += pot;
        state.freeParkingPot = 0;
        state.soundCue = "buy";
        pushLog(state, `🅿️ Jackpot! ${actor} räumt ${pot} € aus Frei Parken ab!`);
      } else {
        pushLog(state, `🅿️ ${actor} macht Pause auf Frei Parken.`);
      }
      state.phase = "turn_end";
      break;

    case "go_to_jail":
      sendToJail(state, playerId, players, "Feld „Ins Gefängnis“");
      state.phase = "turn_end";
      break;

    case "tax": {
      const tax = field.taxAmount ?? 150;
      pushLog(state, `💸 ${actor} zahlt ${tax} € ${field.name} in die Mitte.`);
      transferMoney(state, playerId, "pot", tax, players);
      if (state.phase !== "game_over") state.phase = "turn_end";
      break;
    }

    case "chance":
    case "community": {
      const deck = field.kind === "chance" ? CHANCE_CARDS : COMMUNITY_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      state.activeCard = {
        kind: field.kind,
        title: card.title,
        text: card.text,
      };
      state.soundCue = "card";
      pushLog(state, `${field.emoji} ${actor} zieht: „${card.title}“`);

      if (card.goToJail) {
        sendToJail(state, playerId, players, card.title);
      } else if (typeof card.moveTo === "number") {
        const oldPos = state.positions[playerId];
        const target = card.moveTo;
        if (target < oldPos || target === 0) {
          state.money[playerId] += GO_BONUS;
          pushLog(state, `${actor} zieht über LOS (+${GO_BONUS} €)`);
        }
        state.positions[playerId] = target;
        // If moved to an unowned/owned property, resolve it!
        if (target !== 0) {
          const dest = MONOPOLY_BOARD[target];
          if (dest.kind === "property" || dest.kind === "station") {
            resolvePropertyLanding(state, playerId, target, players);
            return;
          }
        }
      } else if (typeof card.moneyDelta === "number") {
        if (card.moneyDelta > 0) {
          state.money[playerId] += card.moneyDelta;
        } else {
          transferMoney(state, playerId, "pot", Math.abs(card.moneyDelta), players);
        }
      } else if (typeof card.perHouseFee === "number") {
        let housesTotal = 0;
        for (const own of Object.values(state.ownership)) {
          if (own.ownerId === playerId) housesTotal += own.houses;
        }
        if (housesTotal > 0) {
          const fee = housesTotal * card.perHouseFee;
          pushLog(state, `${actor} zahlt ${fee} € Renovierung (${housesTotal} Häuser).`);
          transferMoney(state, playerId, "pot", fee, players);
        }
      } else if (typeof card.collectFromEach === "number") {
        const gift = card.collectFromEach;
        for (const otherId of state.playerOrder) {
          if (otherId !== playerId && !state.bankruptIds.includes(otherId)) {
            transferMoney(state, otherId, playerId, gift, players);
          }
        }
      }

      if (state.phase !== "game_over") state.phase = "turn_end";
      break;
    }

    case "property":
    case "station":
      resolvePropertyLanding(state, playerId, pos, players);
      break;
  }
}

function resolvePropertyLanding(
  state: MonopolyInternal,
  playerId: string,
  pos: number,
  players: Player[]
): void {
  const field = MONOPOLY_BOARD[pos];
  const own = state.ownership[pos];
  const actor = nameOf(players, playerId);

  if (!own) {
    state.pendingBuyIndex = pos;
    state.phase = "buy_or_pass";
    return;
  }

  if (own.ownerId === playerId) {
    pushLog(state, `${actor} besucht die eigene Straße ${field.name}.`);
    state.phase = "turn_end";
    return;
  }

  const rent = calculateRent(state, pos);
  const ownerName = nameOf(players, own.ownerId);
  pushLog(
    state,
    `💶 ${actor} zahlt ${rent} € Miete für ${field.name} an ${ownerName}`
  );
  state.soundCue = "rent";
  transferMoney(state, playerId, own.ownerId, rent, players);
  if (state.phase !== "game_over") {
    state.phase = "turn_end";
  }
}

export function handleMonopolyPayBail(
  state: MonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rolling") return false;
  if (activePlayerId(state) !== playerId) return false;
  if (!state.inJail[playerId]) return false;
  if ((state.money[playerId] ?? 0) < JAIL_BAIL) return false;

  state.money[playerId] -= JAIL_BAIL;
  state.freeParkingPot += JAIL_BAIL;
  state.inJail[playerId] = false;
  state.jailTurns[playerId] = 0;
  state.soundCue = "buy";
  pushLog(state, `🔓 ${nameOf(players, playerId)} kauft sich für ${JAIL_BAIL} € frei!`);
  return true;
}

export function handleMonopolyRoll(
  state: MonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rolling") return false;
  if (activePlayerId(state) !== playerId) return false;

  state.activeCard = null;
  state.pendingBuyIndex = null;

  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  const isDouble = d1 === d2;
  const steps = d1 + d2;
  state.lastDice = [d1, d2];
  state.soundCue = "dice";

  const actor = nameOf(players, playerId);

  if (state.inJail[playerId]) {
    if (isDouble) {
      state.inJail[playerId] = false;
      state.jailTurns[playerId] = 0;
      pushLog(state, `🎲 Pasch (${d1}+${d2})! ${actor} kommt frei!`);
    } else {
      state.jailTurns[playerId] = (state.jailTurns[playerId] ?? 0) + 1;
      if (state.jailTurns[playerId] >= 3) {
        state.inJail[playerId] = false;
        state.jailTurns[playerId] = 0;
        transferMoney(state, playerId, "pot", JAIL_BAIL, players);
        pushLog(state, `🔓 3. Versuch: ${actor} zahlt ${JAIL_BAIL} € und zieht los!`);
      } else {
        pushLog(
          state,
          `⛓️ ${actor} würfelt ${d1}+${d2} (kein Pasch) und bleibt im Gefängnis (${state.jailTurns[playerId]}/3).`
        );
        state.phase = "turn_end";
        return true;
      }
    }
  } else if (isDouble) {
    state.doublesCount += 1;
    if (state.doublesCount >= 3) {
      sendToJail(state, playerId, players, "3× Pasch hintereinander!");
      state.phase = "turn_end";
      return true;
    }
    state.extraRollEarned = true;
  } else {
    state.extraRollEarned = false;
  }

  const oldPos = state.positions[playerId] ?? 0;
  const newPos = (oldPos + steps) % MONOPOLY_BOARD.length;
  state.positions[playerId] = newPos;

  if (oldPos + steps >= MONOPOLY_BOARD.length) {
    state.money[playerId] += GO_BONUS;
    pushLog(state, `🏁 ${actor} kommt über LOS (+${GO_BONUS} €)`);
  }

  const field = MONOPOLY_BOARD[newPos];
  pushLog(state, `🎲 ${actor} würfelt ${d1}+${d2} → ${field.emoji} ${field.name}`);
  resolveLanding(state, playerId, players);
  return true;
}

export function handleMonopolyBuy(
  state: MonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "buy_or_pass") return false;
  if (activePlayerId(state) !== playerId) return false;
  const pos = state.pendingBuyIndex;
  if (pos === null) return false;

  const field = MONOPOLY_BOARD[pos];
  if (!field || !field.price || state.ownership[pos]) return false;
  if ((state.money[playerId] ?? 0) < field.price) return false;

  state.money[playerId] -= field.price;
  state.ownership[pos] = { ownerId: playerId, houses: 0 };
  state.pendingBuyIndex = null;
  state.soundCue = "buy";
  pushLog(
    state,
    `🏠 ${nameOf(players, playerId)} kauft ${field.name} für ${field.price} €!`
  );
  state.phase = "turn_end";
  return true;
}

export function handleMonopolyPassBuy(
  state: MonopolyInternal,
  playerId: string
): boolean {
  if (state.phase !== "buy_or_pass") return false;
  if (activePlayerId(state) !== playerId) return false;
  state.pendingBuyIndex = null;
  state.phase = "turn_end";
  return true;
}

export function handleMonopolyBuildHouse(
  state: MonopolyInternal,
  playerId: string,
  fieldIndex: number,
  players: Player[]
): boolean {
  if (activePlayerId(state) !== playerId) return false;
  if (state.phase !== "rolling" && state.phase !== "turn_end") return false;

  const field = MONOPOLY_BOARD[fieldIndex];
  const own = state.ownership[fieldIndex];
  if (!field || field.kind !== "property" || !field.houseCost || !field.group) {
    return false;
  }
  if (!own || own.ownerId !== playerId || own.houses >= 4) return false;
  if (!ownsFullGroup(state, playerId, field.group)) return false;
  if ((state.money[playerId] ?? 0) < field.houseCost) return false;

  state.money[playerId] -= field.houseCost;
  own.houses += 1;
  state.soundCue = "buy";
  const label = own.houses === 4 ? "ein Hotel 🏨" : `Haus #${own.houses} 🏠`;
  pushLog(
    state,
    `🏗️ ${nameOf(players, playerId)} baut ${label} auf ${field.name} (-${field.houseCost} €)`
  );
  return true;
}

export function handleMonopolyEndTurn(
  state: MonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "turn_end") return false;
  if (activePlayerId(state) !== playerId) return false;
  advanceTurnOrExtraRoll(state, players);
  return true;
}

export function finishMonopolyGame(
  state: MonopolyInternal,
  players: Player[]
): void {
  const netWorth = (id: string): number => {
    if (state.bankruptIds.includes(id)) return -1;
    let total = state.money[id] ?? 0;
    for (const [idxStr, own] of Object.entries(state.ownership)) {
      if (own.ownerId === id) {
        const f = MONOPOLY_BOARD[Number(idxStr)];
        total += (f?.price ?? 0) + own.houses * (f?.houseCost ?? 0);
      }
    }
    return total;
  };

  let bestId = state.playerOrder[0];
  let bestVal = -2;
  for (const id of state.playerOrder) {
    const val = netWorth(id);
    if (val > bestVal) {
      bestVal = val;
      bestId = id;
    }
  }

  state.winnerId = bestId;
  state.phase = "game_over";
  state.soundCue = "victory";
  pushLog(
    state,
    `🏆 Spiel ausgewertet! ${nameOf(players, bestId)} gewinnt mit ${bestVal} € Gesamtvermögen!`
  );
}

export function toMonopolyPublic(state: MonopolyInternal): MonopolyPublicState {
  return {
    phase: state.phase,
    playerOrder: state.playerOrder,
    currentTurnIndex: state.currentTurnIndex,
    round: state.round,
    positions: state.positions,
    money: state.money,
    inJail: state.inJail,
    jailTurns: state.jailTurns,
    bankruptIds: state.bankruptIds,
    ownership: state.ownership,
    freeParkingPot: state.freeParkingPot,
    lastDice: state.lastDice,
    extraRollEarned: state.extraRollEarned,
    activeCard: state.activeCard,
    pendingBuyIndex: state.pendingBuyIndex,
    log: state.log,
    winnerId: state.winnerId,
    soundCue: state.soundCue,
  };
}
