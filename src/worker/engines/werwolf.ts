import { assignWerwolfRoles, WERWOLF_ROLES } from "../../shared/data/werwolf";
import type {
  Player,
  WerwolfPhase,
  WerwolfPrivateState,
  WerwolfPublicState,
  WerwolfRoleId,
} from "../../shared/protocol";

export interface WerwolfInternal {
  phase: WerwolfPhase;
  dayNumber: number;
  phaseEndsAt: number;
  discussionSec: number;
  roles: Record<string, WerwolfRoleId>;
  aliveIds: string[];
  deadIds: string[];
  revealedRoles: Record<string, WerwolfRoleId>;
  readyIds: string[];
  lovers: [string, string] | null;
  witchHealAvailable: boolean;
  witchPoisonAvailable: boolean;
  // Per-night scratch
  wolfVotes: Record<string, string>;
  nightAttackTarget: string | null;
  seerInspectedThisNight: boolean;
  seerLastResult: { targetId: string; targetName: string; isWolf: boolean } | null;
  witchActedThisNight: boolean;
  witchHealedNight: boolean;
  witchPoisonTarget: string | null;
  // Day voting
  dayVotes: Record<string, string>;
  // Hunter chain
  hunterPendingId: string | null;
  afterHunterNext: "day_discussion" | "night_intro" | null;
  // Narrator text
  narratorTitle: string;
  narratorText: string;
  lastNightSummary: string;
  lastDiedIds: string[];
  winner: "dorf" | "werwolf" | "liebespaar" | null;
  winnerText: string;
  soundCue?: "night" | "wolf" | "morning" | "death" | "vote" | "victory";
}

const ROLE_REVEAL_MS = 25_000;
const NIGHT_INTRO_MS = 5_000;
const NIGHT_ACTION_MS = 28_000;
const FAKE_NIGHT_WAIT_MS = 6_500;
const MORNING_REVEAL_MS = 10_000;
const VOTE_DURATION_MS = 45_000;
const VOTE_RESULT_MS = 9_000;
const HUNTER_MS = 25_000;

export function createWerwolfState(
  players: Player[],
  discussionSec: number,
  now: number
): WerwolfInternal {
  const ids = players.map((p) => p.id);
  const roles = assignWerwolfRoles(ids);

  return {
    phase: "role_reveal",
    dayNumber: 1,
    phaseEndsAt: now + ROLE_REVEAL_MS,
    discussionSec: Math.max(45, Math.min(300, discussionSec)),
    roles,
    aliveIds: [...ids],
    deadIds: [],
    revealedRoles: {},
    readyIds: [],
    lovers: null,
    witchHealAvailable: true,
    witchPoisonAvailable: true,
    wolfVotes: {},
    nightAttackTarget: null,
    seerInspectedThisNight: false,
    seerLastResult: null,
    witchActedThisNight: false,
    witchHealedNight: false,
    witchPoisonTarget: null,
    dayVotes: {},
    hunterPendingId: null,
    afterHunterNext: null,
    narratorTitle: "Geheime Rollenverteilung",
    narratorText:
      "Schaut geheim auf euer Handy, prägt euch eure Rolle ein und tippt auf „Bereit“.",
    lastNightSummary: "",
    lastDiedIds: [],
    winner: null,
    winnerText: "",
    soundCue: "night",
  };
}

function getName(players: Player[], id: string): string {
  return players.find((p) => p.id === id)?.name ?? "Unbekannt";
}

function hasRoleInGame(state: WerwolfInternal, role: WerwolfRoleId): boolean {
  return Object.values(state.roles).includes(role);
}

function getAliveByRole(state: WerwolfInternal, role: WerwolfRoleId): string[] {
  return state.aliveIds.filter((id) => state.roles[id] === role);
}

