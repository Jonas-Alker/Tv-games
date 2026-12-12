import {
  COUPLE_BOARD,
  COUPLE_MODES,
  COUPLE_STORIES,
  getFieldChallenge,
  getTeasePrompt,
  HEART_QUESTIONS,
  SPARK_CARDS,
  WILDCARD_TEMPLATES,
  WISH_VOUCHERS,
} from "../../shared/data/couple-monopoly";
import type {
  ActiveCoupleCard,
  CoupleMode,
  CoupleMonopolyPublicState,
  CoupleStory,
  CoupleWildcard,
  CoverTier,
  Player,
  WishVoucher,
} from "../../shared/protocol";

export interface CoupleMonopolyInternal {
  mode: CoupleMode;
  phase: CoupleMonopolyPublicState["phase"];
  story: CoupleStory;
  aliases: Record<string, string>;
  readyIds: string[];
  playerIds: [string, string];
  currentTurnIndex: 0 | 1;
  round: number;
  maxRounds: number;
  positions: Record<string, number>;
  sparks: Record<string, number>;
  heat: Record<string, number>;
  freePasses: Record<string, number>;
  bondPoints: number;
  ownership: Record<number, { ownerId: string; level: 1 | 2 }>;
  lastDice: [number, number] | null;
  lastMoveSteps: number;
  extraTurnPending: boolean;
  doubleHeatPending: Record<string, boolean>;
  activeCard: ActiveCoupleCard | null;
  vouchers: WishVoucher[];
  wildcards: CoupleWildcard[];
  usedSparkIdx: number[];
  usedHeartIdx: number[];
  usedVoucherIdx: number[];
  usedFieldKeys: string[];
  log: string[];
  winnerId: string | null;
  greedyCrownIds: string[];
  passionateCrownIds: string[];
  soundCue?: CoupleMonopolyPublicState["soundCue"];
}

const STARTING_SPARKS = 260;
const PASS_START_BONUS = 60;

function makeWildcard(ownerId: string, idx: number): CoupleWildcard {
  const tpl = WILDCARD_TEMPLATES[idx % WILDCARD_TEMPLATES.length];
  return {
    id: crypto.randomUUID(),
    kind: tpl.kind,
    ownerId,
    title: tpl.title,
    emoji: tpl.emoji,
    description: tpl.description,
    used: false,
  };
}

export function createCoupleMonopolyState(
  players: Player[],
  mode: CoupleMode,
  maxRounds: number
): CoupleMonopolyInternal {
  const p0 = players[0].id;
  const p1 = players[1].id;
  const story = COUPLE_STORIES[Math.floor(Math.random() * COUPLE_STORIES.length)];

  // Give each player 2 varied starting wildcards
  const shuffledIdx = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  const startingWildcards: CoupleWildcard[] = [
    makeWildcard(p0, shuffledIdx[0]),
    makeWildcard(p0, shuffledIdx[1]),
    makeWildcard(p1, shuffledIdx[2]),
    makeWildcard(p1, shuffledIdx[3]),
  ];

  return {
    mode,
    phase: "story_setup",
    story,
    aliases: {
      [p0]: story.aliasPool[0] ?? players[0].name,
      [p1]: story.aliasPool[1] ?? players[1].name,
    },
    readyIds: [],
    playerIds: [p0, p1],
    currentTurnIndex: 0,
    round: 1,
    maxRounds,
    positions: { [p0]: 0, [p1]: 0 },
    sparks: { [p0]: STARTING_SPARKS, [p1]: STARTING_SPARKS },
    heat: { [p0]: 0, [p1]: 0 },
    freePasses: { [p0]: 2, [p1]: 2 },
    bondPoints: 0,
    ownership: {},
    lastDice: null,
    lastMoveSteps: 0,
    extraTurnPending: false,
    doubleHeatPending: { [p0]: false, [p1]: false },
    activeCard: null,
    vouchers: [],
    wildcards: startingWildcards,
    usedSparkIdx: [],
    usedHeartIdx: [],
    usedVoucherIdx: [],
    usedFieldKeys: [],
    log: [
      `${story.emoji} „${story.title}“ – ${COUPLE_MODES[mode].name}`,
    ],
    winnerId: null,
    greedyCrownIds: [],
    passionateCrownIds: [],
    soundCue: "heart",
  };
}

