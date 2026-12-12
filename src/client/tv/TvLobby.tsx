import { useEffect, useRef, useState } from "react";
import { COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMode,
  PlayableGameId,
  RoomPublicState,
} from "../../shared/protocol";
import { QrCodeBox } from "../components/QrCodeBox";

interface TvLobbyProps {
  state: RoomPublicState;
  joinUrl: string;
  send: (msg: ClientMessage) => void;
}

interface GameCatalogItem {
  id: PlayableGameId;
  title: string;
  emoji: string;
  minPlayers: number;
  maxPlayers: number;
  playersBadge: string;
  description: string;
  rules: string[];
  accent: string;
  btnClass: string;
}

const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: "montagsmaler",
    title: "Montagsmaler",
    emoji: "🎨",
    minPlayers: 2,
    maxPlayers: 10,
    playersBadge: "2–10 Spieler",
    description:
      "Live am Handy zeichnen – jeder Strich erscheint sofort auf dem TV, während alle anderen um die Wette raten!",
    rules: [
      "Reihum wählt ein Spieler am Handy 1 von 3 Begriffen und malt ihn per Finger.",
      "Alle anderen sehen das Bild live am TV und tippen ihre Lösung am Handy ein.",
      "Je schneller du errätst, desto mehr Punkte – auch der Zeichner kassiert mit!",
    ],
    accent: "#38bdf8",
    btnClass: "btn-primary",
  },
  {
    id: "werwolf",
    title: "Werwolf",
    emoji: "🐺",
    minPlayers: 3,
    maxPlayers: 12,
    playersBadge: "3–12 Spieler",
    description:
      "Automatischer TV-Moderator für Nacht & Tag! Geheime Rollen (Werwolf, Seherin, Hexe, Amor, Jäger) auf dem Handy.",
    rules: [
      "Jeder schaut geheim auf sein Handy (Tippen zum Aufdecken/Verbergen).",
      "Nachts ruft der TV nacheinander Amor, Werwölfe, Seherin & Hexe auf.",
      "Tagsüber wird diskutiert und per Handy abgestimmt, wer aus dem Dorf fliegt!",
    ],
    accent: "#f59e0b",
    btnClass: "btn-amber",
  },
  {
    id: "monopoly",
    title: "Monopoly",
    emoji: "🎩",
    minPlayers: 2,
    maxPlayers: 6,
    playersBadge: "2–6 Spieler",
    description:
      "Das klassische Wohnzimmer-Monopoly! Straßen kaufen, Häuser & Hotels bauen, Miete kassieren & alle anderen ausstechen.",
    rules: [
      "Start mit 1.500 € – am Handy würfeln, freie Straßen kaufen & bei Pasch nochmal ziehen.",
      "Besitzt du alle Straßen einer Farbe, kannst du am Handy Häuser & Hotels bauen.",
      "Frei-Parken sammelt Steuern als Jackpot – wer am Ende das größte Vermögen hat, gewinnt!",
    ],
    accent: "#10b981",
    btnClass: "btn-emerald",
  },
  {
    id: "couple-monopoly",
    title: "Herz & Funke",
    emoji: "🥂",
    minPlayers: 2,
    maxPlayers: 2,
    playersBadge: "2 Spieler (Paare)",
    description:
      "Sinnliches Paar-Brettspiel mit Story, Decknamen, 3 Stufen (Sicher / Flirt / Mutig), Wildcards & zwei Kronen.",
    rules: [
      "Wählt euren Modus (1–3) und Decknamen – sichert Date-Spots mit Funken (♥) & nutzt Wildcards (🃏).",
      "Auf Partner-Feldern wählst du: 💎 Sicher zahlen, 🌹 Flirt oder 🔥 Mutig (0 ♥ + volle Aufgabe für Knistern 🔥).",
      "Jeder hat 2 Komfort-Joker (🎟️) zum Überspringen. Am Ende gibt’s die 👑 Gold- & 🔥 Knister-Krone!",
    ],
    accent: "#ec4899",
    btnClass: "btn-rose",
  },
];

