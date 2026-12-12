import { useEffect, useRef } from "react";
import type {
  ClientMessage,
  DrawStroke,
  MontagsmalerPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { sound } from "../lib/sound";

interface TvMontagsmalerProps {
  game: MontagsmalerPublicState;
  players: Player[];
  clockOffset: number;
  liveStrokesRef: React.MutableRefObject<DrawStroke[]>;
  drawVersion: number;
  send: (msg: ClientMessage) => void;
}

export function TvMontagsmaler({
  game,
  players,
  clockOffset,
  liveStrokesRef,
  drawVersion,
  send,
}: TvMontagsmalerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const secondsLeft = useCountdown(game.phaseEndsAt, clockOffset);
  const prevGuessedCount = useRef(0);

  const drawer = players.find((p) => p.id === game.drawerId);

  // Sound cues when someone guesses correctly or game ends
  useEffect(() => {
    if (game.guessedPlayerIds.length > prevGuessedCount.current) {
      sound.playCorrect();
    }
    prevGuessedCount.current = game.guessedPlayerIds.length;
  }, [game.guessedPlayerIds.length]);

  useEffect(() => {
    if (game.phase === "game_over") {
      sound.playVictory();
    }
  }, [game.phase]);

  // Redraw canvas whenever strokes change or window resizes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const strokes =
        liveStrokesRef.current.length > 0 ? liveStrokesRef.current : game.strokes;

      for (const s of strokes) {
        if (s.points.length === 0) continue;
        ctx.strokeStyle = s.isEraser ? "#ffffff" : s.color;
        ctx.lineWidth = Math.max(2, s.size * (rect.width / 560));
        ctx.beginPath();
        const [x0, y0] = s.points[0];
        ctx.moveTo(x0 * rect.width, y0 * rect.height);
        if (s.points.length === 1) {
          ctx.lineTo(x0 * rect.width + 0.1, y0 * rect.height + 0.1);
        } else {
          for (let i = 1; i < s.points.length; i++) {
            const [x, y] = s.points[i];
            ctx.lineTo(x * rect.width, y * rect.height);
          }
        }
        ctx.stroke();
      }
    };

    render();
    window.addEventListener("resize", render);
    return () => window.removeEventListener("resize", render);
  }, [game.strokes, drawVersion, liveStrokesRef, game.phase]);

  const sortedPlayers = [...players].sort(
    (a, b) => (game.scores[b.id] ?? 0) - (game.scores[a.id] ?? 0)
  );

  return (
    <div className="mm-tv-layout">
      <div className="mm-canvas-column">
        <div className="glass-card mm-word-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="pill">
              Runde {game.round}/{game.totalRounds}
            </span>
            <span style={{ fontWeight: 700, fontSize: "1.08rem" }}>
              ✏️ {drawer ? `${drawer.avatar} ${drawer.name}` : "Zeichner"}
            </span>
          </div>

          <div className="mm-word-hint">
            {game.phase === "choosing"
              ? "Wort wird gewählt…"
              : game.wordHint || "_ _ _ _"}
          </div>

          <div
            className={`mm-timer-pill ${
              game.phase === "drawing" && secondsLeft <= 12 ? "urgent" : ""
            }`}
          >
            ⏱ {secondsLeft}s
          </div>
        </div>

        <div className="mm-canvas-stage">
          <canvas ref={canvasRef} />

          {game.phase === "choosing" && (
            <div className="mm-stage-overlay">
              <div style={{ fontSize: "4rem" }}>{drawer?.avatar ?? "🎨"}</div>
              <h2 style={{ margin: 0, fontSize: "2.3rem" }}>
                {drawer?.name ?? "Zeichner"} wählt gerade einen Begriff…
              </h2>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "1.2rem" }}>
                Macht euch auf euren Handys bereit zum Raten!
              </p>
            </div>
          )}

          {game.phase === "round_end" && (
            <div className="mm-stage-overlay">
              <span className="pill">Runde beendet</span>
              <div style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>
                Das gesuchte Wort war:
              </div>
              <div
                style={{
                  fontSize: "3.2rem",
                  fontWeight: 900,
                  color: "#fde047",
                  letterSpacing: "0.06em",
                }}
              >
                {game.revealedWord}
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
                {Object.entries(game.roundScoreDelta).map(([pid, pts]) => {
                  const pl = players.find((p) => p.id === pid);
                  return (
                    <span key={pid} className="pill" style={{ background: "rgba(16,185,129,0.22)" }}>
                      {pl?.avatar} {pl?.name}: +{pts}
                    </span>
                  );
                })}
              </div>
              <div style={{ color: "var(--text-muted)" }}>
                Nächster Zeichner in {secondsLeft}s…
              </div>
            </div>
          )}

          {game.phase === "game_over" && (
            <div className="mm-stage-overlay">
              <div style={{ fontSize: "4rem" }}>🏆</div>
              <h2 style={{ margin: 0, fontSize: "2.8rem" }}>Siegerehrung!</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "min(440px, 90%)" }}>
                {sortedPlayers.map((p, idx) => (
                  <div
                    key={p.id}
                    className="mm-score-row"
                    style={{
                      fontSize: "1.3rem",
                      background:
                        idx === 0 ? "rgba(250, 204, 21, 0.22)" : "rgba(255,255,255,0.08)",
                      border: idx === 0 ? "1px solid #facc15" : "none",
                    }}
                  >
                    <span>
                      {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}{" "}
                      {p.avatar} {p.name}
                    </span>
                    <span>{game.scores[p.id] ?? 0} Pkt.</span>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-primary"
                style={{ marginTop: 12 }}
                onClick={() => send({ type: "return_lobby" })}
              >
                Zurück zur Lobby
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar: Scores + Live Guesses */}
      <aside className="mm-sidebar">
        <div className="glass-card mm-scores-box">
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Punktestand</h3>
          {sortedPlayers.map((p) => {
            const guessed = game.guessedPlayerIds.includes(p.id);
            const isDrawer = p.id === game.drawerId;
            return (
              <div key={p.id} className={`mm-score-row ${guessed ? "guessed" : ""}`}>
                <span>
                  {p.avatar} {p.name} {isDrawer ? "✏️" : guessed ? "✅" : ""}
                </span>
                <span style={{ color: "#fde047" }}>{game.scores[p.id] ?? 0}</span>
              </div>
            );
          })}
        </div>

        <div className="glass-card mm-chat-box">
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Live-Tipps</h3>
          <div className="mm-chat-feed">
            {game.guesses.length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                Tippt eure Lösungen am Handy ein!
              </div>
            ) : (
              [...game.guesses].reverse().map((g) => (
                <div key={g.id} className={`mm-guess-item ${g.status}`}>
                  <strong style={{ color: g.playerColor }}>{g.playerName}: </strong>
                  {g.text}
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