function enterPhase(
  state: WerwolfInternal,
  phase: WerwolfPhase,
  now: number,
  players: Player[]
): void {
  state.phase = phase;
  state.soundCue = undefined;

  switch (phase) {
    case "night_intro": {
      state.wolfVotes = {};
      state.nightAttackTarget = null;
      state.seerInspectedThisNight = false;
      state.seerLastResult = null;
      state.witchActedThisNight = false;
      state.witchHealedNight = false;
      state.witchPoisonTarget = null;
      state.lastDiedIds = [];
      state.narratorTitle = `Nacht ${state.dayNumber} bricht an 🌙`;
      state.narratorText =
        "Das ganze Dorf schläft ein. Schließt die Augen – nur wer aufgerufen wird, schaut aufs Handy!";
      state.phaseEndsAt = now + NIGHT_INTRO_MS;
      state.soundCue = "night";
      break;
    }

    case "night_amor": {
      state.narratorTitle = "Amor erwacht 💘";
      state.narratorText =
        "Amor, öffne deine Augen und wähle auf deinem Handy zwei Menschen, die sich unsterblich verlieben.";
      state.phaseEndsAt = now + NIGHT_ACTION_MS;
      break;
    }

    case "night_werwolf": {
      state.narratorTitle = "Die Werwölfe erwachen 🐺";
      state.narratorText =
        "Werwölfe, öffnet leise die Augen und einigt euch auf eurem Handy auf ein Opfer!";
      state.phaseEndsAt = now + NIGHT_ACTION_MS;
      state.soundCue = "wolf";
      break;
    }

    case "night_seherin": {
      const aliveSeer = getAliveByRole(state, "seherin").length > 0;
      state.narratorTitle = "Die Seherin erwacht 🔮";
      state.narratorText =
        "Seherin, schau in deine Kristallkugel und prüfe eine Person im Dorf.";
      state.phaseEndsAt = now + (aliveSeer ? NIGHT_ACTION_MS : FAKE_NIGHT_WAIT_MS);
      break;
    }

    case "night_hexe": {
      const aliveWitch = getAliveByRole(state, "hexe").length > 0;
      const canUse =
        aliveWitch && (state.witchHealAvailable || state.witchPoisonAvailable);
      state.narratorTitle = "Die Hexe erwacht 🧪";
      state.narratorText =
        "Hexe, prüfe deine Tränke – möchtest du jemanden heilen oder vergiften?";
      state.phaseEndsAt = now + (canUse ? NIGHT_ACTION_MS : FAKE_NIGHT_WAIT_MS);
      break;
    }

    case "morning_reveal": {
      resolveNightDeaths(state, players);
      state.phaseEndsAt = now + MORNING_REVEAL_MS;
      state.soundCue = state.lastDiedIds.length > 0 ? "death" : "morning";
      if (checkAndSetWinner(state, players)) {
        state.phase = "game_over";
        state.phaseEndsAt = 0;
        state.soundCue = "victory";
      }
      break;
    }

    case "day_discussion": {
      state.narratorTitle = `Tag ${state.dayNumber} – Beratung im Dorf ☀️`;
      state.narratorText =
        "Diskutiert gemeinsam! Wer verhält sich verdächtig? Der Host kann jederzeit die Abstimmung starten.";
      state.phaseEndsAt = now + state.discussionSec * 1000;
      break;
    }

    case "day_vote": {
      state.dayVotes = {};
      state.narratorTitle = "Abstimmung im Dorf ⚖️";
      state.narratorText =
        "Wählt auf eurem Handy die Person, die ihr heute aus dem Dorf verbannen wollt!";
      state.phaseEndsAt = now + VOTE_DURATION_MS;
      state.soundCue = "vote";
      break;
    }

    case "vote_result": {
      resolveDayVote(state, players);
      state.phaseEndsAt = now + VOTE_RESULT_MS;
      if (checkAndSetWinner(state, players)) {
        state.phase = "game_over";
        state.phaseEndsAt = 0;
        state.soundCue = "victory";
      }
      break;
    }

    case "hunter_revenge": {
      const hunterName = state.hunterPendingId
        ? getName(players, state.hunterPendingId)
        : "Der Jäger";
      state.narratorTitle = `Letzter Schuss des Jägers 🏹`;
      state.narratorText = `${hunterName} war der Jäger und darf noch eine Person mit in den Abgrund reißen!`;
      state.phaseEndsAt = now + HUNTER_MS;
      state.soundCue = "death";
      break;
    }

    case "game_over": {
      state.phaseEndsAt = 0;
      state.soundCue = "victory";
      break;
    }

    default:
      break;
  }
}