export function TvLobby({ state, joinUrl, send }: TvLobbyProps) {
  const connectedPlayers = state.players.filter((p) => p.connected);
  const connectedCount = connectedPlayers.length;

  // Stage 1 (Home Grid 2x2): D-Pad index 0..3
  const [focusedGameIdx, setFocusedGameIdx] = useState(0);
  const gameBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Stage 2 (Ready Room): D-Pad controls (settings + Start + Back)
  const [readyFocusId, setReadyFocusId] = useState<string>("start");
  const startBtnRef = useRef<HTMLButtonElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);

  const selectedGame = state.selectedLobbyGame
    ? GAME_CATALOG.find((g) => g.id === state.selectedLobbyGame) ?? null
    : null;

  const canStart = selectedGame ? connectedCount >= selectedGame.minPlayers : false;

  // Focus active button in Stage 1 so Fire TV D-Pad / Enter works without moving a cursor
  useEffect(() => {
    if (!selectedGame) {
      gameBtnRefs.current[focusedGameIdx]?.focus();
    }
  }, [focusedGameIdx, selectedGame]);

  // Auto-focus Start button once enough players joined in Stage 2
  useEffect(() => {
    if (!selectedGame) return;
    if (canStart) {
      setReadyFocusId("start");
      startBtnRef.current?.focus();
    } else {
      setReadyFocusId("back");
      backBtnRef.current?.focus();
    }
  }, [selectedGame?.id, canStart]);

  // Global Fire TV D-Pad + Media Keys handler (Arrow keys, Enter, Back, Rewind/FastForward/PlayPause)
  useEffect(() => {
    const isPrevKey = (e: KeyboardEvent) =>
      e.key === "MediaRewind" ||
      e.key === "MediaTrackPrevious" ||
      e.keyCode === 227 ||
      e.keyCode === 89 ||
      e.keyCode === 177;

    const isNextKey = (e: KeyboardEvent) =>
      e.key === "MediaFastForward" ||
      e.key === "MediaTrackNext" ||
      e.keyCode === 228 ||
      e.keyCode === 90 ||
      e.keyCode === 176;

    const isPlayKey = (e: KeyboardEvent) =>
      e.key === "MediaPlayPause" ||
      e.key === "MediaPlay" ||
      e.keyCode === 179 ||
      e.keyCode === 85;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (!selectedGame) {
        // 2x2 Grid Navigation (D-Pad + Fire TV Media Keys)
        if (isNextKey(e)) {
          e.preventDefault();
          setFocusedGameIdx((i) => (i + 1) % GAME_CATALOG.length);
        } else if (isPrevKey(e)) {
          e.preventDefault();
          setFocusedGameIdx((i) => (i - 1 + GAME_CATALOG.length) % GAME_CATALOG.length);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setFocusedGameIdx((i) => (i % 2 === 0 ? i + 1 : i - 1));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setFocusedGameIdx((i) => (i % 2 === 1 ? i - 1 : i + 1));
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          setFocusedGameIdx((i) => (i + 2) % 4);
        } else if (e.key === "Enter" || e.key === " " || isPlayKey(e)) {
          e.preventDefault();
          const chosen = GAME_CATALOG[focusedGameIdx];
          if (chosen) {
            send({ type: "select_lobby_game", game: chosen.id });
          }
        }
        return;
      }

      // Stage 2: Ready Room Navigation (D-Pad + Fire TV Media Keys)
      if (e.key === "Backspace" || e.key === "Escape" || isPrevKey(e)) {
        e.preventDefault();
        send({ type: "select_lobby_game", game: null });
        return;
      }

      // Play/Pause directly starts game once ready
      if (isPlayKey(e)) {
        e.preventDefault();
        if (canStart) {
          send({ type: "start_game", game: selectedGame.id });
        }
        return;
      }

      // Cycle Couple Mode with Left/Right or FastForward when couple-monopoly is open
      if (
        selectedGame.id === "couple-monopoly" &&
        (e.key === "ArrowLeft" || e.key === "ArrowRight" || isNextKey(e))
      ) {
        e.preventDefault();
        const modes: CoupleMode[] = ["playful", "romantic", "sensual"];
        const cur = modes.indexOf(state.selectedCoupleMode);
        const next =
          e.key === "ArrowLeft"
            ? modes[(cur + modes.length - 1) % modes.length]
            : modes[(cur + 1) % modes.length];
        send({ type: "update_lobby_settings", coupleMode: next });
        return;
      }

      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (canStart) {
          setReadyFocusId((prev) => {
            const next = prev === "start" ? "back" : "start";
            if (next === "start") startBtnRef.current?.focus();
            else backBtnRef.current?.focus();
            return next;
          });
        } else {
          setReadyFocusId("back");
          backBtnRef.current?.focus();
        }
        return;
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (readyFocusId === "start" && canStart) {
          send({ type: "start_game", game: selectedGame.id });
        } else if (readyFocusId === "back") {
          send({ type: "select_lobby_game", game: null });
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedGame, focusedGameIdx, readyFocusId, canStart, state.selectedCoupleMode, send]);

  /* =========================================================
   * STAGE 2: SELECTED GAME READY-LOBBY WITH HUGE QR CODE
   * ========================================================= */
  if (selectedGame) {
    const missing = Math.max(0, selectedGame.minPlayers - connectedCount);
    return (
      <div className="tv-ready-stage">
        {/* Left: Huge QR Code for joining */}
        <aside className="glass-card tv-ready-qr-panel">
          <div className="pill" style={{ borderColor: selectedGame.accent }}>
            📱 Mit dem Handy scannen zum Beitreten
          </div>
          <QrCodeBox value={joinUrl} size={275} />
          <div className="tv-join-code-big">{state.roomCode}</div>
          <div className="tv-join-url">{joinUrl}</div>
        </aside>

        {/* Right: Game Details, Players, Mode Settings & Start/Back Buttons */}
        <main className="glass-card tv-ready-info-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: "3.2rem", lineHeight: 1 }}>{selectedGame.emoji}</span>
              <div>
                <h2
                  className={selectedGame.id === "couple-monopoly" ? "serif" : ""}
                  style={{ margin: 0, fontSize: "2.2rem" }}
                >
                  {selectedGame.title}
                </h2>
                <div style={{ color: "var(--text-muted)", fontSize: "1rem" }}>
                  {selectedGame.playersBadge} · Warteraum
                </div>
              </div>
            </div>

            <span
              className="pill"
              style={{
                fontSize: "1.05rem",
                borderColor: canStart ? "#10b981" : "#f59e0b",
                background: canStart
                  ? "rgba(16, 185, 129, 0.22)"
                  : "rgba(245, 158, 11, 0.18)",
                color: canStart ? "#a7f3d0" : "#fde68a",
              }}
            >
              {canStart
                ? `✅ Bereit (${connectedCount} Spieler)`
                : `⏳ Noch ${missing} ${missing === 1 ? "Spieler" : "Spieler"} nötig (${connectedCount}/${selectedGame.minPlayers})`}
            </span>
          </div>

          <p style={{ margin: 0, color: "#cbd5e1", fontSize: "1.05rem", lineHeight: 1.45 }}>
            {selectedGame.description}
          </p>

          {/* Compact "So funktioniert's" Rules Guide right in Ready Room */}
          <div className="tv-rules-box" style={{ borderColor: `${selectedGame.accent}55` }}>
            <div style={{ fontSize: "0.84rem", fontWeight: 800, color: selectedGame.accent, marginBottom: 6 }}>
              📖 SO FUNKTIONIERT’S
            </div>
            <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4, fontSize: "0.95rem", color: "#e2e8f0" }}>
              {selectedGame.rules.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          {/* Optional Couple Mode Selector right inside Ready Room */}
          {selectedGame.id === "couple-monopoly" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: "0.9rem", color: "#f9a8d4", fontWeight: 700 }}>
                MODUS WÄHLEN (◀ / ▶ auf der Fernbedienung oder am Handy)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {(["playful", "romantic", "sensual"] as CoupleMode[]).map((m) => {
                  const meta = COUPLE_MODES[m];
                  const active = state.selectedCoupleMode === m;
                  return (
                    <button
                      key={m}
                      className={`mode-select-card ${active ? "selected" : ""}`}
                      onClick={() => send({ type: "update_lobby_settings", coupleMode: m })}
                    >
                      <div style={{ fontWeight: 800 }}>
                        {meta.emoji} {meta.name}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#cbd5e1" }}>
                        {meta.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Connected Players in Ready Lobby */}
          <div className="tv-ready-players-box">
            <div style={{ fontSize: "0.92rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: 10 }}>
              BEIGETRETENE SPIELER ({connectedCount})
            </div>
            {state.players.length === 0 ? (
              <div style={{ color: "var(--text-muted)", padding: "12px 0", fontSize: "1.05rem" }}>
                Scanne den großen QR-Code links mit dem Smartphone, um beizutreten…
              </div>
            ) : (
              <div className="players-list">
                {state.players.map((p) => (
                  <div
                    key={p.id}
                    className={`player-chip ${p.connected ? "" : "offline"}`}
                    style={{ borderColor: p.connected ? p.color : "transparent" }}
                  >
                    <span className="player-avatar">{p.avatar}</span>
                    <span>{p.name}</span>
                    {p.isHost && <span title="Host">👑</span>}
                    <button
                      className="kick-btn"
                      title={`${p.name} rauswerfen`}
                      onClick={() => send({ type: "kick_player", targetId: p.id })}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Start & Back Action Buttons (D-Pad Focusable!) */}
          <div style={{ display: "flex", gap: 14, marginTop: "auto" }}>
            <button
              ref={startBtnRef}
              className={`btn ${selectedGame.btnClass} tv-dpad-btn ${
                readyFocusId === "start" && canStart ? "dpad-focused" : ""
              }`}
              style={{ flex: 2, padding: "20px 26px", fontSize: "1.3rem" }}
              disabled={!canStart}
              onClick={() => send({ type: "start_game", game: selectedGame.id })}
            >
              {canStart
                ? `▶ ${selectedGame.title} starten (⏯)`
                : `🔒 Warte auf Spieler (${connectedCount}/${selectedGame.minPlayers})`}
            </button>

            <button
              ref={backBtnRef}
              className={`btn tv-dpad-btn ${
                readyFocusId === "back" ? "dpad-focused" : ""
              }`}
              style={{ flex: 1, padding: "20px 18px", fontSize: "1.08rem" }}
              onClick={() => send({ type: "select_lobby_game", game: null })}
            >
              ← Zurück (⏪)
            </button>
          </div>
        </main>
      </div>
    );
  }

  /* =========================================================
   * STAGE 1: GAME SELECTION MENU (D-PAD GRID + SMALL TOP QR)
   * ========================================================= */
  return (
    <div className="tv-home-layout">
      {/* Top Strip: Small QR Code for early Ready-Lobby joining + D-Pad hint */}
      <section className="glass-card tv-home-topstrip">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="pill" style={{ borderColor: "#fde047", color: "#fde047" }}>
              🎮 ⏪ / ⏩ wechseln · ⏯ auswählen (oder Host-Handy)
            </span>
            <span className="pill">
              👥 {connectedCount} {connectedCount === 1 ? "Handy" : "Handys"} bereit
            </span>
          </div>
          <h2 style={{ margin: "4px 0 0", fontSize: "1.75rem" }}>
            Welches Spiel möchtet ihr heute spielen?
          </h2>
          {state.players.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              {state.players.map((p) => (
                <span
                  key={p.id}
                  className="pill"
                  style={{
                    fontSize: "0.86rem",
                    borderColor: p.connected ? p.color : "transparent",
                    opacity: p.connected ? 1 : 0.45,
                  }}
                >
                  {p.avatar} {p.name} {p.isHost ? "👑" : ""}
                  <button
                    className="kick-btn"
                    title={`${p.name} rauswerfen`}
                    onClick={() => send({ type: "kick_player", targetId: p.id })}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Small QR code in top-right of menu for early lobby join */}
        <div className="tv-mini-qr-card">
          <QrCodeBox value={joinUrl} size={94} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 700 }}>
              VORAB BEITRETEN
            </span>
            <span style={{ fontSize: "1.45rem", fontWeight: 900, letterSpacing: "0.14em", color: "#fde047" }}>
              {state.roomCode}
            </span>
            <span style={{ fontSize: "0.76rem", color: "#93c5fd" }}>
              Ready-Lobby QR
            </span>
          </div>
        </div>
      </section>

      {/* 2x2 D-Pad Navigable Game Cards */}
      <section className="tv-games-grid-2x2">
        {GAME_CATALOG.map((game, idx) => {
          const isFocused = focusedGameIdx === idx;
          return (
            <button
              key={game.id}
              ref={(el) => {
                gameBtnRefs.current[idx] = el;
              }}
              className={`tv-game-tile ${isFocused ? "dpad-focused" : ""}`}
              style={{
                borderColor: isFocused ? "#fde047" : `${game.accent}44`,
              }}
              onFocus={() => setFocusedGameIdx(idx)}
              onMouseEnter={() => setFocusedGameIdx(idx)}
              onClick={() => send({ type: "select_lobby_game", game: game.id })}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <span style={{ fontSize: "3.1rem", lineHeight: 1 }}>{game.emoji}</span>
                <span
                  className="pill"
                  style={{
                    borderColor: `${game.accent}88`,
                    background: `${game.accent}22`,
                  }}
                >
                  {game.playersBadge}
                </span>
              </div>

              <h3
                className={game.id === "couple-monopoly" ? "serif" : ""}
                style={{ margin: "6px 0 2px", fontSize: "1.75rem", fontWeight: 900 }}
              >
                {game.title}
              </h3>

              <p style={{ margin: 0, color: "#cbd5e1", fontSize: "1rem", lineHeight: 1.45, flex: 1 }}>
                {game.description}
              </p>

              <div className="tv-tile-cta" style={{ color: isFocused ? "#fde047" : game.accent }}>
                {isFocused ? "⏯ / OK drücken → QR-Lobby öffnen ▶" : "Auswählen →"}
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
