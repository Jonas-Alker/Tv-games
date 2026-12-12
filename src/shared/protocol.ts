export type GameId =
  | "lobby"
  | "montagsmaler"
  | "werwolf"
  | "monopoly"
  | "couple-monopoly";

export type PlayableGameId = Exclude<GameId, "lobby">;

export type ClientRole = "tv" | "player";

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  connected: boolean;
  isHost: boolean;
  joinedAt: number;
}

/* =========================
 * 1. MONTAGSMALER TYPES
 * ========================= */

export interface DrawStroke {
  id: string;
  color: string;
  size: number;
  points: Array<[number, number]>; // normalized 0..1 coordinates
  isEraser?: boolean;
}

export interface GuessEntry {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  text: string;
  status: "wrong" | "close" | "correct" | "system";
  timestamp: number;
}

export interface MontagsmalerPublicState {
  phase: "choosing" | "drawing" | "round_end" | "game_over";
  round: number;
  totalRounds: number;
  turnIndex: number;
  drawerId: string;
  wordHint: string;
  wordLength: number;
  revealedWord?: string;
  phaseEndsAt: number;
  scores: Record<string, number>;
  roundScoreDelta: Record<string, number>;
  guessedPlayerIds: string[];
  strokes: DrawStroke[];
  guesses: GuessEntry[];
  roundDurationSec: number;
}

export interface MontagsmalerPrivateState {
  wordChoices?: string[];
  secretWord?: string;
}

/* =========================
 * 2. WERWOLF TYPES
 * ========================= */

export type WerwolfRoleId =
  | "werwolf"
  | "seherin"
  | "hexe"
  | "amor"
  | "jaeger"
  | "dorfbewohner";

export type WerwolfPhase =
  | "role_reveal"
  | "night_intro"
  | "night_amor"
  | "night_werwolf"
  | "night_seherin"
  | "night_hexe"
  | "morning_reveal"
  | "day_discussion"
  | "day_vote"
  | "vote_result"
  | "hunter_revenge"
  | "game_over";

export interface WerwolfPublicState {
  phase: WerwolfPhase;
  dayNumber: number;
  phaseEndsAt: number;
  aliveIds: string[];
  deadIds: string[];
  revealedRoles: Record<string, WerwolfRoleId>;
  readyIds: string[];
  narratorTitle: string;
  narratorText: string;
  lastNightSummary: string;
  lastDiedIds: string[];
  votes: Record<string, string>;
  voteCounts: Record<string, number>;
  hunterPendingId: string | null;
  winner: "dorf" | "werwolf" | "liebespaar" | null;
  winnerText: string;
  loversRevealed?: [string, string];
  discussionSec: number;
  soundCue?: "night" | "wolf" | "morning" | "death" | "vote" | "victory";
}

export interface WerwolfPrivateState {
  role: WerwolfRoleId;
  alive: boolean;
  teammateIds: string[];
  loverId: string | null;
  canAct: boolean;
  actionType:
    | "none"
    | "confirm_role"
    | "amor_pick"
    | "wolf_vote"
    | "seer_inspect"
    | "witch_act"
    | "day_vote"
    | "hunter_shoot";
  seerResult?: { targetId: string; targetName: string; isWolf: boolean } | null;
  witchInfo?: {
    healAvailable: boolean;
    poisonAvailable: boolean;
    attackedPlayerId: string | null;
    attackedPlayerName: string | null;
  };
  wolfSelections?: Record<string, string>;
  myVote?: string;
}

/* =========================
 * 3. PAAR-MONOPOLY TYPES (SMOOCH-INSPIRED)
 * ========================= */

export type CoupleMode = "playful" | "romantic" | "sensual";

export type CoverTier = "base" | "tease" | "bold";

export type WildcardKind =
  | "extra_turn"
  | "swap_positions"
  | "steal_sparks"
  | "double_heat";

export interface CoupleStory {
  id: string;
  title: string;
  emoji: string;
  premise: string;
  aliasPool: string[];
}

export interface CoupleWildcard {
  id: string;
  kind: WildcardKind;
  ownerId: string;
  title: string;
  emoji: string;
  description: string;
  used: boolean;
}

export type BoardFieldKind =
  | "start"
  | "date"
  | "spark_card"
  | "heart_question"
  | "cuddle_break"
  | "wish_well"
  | "surprise";

export interface CoupleBoardField {
  index: number;
  kind: BoardFieldKind;
  name: string;
  emoji: string;
  group?: string;
  groupColor?: string;
  price?: number;
  rent?: number;
  upgradeCost?: number;
}

export interface ActiveCoupleCard {
  id: string;
  kind:
    | "field_challenge"
    | "spark_card"
    | "heart_question"
    | "cuddle_break"
    | "wish_well"
    | "surprise";
  title: string;
  subtitle: string;
  prompt: string;
  tier?: CoverTier;
  timerSec?: number;
  timerEndsAt?: number | null;
  rewardSparks?: number;
  heatGain?: number;
  actorId: string;
  partnerId: string;
  fieldIndex?: number;
  // 3-tier cover options when landing on partner's field
  baseCost?: number;
  teaseCost?: number;
  teaseHeat?: number;
  teasePrompt?: string;
  teaseTimerSec?: number;
  boldCost?: number;
  boldHeat?: number;
  boldPrompt?: string;
  boldTimerSec?: number;
  backOutCost?: number;
}

export interface WishVoucher {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  redeemed: boolean;
}

