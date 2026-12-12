import {
  buildWordHint,
  levenshtein,
  normalizeGerman,
  pickThreeWords,
} from "../../shared/data/montagsmaler";
import type {
  DrawStroke,
  GuessEntry,
  MontagsmalerPrivateState,
  MontagsmalerPublicState,
  Player,
} from "../../shared/protocol";

export interface MontagsmalerInternal {
  phase: "choosing" | "drawing" | "round_end" | "game_over";
  round: number;
  totalRounds: number;
  turnOrder: string[];
  turnIndex: number;
  wordChoices: string[];
  secretWord: string;
  revealedIndices: number[];
  usedWords: string[];
  phaseEndsAt: number;
  roundDurationSec: number;
  scores: Record<string, number>;
  roundScoreDelta: Record<string, number>;
  guessedPlayerIds: string[];
  strokes: DrawStroke[];
  guesses: GuessEntry[];
  hintsGiven: number;
}

const CHOOSE_DURATION_MS = 18_000;
const ROUND_END_DURATION_MS = 7_000;

export function createMontagsmalerState(
  players: Player[],
  totalRounds: number,
  roundDurationSec: number,
  now: number
): MontagsmalerInternal {
  const turnOrder = players.map((p) => p.id);
  const scores: Record<string, number> = {};
  for (const id of turnOrder) scores[id] = 0;

  const used = new Set<string>();
  const choices = pickThreeWords(used);

  return {
    phase: "choosing",
    round: 1,
    totalRounds: Math.max(1, Math.min(5, totalRounds)),
    turnOrder,
    turnIndex: 0,
    wordChoices: [...choices],
    secretWord: "",
    revealedIndices: [],
    usedWords: [],
    phaseEndsAt: now + CHOOSE_DURATION_MS,
    roundDurationSec: Math.max(45, Math.min(120, roundDurationSec)),
    scores,
    roundScoreDelta: {},
    guessedPlayerIds: [],
    strokes: [],
    guesses: [],
    hintsGiven: 0,
  };
}

export function getCurrentDrawerId(state: MontagsmalerInternal): string {
  return state.turnOrder[state.turnIndex] ?? state.turnOrder[0] ?? "";
}

export function chooseMontagsmalerWord(
  state: MontagsmalerInternal,
  playerId: string,
  word: string,
  now: number
): boolean {
  if (state.phase !== "choosing") return false;
  if (getCurrentDrawerId(state) !== playerId) return false;
  const valid = state.wordChoices.includes(word) ? word : state.wordChoices[0];
  if (!valid) return false;

  state.secretWord = valid;
  state.usedWords.push(valid);
  state.phase = "drawing";
  state.phaseEndsAt = now + state.roundDurationSec * 1000;
  state.revealedIndices = [];
  state.guessedPlayerIds = [];
  state.roundScoreDelta = {};
  state.strokes = [];
  state.guesses = [];
  state.hintsGiven = 0;
  return true;
}

export function addMontagsmalerStroke(
  state: MontagsmalerInternal,
  playerId: string,
  stroke: DrawStroke
): boolean {
  if (state.phase !== "drawing") return false;
  if (getCurrentDrawerId(state) !== playerId) return false;
  if (state.strokes.length > 600) {
    state.strokes.shift();
  }
  state.strokes.push(stroke);
  return true;
}

export function clearMontagsmalerCanvas(
  state: MontagsmalerInternal,
  playerId: string
): boolean {
  if (state.phase !== "drawing") return false;
  if (getCurrentDrawerId(state) !== playerId) return false;
  state.strokes = [];
  return true;
}

export function undoMontagsmalerStroke(
  state: MontagsmalerInternal,
  playerId: string
): string | null {
  if (state.phase !== "drawing") return null;
  if (getCurrentDrawerId(state) !== playerId) return null;
  const removed = state.strokes.pop();
  return removed ? removed.id : null;
}