function activePlayerId(state: CoupleMonopolyInternal): string {
  return state.playerIds[state.currentTurnIndex];
}

function partnerPlayerId(state: CoupleMonopolyInternal): string {
  return state.playerIds[state.currentTurnIndex === 0 ? 1 : 0];
}

function displayNameOf(
  state: CoupleMonopolyInternal,
  players: Player[],
  id: string
): string {
  const real = players.find((p) => p.id === id)?.name ?? "Spieler";
  const alias = state.aliases[id];
  return alias && alias !== real ? `${real} („${alias}“)` : real;
}

function shortNameOf(players: Player[], id: string): string {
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

function addHeat(
  state: CoupleMonopolyInternal,
  playerId: string,
  amount: number
): number {
  if (amount <= 0) return 0;
  const mult = state.doubleHeatPending[playerId] ? 2 : 1;
  if (mult === 2) {
    state.doubleHeatPending[playerId] = false;
  }
  const finalAmount = amount * mult;
  state.heat[playerId] = (state.heat[playerId] ?? 0) + finalAmount;
  return finalAmount;
}

function computeCrowns(state: CoupleMonopolyInternal): {
  greedyCrownIds: string[];
  passionateCrownIds: string[];
} {
  const [p0, p1] = state.playerIds;
  const netWorth = (id: string): number => {
    let val = state.sparks[id] ?? 0;
    for (const [idxStr, own] of Object.entries(state.ownership)) {
      if (own.ownerId === id) {
        const field = COUPLE_BOARD[Number(idxStr)];
        val += (field?.price ?? 50) * own.level;
      }
    }
    return val;
  };

  const nw0 = netWorth(p0);
  const nw1 = netWorth(p1);
  const greedyCrownIds =
    nw0 > nw1 ? [p0] : nw1 > nw0 ? [p1] : [p0, p1];

  const h0 = state.heat[p0] ?? 0;
  const h1 = state.heat[p1] ?? 0;
  let passionateCrownIds: string[] = [];
  if (h0 > 0 || h1 > 0) {
    passionateCrownIds = h0 > h1 ? [p0] : h1 > h0 ? [p1] : [p0, p1];
  }

  return { greedyCrownIds, passionateCrownIds };
}

function endTurn(state: CoupleMonopolyInternal, players: Player[]): void {
  state.activeCard = null;

  if (state.extraTurnPending) {
    state.extraTurnPending = false;
    state.phase = "rolling";
    pushLog(
      state,
      `⚡ Extrazug! ${shortNameOf(players, activePlayerId(state))} ist direkt nochmal dran!`
    );
    return;
  }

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

export function handleCoupleSetAlias(
  state: CoupleMonopolyInternal,
  playerId: string,
  alias: string
): boolean {
  if (!state.playerIds.includes(playerId)) return false;
  const clean = alias.trim().slice(0, 18);
  if (!clean) return false;
  state.aliases[playerId] = clean;
  return true;
}

export function handleCoupleStoryReady(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "story_setup") return false;
  if (!state.playerIds.includes(playerId)) return false;
  if (!state.readyIds.includes(playerId)) {
    state.readyIds.push(playerId);
  }
  if (state.readyIds.length >= 2) {
    state.phase = "rolling";
    state.soundCue = "heart";
    pushLog(
      state,
      `Kapitel 1 beginnt: ${displayNameOf(state, players, state.playerIds[0])} & ${displayNameOf(state, players, state.playerIds[1])}`
    );
  }
  return true;
}

export function handleCouplePlayWildcard(
  state: CoupleMonopolyInternal,
  playerId: string,
  wildcardId: string,
  players: Player[]
): boolean {
  if (state.phase !== "rolling") return false;
  if (activePlayerId(state) !== playerId) return false;

  const wc = state.wildcards.find(
    (w) => w.id === wildcardId && w.ownerId === playerId && !w.used
  );
  if (!wc) return false;

  wc.used = true;
  const partnerId = partnerPlayerId(state);
  const actorName = shortNameOf(players, playerId);
  const partnerName = shortNameOf(players, partnerId);

  switch (wc.kind) {
    case "extra_turn":
      state.extraTurnPending = true;
      pushLog(state, `⚡ ${actorName} spielt „Extrazug“ – doppelter Zug!`);
      break;
    case "swap_positions": {
      const tmp = state.positions[playerId];
      state.positions[playerId] = state.positions[partnerId];
      state.positions[partnerId] = tmp;
      pushLog(state, `🔀 ${actorName} tauscht die Plätze mit ${partnerName}!`);
      break;
    }
    case "steal_sparks": {
      const stolen = Math.min(35, state.sparks[partnerId] ?? 0);
      state.sparks[partnerId] -= stolen;
      state.sparks[playerId] += stolen;
      pushLog(
        state,
        `💸 ${actorName} stibitzt charmant ${stolen} ♥ von ${partnerName}!`
      );
      break;
    }
    case "double_heat":
      state.doubleHeatPending[playerId] = true;
      pushLog(
        state,
        `🔥 ${actorName} aktiviert „Knister-Boost“ (2× Knistern beim nächsten Erfolg)!`
      );
      break;
  }

  state.soundCue = "card";
  return true;
}

export function handleCoupleRoll(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  // Allow rolling to also start immediately if still in story_setup
  if (state.phase === "story_setup" && activePlayerId(state) === playerId) {
    state.phase = "rolling";
  }
  if (state.phase !== "rolling") return false;
  if (activePlayerId(state) !== playerId) return false;

  const d1 = 1 + Math.floor(Math.random() * 4);
  const d2 = 1 + Math.floor(Math.random() * 4);
  const steps = d1 + d2;
  state.lastDice = [d1, d2];
  state.lastMoveSteps = steps;
  state.soundCue = "dice";

  const oldPos = state.positions[playerId] ?? 0;
  const newPos = (oldPos + steps) % COUPLE_BOARD.length;
  state.positions[playerId] = newPos;

  const actorName = shortNameOf(players, playerId);
  const partnerId = partnerPlayerId(state);

  if (oldPos + steps >= COUPLE_BOARD.length) {
    state.sparks[playerId] = (state.sparks[playerId] ?? 0) + PASS_START_BONUS;
    pushLog(state, `${actorName} überquert „Unser Abend“ (+${PASS_START_BONUS} ♥)`);
  }

  const field = COUPLE_BOARD[newPos];
  pushLog(state, `${actorName} würfelt ${d1}+${d2} → ${field.emoji} ${field.name}`);

  switch (field.kind) {
    case "start": {
      state.sparks[playerId] = (state.sparks[playerId] ?? 0) + 30;
      pushLog(state, `Punktlandung auf Start! +30 ♥ Extra-Funken`);
      endTurn(state, players);
      break;
    }

    case "date": {
      const own = state.ownership[newPos];
      if (!own) {
        state.phase = "buy_or_pass";
      } else if (own.ownerId === playerId) {
        if (
          own.level === 1 &&
          (state.sparks[playerId] ?? 0) >= (field.upgradeCost ?? 50)
        ) {
          state.phase = "buy_or_pass";
        } else {
          state.sparks[playerId] = (state.sparks[playerId] ?? 0) + 20;
          pushLog(state, `${actorName} genießt das eigene Date-Feld (+20 ♥)`);
          endTurn(state, players);
        }
      } else {
        // SMOOCH-inspired 3-tier cover selection: Base / Tease / Bold!
        const baseCost = (field.rent ?? 35) * (own.level === 2 ? 2 : 1);
        const teaseCost = Math.round(baseCost * 0.5);
        const teaseHeat = own.level === 2 ? 20 : 15;
        const boldHeat = own.level === 2 ? 40 : 30;

        const tease = getTeasePrompt(state.mode, state.round + newPos);
        const bold = getFieldChallenge(state.mode, field.index, state.usedFieldKeys);

        state.activeCard = {
          id: crypto.randomUUID(),
          kind: "field_challenge",
          title: `${field.emoji} ${field.name}`,
          subtitle: `${shortNameOf(players, own.ownerId)} gehört dieser Spot${own.level === 2 ? " (Verzaubert ★★)" : ""}`,
          prompt: "Wähle am Handy deinen Stil: Sicher zahlen, Flirt oder Mutig!",
          actorId: playerId,
          partnerId,
          fieldIndex: field.index,
          baseCost,
          teaseCost,
          teaseHeat,
          teasePrompt: tease.prompt,
          teaseTimerSec: tease.timerSec,
          boldCost: 0,
          boldHeat,
          boldPrompt: bold.prompt,
          boldTimerSec: bold.timerSec,
          backOutCost: baseCost,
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
        heatGain: card.heatGain,
        actorId: playerId,
        partnerId,
        backOutCost: 25,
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
        heatGain: card.heatGain,
        actorId: playerId,
        partnerId,
        backOutCost: 25,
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
        heatGain: 15,
        actorId: playerId,
        partnerId,
        backOutCost: 20,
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
        heatGain: 10,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "heart";
      pushLog(state, `${actorName} zieht den Gutschein „${voucher.title}“!`);
      break;
    }

    case "surprise": {
      // Award a brand-new Wildcard + mini spark bonus!
      const wc = makeWildcard(
        playerId,
        Math.floor(Math.random() * WILDCARD_TEMPLATES.length)
      );
      state.wildcards.push(wc);
      state.activeCard = {
        id: crypto.randomUUID(),
        kind: "surprise",
        title: `🃏 Wildcard: ${wc.emoji} ${wc.title}`,
        subtitle: "Neue Aktionskarte für deine Hand!",
        prompt: `${wc.description} (Spiele sie vor deinem nächsten Würfelwurf über dein Handy aus!)`,
        rewardSparks: 15,
        heatGain: 8,
        actorId: playerId,
        partnerId,
      };
      state.phase = "card_active";
      state.soundCue = "card";
      pushLog(state, `${actorName} zieht Wildcard „${wc.emoji} ${wc.title}“!`);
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
  state.bondPoints += 6;
  state.soundCue = "buy";

  // SMOOCH twist: Buying a spot deals your partner a quick bonus wildcard or sparks!
  const partnerId = partnerPlayerId(state);
  const partnerUnusedWc = state.wildcards.filter(
    (w) => w.ownerId === partnerId && !w.used
  ).length;
  if (partnerUnusedWc < 3) {
    const giftWc = makeWildcard(
      partnerId,
      Math.floor(Math.random() * WILDCARD_TEMPLATES.length)
    );
    state.wildcards.push(giftWc);
    pushLog(
      state,
      `${shortNameOf(players, playerId)} beansprucht ${field.emoji} ${field.name} (-${price} ♥) → ${shortNameOf(players, partnerId)} zieht Wildcard ${giftWc.emoji}!`
    );
  } else {
    state.sparks[partnerId] = (state.sparks[partnerId] ?? 0) + 15;
    pushLog(
      state,
      `${shortNameOf(players, playerId)} beansprucht ${field.emoji} ${field.name} (-${price} ♥)`
    );
  }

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
  state.bondPoints += 10;
  state.soundCue = "buy";
  pushLog(
    state,
    `${shortNameOf(players, playerId)} verzaubert ${field.emoji} ${field.name} auf Stufe 2! ✨`
  );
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

export function handleCoupleChooseCover(
  state: CoupleMonopolyInternal,
  playerId: string,
  tier: CoverTier,
  players: Player[]
): boolean {
  if (state.phase !== "rent_or_dare" || !state.activeCard) return false;
  if (activePlayerId(state) !== playerId) return false;

  const card = state.activeCard;
  const partnerId = partnerPlayerId(state);
  const actorName = shortNameOf(players, playerId);
  const partnerName = shortNameOf(players, partnerId);

  if (tier === "base") {
    const rent = card.baseCost ?? 35;
    const paid = Math.min(state.sparks[playerId] ?? 0, rent);
    state.sparks[playerId] = (state.sparks[playerId] ?? 0) - paid;
    state.sparks[partnerId] = (state.sparks[partnerId] ?? 0) + paid;
    state.soundCue = "buy";
    pushLog(state, `💎 ${actorName} wählt „Sicher“ und zahlt ${paid} ♥ an ${partnerName}`);
    endTurn(state, players);
    return true;
  }

  if (tier === "tease") {
    const cost = card.teaseCost ?? 15;
    const paid = Math.min(state.sparks[playerId] ?? 0, cost);
    state.sparks[playerId] = (state.sparks[playerId] ?? 0) - paid;
    state.sparks[partnerId] = (state.sparks[partnerId] ?? 0) + paid;

    card.tier = "tease";
    card.subtitle = `🌹 Flirt-Stufe (-${paid} ♥ · +${card.teaseHeat ?? 15} 🔥)`;
    card.prompt = card.teasePrompt ?? "Flüstere deinem Partner etwas Charmantes ins Ohr.";
    card.timerSec = card.teaseTimerSec;
    card.timerEndsAt = null;
    card.heatGain = card.teaseHeat ?? 15;
    card.backOutCost = Math.max(15, (card.baseCost ?? 35) - paid);
    state.phase = "card_active";
    state.soundCue = "heart";
    pushLog(state, `🌹 ${actorName} wählt „Flirt“ (-${paid} ♥ + Aufgabe)!`);
    return true;
  }

  // tier === "bold"
  card.tier = "bold";
  card.subtitle = `🔥 Mutig-Stufe (0 ♥ · +${card.boldHeat ?? 30} 🔥)`;
  card.prompt = card.boldPrompt ?? "Schenke deinem Partner eine intensive Umarmung und einen langsamen Kuss.";
  card.timerSec = card.boldTimerSec;
  card.timerEndsAt = null;
  card.heatGain = card.boldHeat ?? 30;
  // Backing out of a "Mutig" card costs double cover charge (SMOOCH rule!)
  card.backOutCost = (card.baseCost ?? 35) * 2;
  state.phase = "card_active";
  state.soundCue = "heart";
  pushLog(state, `🔥 ${actorName} wählt „Mutig“ – volles Knistern!`);
  return true;
}

export function handleCoupleUseFreePass(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "card_active" || !state.activeCard) return false;
  if (state.activeCard.actorId !== playerId) return false;
  if ((state.freePasses[playerId] ?? 0) <= 0) return false;

  state.freePasses[playerId] -= 1;
  state.soundCue = "card";
  pushLog(
    state,
    `🎟️ ${shortNameOf(players, playerId)} nutzt einen Komfort-Joker und überspringt die Karte entspannt.`
  );
  endTurn(state, players);
  return true;
}

export function handleCoupleBackOut(
  state: CoupleMonopolyInternal,
  playerId: string,
  players: Player[]
): boolean {
  if (state.phase !== "card_active" || !state.activeCard) return false;
  if (state.activeCard.actorId !== playerId) return false;

  const cost = state.activeCard.backOutCost ?? 25;
  const available = state.sparks[playerId] ?? 0;
  // If broke on a "bold" card with 0 sparks, you can't back out (SMOOCH rule!)
  if (state.activeCard.tier === "bold" && available < cost) {
    return false;
  }

  const paid = Math.min(available, cost);
  const partnerId = partnerPlayerId(state);
  state.sparks[playerId] = available - paid;
  state.sparks[partnerId] = (state.sparks[partnerId] ?? 0) + paid;
  state.soundCue = "buy";
  pushLog(
    state,
    `💸 ${shortNameOf(players, playerId)} kneift und zahlt ${paid} ♥ an ${shortNameOf(players, partnerId)}.`
  );
  endTurn(state, players);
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
  if (!state.playerIds.includes(playerId)) return false;

  const card = state.activeCard;
  const reward = card.rewardSparks ?? 0;
  if (reward > 0) {
    state.sparks[card.actorId] = (state.sparks[card.actorId] ?? 0) + reward;
  }

  const gainedHeat = addHeat(state, card.actorId, card.heatGain ?? 10);
  state.bondPoints += Math.max(10, Math.round(gainedHeat * 0.6));
  state.soundCue = "heart";

  if (card.kind === "field_challenge") {
    state.sparks[card.partnerId] = (state.sparks[card.partnerId] ?? 0) + 15;
    pushLog(
      state,
      `Erfüllt! +${gainedHeat} 🔥 Knistern für ${shortNameOf(players, card.actorId)}`
    );
  } else {
    pushLog(
      state,
      `${card.title} abgeschlossen! (+${reward} ♥, +${gainedHeat} 🔥)`
    );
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
  const v = state.vouchers.find(
    (item) => item.id === voucherId && item.ownerId === playerId
  );
  if (!v || v.redeemed) return false;
  v.redeemed = true;
  state.bondPoints += 15;
  addHeat(state, playerId, 10);
  state.soundCue = "heart";
  pushLog(state, `🌠 ${shortNameOf(players, playerId)} löst „${v.title}“ ein!`);
  return true;
}

export function finishCoupleGame(
  state: CoupleMonopolyInternal,
  players: Player[]
): void {
  const crowns = computeCrowns(state);
  state.greedyCrownIds = crowns.greedyCrownIds;
  state.passionateCrownIds = crowns.passionateCrownIds;
  state.winnerId = crowns.passionateCrownIds[0] ?? crowns.greedyCrownIds[0] ?? state.playerIds[0];
  state.phase = "game_over";
  state.activeCard = null;
  state.soundCue = "victory";

  const greedyNames = crowns.greedyCrownIds
    .map((id) => shortNameOf(players, id))
    .join(" & ");
  const passionNames =
    crowns.passionateCrownIds.length > 0
      ? crowns.passionateCrownIds.map((id) => shortNameOf(players, id)).join(" & ")
      : "Unentschieden";
  pushLog(
    state,
    `Finale! 👑 Gold-Krone: ${greedyNames} · 🔥 Knister-Krone: ${passionNames}`
  );
}

export function toCoupleMonopolyPublic(
  state: CoupleMonopolyInternal
): CoupleMonopolyPublicState {
  const liveCrowns = computeCrowns(state);
  return {
    mode: state.mode,
    phase: state.phase,
    story: state.story,
    aliases: state.aliases,
    readyIds: state.readyIds,
    playerIds: state.playerIds,
    currentTurnIndex: state.currentTurnIndex,
    round: state.round,
    maxRounds: state.maxRounds,
    positions: state.positions,
    sparks: state.sparks,
    heat: state.heat,
    freePasses: state.freePasses,
    bondPoints: state.bondPoints,
    ownership: state.ownership,
    lastDice: state.lastDice,
    lastMoveSteps: state.lastMoveSteps,
    extraTurnPending: state.extraTurnPending,
    doubleHeatPending: state.doubleHeatPending,
    activeCard: state.activeCard,
    vouchers: state.vouchers,
    wildcards: state.wildcards,
    log: state.log,
    winnerId: state.winnerId,
    greedyCrownIds:
      state.phase === "game_over"
        ? state.greedyCrownIds
        : liveCrowns.greedyCrownIds,
    passionateCrownIds:
      state.phase === "game_over"
        ? state.passionateCrownIds
        : liveCrowns.passionateCrownIds,
    soundCue: state.soundCue,
  };
}