function killPlayer(
  state: WerwolfInternal,
  targetId: string,
  diedList: string[]
): void {
  if (!state.aliveIds.includes(targetId)) return;
  state.aliveIds = state.aliveIds.filter((id) => id !== targetId);
  if (!state.deadIds.includes(targetId)) state.deadIds.push(targetId);
  state.revealedRoles[targetId] = state.roles[targetId];
  diedList.push(targetId);

  if (state.roles[targetId] === "jaeger" && !state.hunterPendingId) {
    state.hunterPendingId = targetId;
  }

  // Heartbreak chain for lovers
  if (state.lovers) {
    const [a, b] = state.lovers;
    if (targetId === a && state.aliveIds.includes(b)) {
      killPlayer(state, b, diedList);
    } else if (targetId === b && state.aliveIds.includes(a)) {
      killPlayer(state, a, diedList);
    }
  }
}

function pickWolfVictim(state: WerwolfInternal): string | null {
  const counts: Record<string, number> = {};
  for (const target of Object.values(state.wolfVotes)) {
    if (state.aliveIds.includes(target) && state.roles[target] !== "werwolf") {
      counts[target] = (counts[target] ?? 0) + 1;
    }
  }
  let bestTarget: string | null = null;
  let bestCount = 0;
  for (const [id, c] of Object.entries(counts)) {
    if (c > bestCount) {
      bestCount = c;
      bestTarget = id;
    }
  }
  if (!bestTarget) {
    const nonWolves = state.aliveIds.filter((id) => state.roles[id] !== "werwolf");
    if (nonWolves.length > 0) {
      bestTarget = nonWolves[Math.floor(Math.random() * nonWolves.length)];
    }
  }
  return bestTarget;
}

function resolveNightDeaths(state: WerwolfInternal, players: Player[]): void {
  const died: string[] = [];
  if (state.nightAttackTarget && !state.witchHealedNight) {
    killPlayer(state, state.nightAttackTarget, died);
  }
  if (state.witchPoisonTarget) {
    killPlayer(state, state.witchPoisonTarget, died);
  }

  state.lastDiedIds = died;
  if (died.length === 0) {
    state.narratorTitle = "Der Morgen graut 🌅";
    state.narratorText = "Wie durch ein Wunder hat das gesamte Dorf die Nacht überlebt!";
    state.lastNightSummary = "Niemand ist in dieser Nacht gestorben.";
  } else {
    const names = died
      .map((id) => `${getName(players, id)} (${WERWOLF_ROLES[state.roles[id]].name})`)
      .join(" & ");
    state.narratorTitle = "Ein dunkler Morgen 🕯️";
    state.narratorText = `Heute Morgen vermisst das Dorf: ${names}.`;
    state.lastNightSummary = `Opfer der Nacht: ${names}`;
  }
}

function resolveDayVote(state: WerwolfInternal, players: Player[]): void {
  const counts: Record<string, number> = {};
  for (const target of Object.values(state.dayVotes)) {
    if (target === "skip") continue;
    if (state.aliveIds.includes(target)) {
      counts[target] = (counts[target] ?? 0) + 1;
    }
  }

  let topId: string | null = null;
  let topVotes = 0;
  let tie = false;

  for (const [id, c] of Object.entries(counts)) {
    if (c > topVotes) {
      topVotes = c;
      topId = id;
      tie = false;
    } else if (c === topVotes && c > 0) {
      tie = true;
    }
  }

  state.lastDiedIds = [];

  if (!topId || tie || topVotes === 0) {
    state.narratorTitle = "Kein eindeutiges Urteil ⚖️";
    state.narratorText =
      "Das Dorf konnte sich nicht einigen – heute wird niemand verbannt.";
    state.soundCue = "morning";
    return;
  }

  const died: string[] = [];
  killPlayer(state, topId, died);
  state.lastDiedIds = died;

  const summary = died
    .map((id) => `${getName(players, id)} (${WERWOLF_ROLES[state.roles[id]].name})`)
    .join(" & ");
  state.narratorTitle = "Das Dorf hat entschieden 🔥";
  state.narratorText = `${summary} muss das Dorf verlassen.`;
  state.soundCue = "death";
}