export interface CoupleMonopolyPublicState {
  mode: CoupleMode;
  phase:
    | "story_setup"
    | "rolling"
    | "buy_or_pass"
    | "rent_or_dare"
    | "card_active"
    | "game_over";
  story: CoupleStory;
  aliases: Record<string, string>;
  readyIds: string[];
  playerIds: [string, string];
  currentTurnIndex: 0 | 1;
  round: number; // Chapter number
  maxRounds: number; // Max chapters (0 = endless)
  positions: Record<string, number>;
  sparks: Record<string, number>; // Währung: Funken (♥)
  heat: Record<string, number>; // Persönlicher Knister-Score (🔥)
  freePasses: Record<string, number>; // Komfort-Joker zum kostenlosen Überspringen
  bondPoints: number; // Gemeinsame Nähe
  ownership: Record<number, { ownerId: string; level: 1 | 2 }>;
  lastDice: [number, number] | null;
  lastMoveSteps: number;
  extraTurnPending: boolean;
  doubleHeatPending: Record<string, boolean>;
  activeCard: ActiveCoupleCard | null;
  vouchers: WishVoucher[];
  wildcards: CoupleWildcard[];
  log: string[];
  winnerId: string | null;
  greedyCrownIds: string[];
  passionateCrownIds: string[];
  soundCue?: "dice" | "buy" | "card" | "heart" | "victory";
}

/* =========================
 * 4. CLASSIC MONOPOLY TYPES
 * ========================= */

export type MonopolyFieldKind =
  | "go"
  | "property"
  | "station"
  | "chance"
  | "community"
  | "tax"
  | "jail"
  | "free_parking"
  | "go_to_jail";

export interface MonopolyField {
  index: number;
  kind: MonopolyFieldKind;
  name: string;
  emoji: string;
  group?: string;
  groupColor?: string;
  price?: number;
  rents?: number[];
  houseCost?: number;
  taxAmount?: number;
}

export interface MonopolyPublicState {
  phase: "rolling" | "buy_or_pass" | "turn_end" | "game_over";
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
  extraRollEarned: boolean;
  activeCard: { kind: "chance" | "community"; title: string; text: string } | null;
  pendingBuyIndex: number | null;
  log: string[];
  winnerId: string | null;
  soundCue?: "dice" | "buy" | "rent" | "card" | "jail" | "victory";
}

/* =========================
 * ROOM & WEBSOCKET MESSAGES
 * ========================= */

export interface RoomPublicState {
  roomCode: string;
  activeGame: GameId;
  selectedLobbyGame: PlayableGameId | null;
  players: Player[];
  selectedCoupleMode: CoupleMode;
  coupleMaxRounds: number;
  montagsmalerRounds: number;
  montagsmalerDuration: number;
  werwolfDiscussionSec: number;
  montagsmaler: MontagsmalerPublicState | null;
  werwolf: WerwolfPublicState | null;
  monopoly: MonopolyPublicState | null;
  coupleMonopoly: CoupleMonopolyPublicState | null;
  serverTime: number;
}

export interface RoomPrivateState {
  playerId: string;
  montagsmaler?: MontagsmalerPrivateState;
  werwolf?: WerwolfPrivateState;
}

export type ServerMessage =
  | { type: "welcome"; role: ClientRole; playerId?: string; roomCode: string }
  | { type: "state"; publicState: RoomPublicState; privateState?: RoomPrivateState }
  | { type: "draw_stroke"; stroke: DrawStroke }
  | { type: "draw_clear" }
  | { type: "draw_undo"; strokeId: string }
  | { type: "error"; message: string };

export type ClientMessage =
  | { type: "tv_hello" }
  | { type: "player_join"; name: string; avatar: string; playerId?: string }
  | { type: "kick_player"; targetId: string }
  | {
      type: "update_lobby_settings";
      coupleMode?: CoupleMode;
      coupleMaxRounds?: number;
      montagsmalerRounds?: number;
      montagsmalerDuration?: number;
      werwolfDiscussionSec?: number;
    }
  | { type: "select_lobby_game"; game: PlayableGameId | null }
  | { type: "start_game"; game: PlayableGameId }
  | { type: "return_lobby" }
  // Montagsmaler
  | { type: "mm_choose_word"; word: string }
  | { type: "mm_stroke"; stroke: DrawStroke }
  | { type: "mm_clear" }
  | { type: "mm_undo" }
  | { type: "mm_guess"; text: string }
  | { type: "mm_next_turn" }
  // Werwolf
  | { type: "ww_ready" }
  | { type: "ww_amor_pick"; targets: [string, string] }
  | { type: "ww_wolf_vote"; targetId: string }
  | { type: "ww_seer_inspect"; targetId: string }
  | { type: "ww_witch_act"; heal: boolean; poisonTargetId: string | null }
  | { type: "ww_start_vote" }
  | { type: "ww_day_vote"; targetId: string }
  | { type: "ww_hunter_shoot"; targetId: string }
  | { type: "ww_next_phase" }
  // Paar-Monopoly
  | { type: "cm_set_alias"; alias: string }
  | { type: "cm_story_ready" }
  | { type: "cm_play_wildcard"; wildcardId: string }
  | { type: "cm_roll" }
  | { type: "cm_buy_field" }
  | { type: "cm_upgrade_field" }
  | { type: "cm_pass_buy" }
  | { type: "cm_choose_cover"; tier: CoverTier }
  | { type: "cm_choose_rent_pay" }
  | { type: "cm_choose_rent_dare" }
  | { type: "cm_start_timer" }
  | { type: "cm_complete_card" }
  | { type: "cm_use_free_pass" }
  | { type: "cm_back_out" }
  | { type: "cm_redeem_voucher"; voucherId: string }
  | { type: "cm_finish_game" }
  // Classic Monopoly
  | { type: "mp_roll" }
  | { type: "mp_pay_bail" }
  | { type: "mp_buy" }
  | { type: "mp_pass_buy" }
  | { type: "mp_build_house"; fieldIndex: number }
  | { type: "mp_end_turn" }
  | { type: "mp_finish_game" };