export function submitMontagsmalerGuess(
  state: MontagsmalerInternal,
  player: Player,
  text: string,
  connectedPlayerIds: string[],
  now: number
): { changed: boolean; roundEnded: boolean } {
  if (state.phase !== "drawing") return { changed: false, roundEnded: false };
  const drawerId = getCurrentDrawerId(state);
  if (player.id === drawerId) return { changed: false, roundEnded: false };
  if (state.guessedPlayerIds.includes(player.id)) return { changed: false, roundEnded: false };

  const trimmed = text.trim().slice(0, 60);
  if (!trimmed) return { changed: false, roundEnded: false };

  const normGuess = normalizeGerman(trimmed);
  const normSecret = normalizeGerman(state.secretWord);

  if (normGuess === normSecret) {
    state.guessedPlayerIds.push(player.id);
    const remainingRatio = Math.max(
      0,
      Math.min(1, (state.phaseEndsAt - now) / (state.roundDurationSec * 1000))
    );
    const guesserPoints = Math.round(60 + remainingRatio * 100);
    const drawerPoints = 35;

    state.scores[player.id] = (state.scores[player.id] ?? 0) + guesserPoints;
    state.scores[drawerId] = (state.scores[drawerId] ?? 0) + drawerPoints;
    state.roundScoreDelta[player.id] = (state.roundScoreDelta[player.id] ?? 0) + guesserPoints;
    state.roundScoreDelta[drawerId] = (state.roundScoreDelta[drawerId] ?? 0) + drawerPoints;

    state.guesses.push({
      id: crypto.randomUUID(),
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      text: `hat das Wort erraten! (+${guesserPoints})`,
      status: "correct",
      timestamp: now,
    });
    trimGuesses(state);

    // Check if all other connected players have guessed
    const activeGuessers = connectedPlayerIds.filter((id) => id !== drawerId);
    const allGuessed =
      activeGuessers.length > 0 &&
      activeGuessers.every((id) => state.guessedPlayerIds.includes(id));

    if (allGuessed) {
      finishDrawingRound(state, now);
      return { changed: true, roundEnded: true };
    }

    return { changed: true, roundEnded: false };
  }

  const dist = levenshtein(normGuess, normSecret);
  const isClose = normSecret.length >= 4 && dist === 1;

  state.guesses.push({
    id: crypto.randomUUID(),
    playerId: player.id,
    playerName: player.name,
    playerColor: player.color,
    text: isClose ? `${trimmed} (Fast dran!)` : trimmed,
    status: isClose ? "close" : "wrong",
    timestamp: now,
  });
  trimGuesses(state);

  return { changed: true, roundEnded: false };
}

function trimGuesses(state: MontagsmalerInternal): void {
  if (state.guesses.length > 24) {
    state.guesses = state.guesses.slice(-24);
  }
}

function finishDrawingRound(state: MontagsmalerInternal, now: number): void {
  state.phase = "round_end";
  state.phaseEndsAt = now + ROUND_END_DURATION_MS;
}

export function advanceMontagsmalerTurn(
  state: MontagsmalerInternal,
  players: Player[],
  now: number
): void {
  // Refresh turnOrder to include only players still present
  const existingIds = new Set(players.map((p) => p.id));
  const nextIndex = state.turnIndex + 1;

  if (nextIndex >= state.turnOrder.length) {
    if (state.round >= state.totalRounds) {
      state.phase = "game_over";
      state.phaseEndsAt = 0;
      return;
    }
    state.round += 1;
    state.turnIndex = 0;
  } else {
    state.turnIndex = nextIndex;
  }

  // Skip disconnected/missing players if possible
  let attempts = 0;
  while (
    attempts < state.turnOrder.length &&
    !existingIds.has(state.turnOrder[state.turnIndex])
  ) {
    state.turnIndex = (state.turnIndex + 1) % state.turnOrder.length;
    attempts++;
  }

  const used = new Set(state.usedWords);
  state.wordChoices = [...pickThreeWords(used)];
  state.secretWord = "";
  state.revealedIndices = [];
  state.strokes = [];
  state.guesses = [];
  state.guessedPlayerIds = [];
  state.roundScoreDelta = {};
  state.hintsGiven = 0;
  state.phase = "choosing";
  state.phaseEndsAt = now + CHOOSE_DURATION_MS;
}