function checkAndSetWinner(state: WerwolfInternal, players: Player[]): boolean {
  // Don't end game if hunter still has a pending revenge shot
  if (state.hunterPendingId) return false;

  const aliveWolves = state.aliveIds.filter((id) => state.roles[id] === "werwolf");
  const aliveVillagers = state.aliveIds.filter((id) => state.roles[id] !== "werwolf");

  // Lovers win if only the two lovers remain alive and they are from mixed teams
  if (state.lovers && state.aliveIds.length === 2) {
    const [a, b] = state.lovers;
    if (state.aliveIds.includes(a) && state.aliveIds.includes(b)) {
      state.winner = "liebespaar";
      state.winnerText = `Das Liebespaar (${getName(players, a)} & ${getName(players, b)}) hat alle überlebt und gewinnt! 💘`;
      revealAllRoles(state);
      return true;
    }
  }

  if (aliveWolves.length === 0) {
    state.winner = "dorf";
    state.winnerText = "Alle Werwölfe wurden enttarnt! Das Dorf feiert den Sieg! 🏡✨";
    revealAllRoles(state);
    return true;
  }

  if (aliveWolves.length >= aliveVillagers.length) {
    state.winner = "werwolf";
    state.winnerText = "Die Werwölfe übernehmen die Macht im Dorf! 🐺🌕";
    revealAllRoles(state);
    return true;
  }

  return false;
}

function revealAllRoles(state: WerwolfInternal): void {
  for (const [id, role] of Object.entries(state.roles)) {
    state.revealedRoles[id] = role;
  }
}

function advanceAfterNightStep(
  state: WerwolfInternal,
  players: Player[],
  now: number
): void {
  switch (state.phase) {
    case "role_reveal":
      enterPhase(state, "night_intro", now, players);
      break;

    case "night_intro":
      if (state.dayNumber === 1 && hasRoleInGame(state, "amor") && !state.lovers) {
        enterPhase(state, "night_amor", now, players);
      } else {
        enterPhase(state, "night_werwolf", now, players);
      }
      break;

    case "night_amor":
      // Auto-pick random lovers if Amor didn't choose
      if (!state.lovers && state.aliveIds.length >= 2) {
        const shuffled = [...state.aliveIds].sort(() => Math.random() - 0.5);
        state.lovers = [shuffled[0], shuffled[1]];
      }
      enterPhase(state, "night_werwolf", now, players);
      break;

    case "night_werwolf":
      state.nightAttackTarget = pickWolfVictim(state);
      if (hasRoleInGame(state, "seherin")) {
        enterPhase(state, "night_seherin", now, players);
      } else if (hasRoleInGame(state, "hexe")) {
        enterPhase(state, "night_hexe", now, players);
      } else {
        enterPhase(state, "morning_reveal", now, players);
      }
      break;

    case "night_seherin":
      if (hasRoleInGame(state, "hexe")) {
        enterPhase(state, "night_hexe", now, players);
      } else {
        enterPhase(state, "morning_reveal", now, players);
      }
      break;

    case "night_hexe":
      enterPhase(state, "morning_reveal", now, players);
      break;

    case "morning_reveal":
      if (state.hunterPendingId) {
        state.afterHunterNext = "day_discussion";
        enterPhase(state, "hunter_revenge", now, players);
      } else {
        enterPhase(state, "day_discussion", now, players);
      }
      break;

    case "day_discussion":
      enterPhase(state, "day_vote", now, players);
      break;

    case "day_vote":
      enterPhase(state, "vote_result", now, players);
      break;

    case "vote_result":
      if (state.hunterPendingId) {
        state.afterHunterNext = "night_intro";
        enterPhase(state, "hunter_revenge", now, players);
      } else {
        state.dayNumber += 1;
        enterPhase(state, "night_intro", now, players);
      }
      break;

    case "hunter_revenge": {
      // If timer expired without choosing, skip revenge shot
      state.hunterPendingId = null;
      if (checkAndSetWinner(state, players)) {
        enterPhase(state, "game_over", now, players);
        return;
      }
      if (state.afterHunterNext === "night_intro") {
        state.dayNumber += 1;
        enterPhase(state, "night_intro", now, players);
      } else {
        enterPhase(state, "day_discussion", now, players);
      }
      break;
    }

    default:
      break;
  }
}

export function handleWerwolfReady(
  state: WerwolfInternal,
  playerId: string,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "role_reveal") return false;
  if (!state.aliveIds.includes(playerId)) return false;
  if (!state.readyIds.includes(playerId)) {
    state.readyIds.push(playerId);
  }
  if (state.readyIds.length >= state.aliveIds.length) {
    advanceAfterNightStep(state, players, now);
  }
  return true;
}

export function handleWerwolfAmorPick(
  state: WerwolfInternal,
  playerId: string,
  targets: [string, string],
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "night_amor") return false;
  if (state.roles[playerId] !== "amor") return false;
  if (targets[0] === targets[1]) return false;
  if (!state.aliveIds.includes(targets[0]) || !state.aliveIds.includes(targets[1])) {
    return false;
  }
  state.lovers = [targets[0], targets[1]];
  advanceAfterNightStep(state, players, now);
  return true;
}

export function handleWerwolfWolfVote(
  state: WerwolfInternal,
  playerId: string,
  targetId: string,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "night_werwolf") return false;
  if (!state.aliveIds.includes(playerId) || state.roles[playerId] !== "werwolf") {
    return false;
  }
  if (!state.aliveIds.includes(targetId) || state.roles[targetId] === "werwolf") {
    return false;
  }

  state.wolfVotes[playerId] = targetId;

  const aliveWolves = getAliveByRole(state, "werwolf");
  const allVoted = aliveWolves.every((wId) => Boolean(state.wolfVotes[wId]));
  const unanimous =
    allVoted && new Set(aliveWolves.map((wId) => state.wolfVotes[wId])).size === 1;

  if (unanimous) {
    advanceAfterNightStep(state, players, now);
  }
  return true;
}

export function handleWerwolfSeerInspect(
  state: WerwolfInternal,
  playerId: string,
  targetId: string,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "night_seherin") return false;
  if (!state.aliveIds.includes(playerId) || state.roles[playerId] !== "seherin") {
    return false;
  }
  if (state.seerInspectedThisNight) return false;
  if (!state.aliveIds.includes(targetId) || targetId === playerId) return false;

  state.seerInspectedThisNight = true;
  state.seerLastResult = {
    targetId,
    targetName: getName(players, targetId),
    isWolf: state.roles[targetId] === "werwolf",
  };
  // Give Seer 4.5s to read result before moving on
  state.phaseEndsAt = Math.min(state.phaseEndsAt, now + 4_500);
  return true;
}

export function handleWerwolfWitchAct(
  state: WerwolfInternal,
  playerId: string,
  heal: boolean,
  poisonTargetId: string | null,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "night_hexe") return false;
  if (!state.aliveIds.includes(playerId) || state.roles[playerId] !== "hexe") {
    return false;
  }
  if (state.witchActedThisNight) return false;

  if (heal && state.witchHealAvailable && state.nightAttackTarget) {
    state.witchHealedNight = true;
    state.witchHealAvailable = false;
  }

  if (
    poisonTargetId &&
    state.witchPoisonAvailable &&
    state.aliveIds.includes(poisonTargetId) &&
    poisonTargetId !== playerId
  ) {
    state.witchPoisonTarget = poisonTargetId;
    state.witchPoisonAvailable = false;
  }

  state.witchActedThisNight = true;
  advanceAfterNightStep(state, players, now);
  return true;
}

export function handleWerwolfDayVote(
  state: WerwolfInternal,
  playerId: string,
  targetId: string,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "day_vote") return false;
  if (!state.aliveIds.includes(playerId)) return false;
  if (targetId !== "skip" && !state.aliveIds.includes(targetId)) return false;

  state.dayVotes[playerId] = targetId;

  if (state.aliveIds.every((id) => Boolean(state.dayVotes[id]))) {
    advanceAfterNightStep(state, players, now);
  }
  return true;
}

export function handleWerwolfHunterShoot(
  state: WerwolfInternal,
  playerId: string,
  targetId: string,
  players: Player[],
  now: number
): boolean {
  if (state.phase !== "hunter_revenge") return false;
  if (state.hunterPendingId !== playerId) return false;
  if (!state.aliveIds.includes(targetId)) return false;

  const died: string[] = [];
  state.hunterPendingId = null;
  killPlayer(state, targetId, died);
  state.lastDiedIds = died;

  if (checkAndSetWinner(state, players)) {
    enterPhase(state, "game_over", now, players);
    return true;
  }

  if (state.afterHunterNext === "night_intro") {
    state.dayNumber += 1;
    enterPhase(state, "night_intro", now, players);
  } else {
    enterPhase(state, "day_discussion", now, players);
  }
  return true;
}

export function handleWerwolfSkipPhase(
  state: WerwolfInternal,
  players: Player[],
  now: number
): boolean {
  if (
    state.phase === "day_discussion" ||
    state.phase === "morning_reveal" ||
    state.phase === "vote_result"
  ) {
    advanceAfterNightStep(state, players, now);
    return true;
  }
  return false;
}