export function tickMontagsmaler(
  state: MontagsmalerInternal,
  players: Player[],
  now: number
): { changed: boolean; nextAlarmAt: number | null } {
  if (state.phase === "game_over") {
    return { changed: false, nextAlarmAt: null };
  }

  if (state.phase === "choosing") {
    if (now >= state.phaseEndsAt) {
      const drawerId = getCurrentDrawerId(state);
      chooseMontagsmalerWord(state, drawerId, state.wordChoices[0] ?? "Sonne", now);
      return { changed: true, nextAlarmAt: getNextMontagsmalerAlarm(state, now) };
    }
    return { changed: false, nextAlarmAt: state.phaseEndsAt };
  }

  if (state.phase === "drawing") {
    if (now >= state.phaseEndsAt) {
      finishDrawingRound(state, now);
      return { changed: true, nextAlarmAt: state.phaseEndsAt };
    }

    const totalMs = state.roundDurationSec * 1000;
    const remainingMs = state.phaseEndsAt - now;
    const desiredHints =
      remainingMs <= totalMs * 0.25 ? 2 : remainingMs <= totalMs * 0.55 ? 1 : 0;

    let changed = false;
    while (state.hintsGiven < desiredHints) {
      revealOneLetter(state);
      state.hintsGiven += 1;
      changed = true;
    }

    return { changed, nextAlarmAt: getNextMontagsmalerAlarm(state, now) };
  }

  if (state.phase === "round_end") {
    if (now >= state.phaseEndsAt) {
      advanceMontagsmalerTurn(state, players, now);
      return { changed: true, nextAlarmAt: getNextMontagsmalerAlarm(state, now) };
    }
    return { changed: false, nextAlarmAt: state.phaseEndsAt };
  }

  return { changed: false, nextAlarmAt: null };
}

export function getNextMontagsmalerAlarm(
  state: MontagsmalerInternal,
  now: number
): number | null {
  if (state.phase === "game_over") return null;
  if (state.phase === "choosing" || state.phase === "round_end") {
    return state.phaseEndsAt;
  }
  if (state.phase === "drawing") {
    const totalMs = state.roundDurationSec * 1000;
    const hint1At = state.phaseEndsAt - Math.round(totalMs * 0.55);
    const hint2At = state.phaseEndsAt - Math.round(totalMs * 0.25);
    if (state.hintsGiven < 1 && hint1At > now) return hint1At;
    if (state.hintsGiven < 2 && hint2At > now) return hint2At;
    return state.phaseEndsAt;
  }
  return null;
}

function revealOneLetter(state: MontagsmalerInternal): void {
  const candidates: number[] = [];
  const revealed = new Set(state.revealedIndices);
  for (let i = 0; i < state.secretWord.length; i++) {
    const ch = state.secretWord[i];
    if (ch !== " " && ch !== "-" && !revealed.has(i)) {
      candidates.push(i);
    }
  }
  if (candidates.length > 2) {
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    state.revealedIndices.push(pick);
  }
}

export function toMontagsmalerPublic(
  state: MontagsmalerInternal
): MontagsmalerPublicState {
  const drawerId = getCurrentDrawerId(state);
  const revealed = new Set(state.revealedIndices);
  const showFull = state.phase === "round_end" || state.phase === "game_over";

  return {
    phase: state.phase,
    round: state.round,
    totalRounds: state.totalRounds,
    turnIndex: state.turnIndex,
    drawerId,
    wordHint: showFull
      ? state.secretWord
      : state.secretWord
        ? buildWordHint(state.secretWord, revealed)
        : "",
    wordLength: state.secretWord.replace(/[\s-]/g, "").length,
    revealedWord: showFull ? state.secretWord : undefined,
    phaseEndsAt: state.phaseEndsAt,
    scores: state.scores,
    roundScoreDelta: state.roundScoreDelta,
    guessedPlayerIds: state.guessedPlayerIds,
    strokes: state.strokes,
    guesses: state.guesses,
    roundDurationSec: state.roundDurationSec,
  };
}

export function toMontagsmalerPrivate(
  state: MontagsmalerInternal,
  playerId: string
): MontagsmalerPrivateState {
  const isDrawer = getCurrentDrawerId(state) === playerId;
  const alreadyGuessed = state.guessedPlayerIds.includes(playerId);

  return {
    wordChoices: isDrawer && state.phase === "choosing" ? state.wordChoices : undefined,
    secretWord:
      isDrawer || alreadyGuessed || state.phase === "round_end"
        ? state.secretWord || undefined
        : undefined,
  };
}