export function tickWerwolf(
  state: WerwolfInternal,
  players: Player[],
  now: number
): { changed: boolean; nextAlarmAt: number | null } {
  if (state.phase === "game_over") {
    return { changed: false, nextAlarmAt: null };
  }
  if (state.phaseEndsAt > 0 && now >= state.phaseEndsAt) {
    advanceAfterNightStep(state, players, now);
    return {
      changed: true,
      nextAlarmAt: state.phaseEndsAt > 0 ? state.phaseEndsAt : null,
    };
  }
  return {
    changed: false,
    nextAlarmAt: state.phaseEndsAt > 0 ? state.phaseEndsAt : null,
  };
}

export function toWerwolfPublic(state: WerwolfInternal): WerwolfPublicState {
  const voteCounts: Record<string, number> = {};
  for (const target of Object.values(state.dayVotes)) {
    voteCounts[target] = (voteCounts[target] ?? 0) + 1;
  }

  return {
    phase: state.phase,
    dayNumber: state.dayNumber,
    phaseEndsAt: state.phaseEndsAt,
    aliveIds: state.aliveIds,
    deadIds: state.deadIds,
    revealedRoles: state.revealedRoles,
    readyIds: state.readyIds,
    narratorTitle: state.narratorTitle,
    narratorText: state.narratorText,
    lastNightSummary: state.lastNightSummary,
    lastDiedIds: state.lastDiedIds,
    votes: state.phase === "vote_result" || state.phase === "day_vote" ? state.dayVotes : {},
    voteCounts,
    hunterPendingId: state.hunterPendingId,
    winner: state.winner,
    winnerText: state.winnerText,
    loversRevealed: state.phase === "game_over" && state.lovers ? state.lovers : undefined,
    discussionSec: state.discussionSec,
    soundCue: state.soundCue,
  };
}

export function toWerwolfPrivate(
  state: WerwolfInternal,
  playerId: string,
  players: Player[]
): WerwolfPrivateState {
  const role = state.roles[playerId] ?? "dorfbewohner";
  const alive = state.aliveIds.includes(playerId);

  const teammateIds =
    role === "werwolf"
      ? Object.entries(state.roles)
          .filter(([id, r]) => r === "werwolf" && id !== playerId)
          .map(([id]) => id)
      : [];

  let loverId: string | null = null;
  if (state.lovers) {
    if (state.lovers[0] === playerId) loverId = state.lovers[1];
    else if (state.lovers[1] === playerId) loverId = state.lovers[0];
  }

  let actionType: WerwolfPrivateState["actionType"] = "none";
  let canAct = false;

  if (state.phase === "role_reveal" && alive && !state.readyIds.includes(playerId)) {
    actionType = "confirm_role";
    canAct = true;
  } else if (state.phase === "night_amor" && alive && role === "amor") {
    actionType = "amor_pick";
    canAct = true;
  } else if (state.phase === "night_werwolf" && alive && role === "werwolf") {
    actionType = "wolf_vote";
    canAct = true;
  } else if (
    state.phase === "night_seherin" &&
    alive &&
    role === "seherin" &&
    !state.seerInspectedThisNight
  ) {
    actionType = "seer_inspect";
    canAct = true;
  } else if (
    state.phase === "night_hexe" &&
    alive &&
    role === "hexe" &&
    !state.witchActedThisNight
  ) {
    actionType = "witch_act";
    canAct = true;
  } else if (state.phase === "day_vote" && alive) {
    actionType = "day_vote";
    canAct = true;
  } else if (state.phase === "hunter_revenge" && state.hunterPendingId === playerId) {
    actionType = "hunter_shoot";
    canAct = true;
  }

  const witchInfo =
    role === "hexe" && state.phase === "night_hexe"
      ? {
          healAvailable: state.witchHealAvailable,
          poisonAvailable: state.witchPoisonAvailable,
          attackedPlayerId: state.witchHealAvailable ? state.nightAttackTarget : null,
          attackedPlayerName:
            state.witchHealAvailable && state.nightAttackTarget
              ? getName(players, state.nightAttackTarget)
              : null,
        }
      : undefined;

  return {
    role,
    alive,
    teammateIds,
    loverId,
    canAct,
    actionType,
    seerResult: role === "seherin" ? state.seerLastResult : undefined,
    witchInfo,
    wolfSelections:
      role === "werwolf" && state.phase === "night_werwolf"
        ? state.wolfVotes
        : undefined,
    myVote: state.phase === "day_vote" ? state.dayVotes[playerId] : undefined,
  };
}
