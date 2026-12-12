import { useEffect, useRef, useState } from "react";
import type {
  ClientMessage,
  DrawStroke,
  MontagsmalerPrivateState,
  MontagsmalerPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { vibrate } from "../lib/sound";

interface MobileMontagsmalerProps {
  game: MontagsmalerPublicState;
  priv?: MontagsmalerPrivateState;
  me: Player;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

const INK_COLORS = [
  "#0f172a",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#10b981",
  "#3b82f6",
  "#a855f7",
  "#92400e",
];

const BRUSH_SIZES = [
  { label: "Fein", size: 4 },
  { label: "Mittel", size: 9 },
  { label: "Dick", size: 17 },
];

export function MobileMontagsmaler({
  game,
  priv,
  me,
  players,
  clockOffset,
  send,
}: MobileMontagsmalerProps) {
  const isDrawer = game.drawerId === me.id;
  const alreadyGuessed = game.guessedPlayerIds.includes(me.id);
  const secondsLeft = useCountdown(game.phaseEndsAt, clockOffset);
  const drawer = players.find((p) => p.id === game.drawerId);

  const [color, setColor] = useState("#0f172a");
  const [size, setSize] = useState(9);
  const [eraser, setEraser] = useState(false);
  const [guessText, setGuessText] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const localStrokesRef = useRef<DrawStroke[]>([]);
  const activeStrokeRef = useRef<DrawStroke | null>(null);

  const redrawLocal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (
      canvas.width !== Math.round(rect.width * dpr) ||
      canvas.height !== Math.round(rect.height * dpr)
    ) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const all = activeStrokeRef.current
      ? [...localStrokesRef.current, activeStrokeRef.current]
      : localStrokesRef.current;

    for (const s of all) {
      if (s.points.length === 0) continue;
      ctx.strokeStyle = s.isEraser ? "#ffffff" : s.color;
      ctx.lineWidth = Math.max(2, s.size * (rect.width / 420));
      ctx.beginPath();
      ctx.moveTo(s.points[0][0] * rect.width, s.points[0][1] * rect.height);
      if (s.points.length === 1) {
        ctx.lineTo(
          s.points[0][0] * rect.width + 0.1,
          s.points[0][1] * rect.height + 0.1
        );
      } else {
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i][0] * rect.width, s.points[i][1] * rect.height);
        }
      }
      ctx.stroke();
    }
  };

  // Reset local drawing canvas when turn changes
  useEffect(() => {
    localStrokesRef.current = game.strokes;
    activeStrokeRef.current = null;
    redrawLocal();
  }, [game.turnIndex, game.round, game.phase]);

  const getNormalizedPoint = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return [Number(x.toFixed(4)), Number(y.toFixed(4))];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);
    activeStrokeRef.current = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      color,
      size: eraser ? size * 2 : size,
      isEraser: eraser,
      points: [pt],
    };
    redrawLocal();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const current = activeStrokeRef.current;
    if (!current) return;
    const pt = getNormalizedPoint(e);
    const prev = current.points[current.points.length - 1];
    const dist = Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    if (dist < 0.004) return;
    current.points.push(pt);
    redrawLocal();

    // Stream live segments every 12 points so TV updates smoothly while finger is down!
    if (current.points.length >= 12) {
      const chunk: DrawStroke = {
        ...current,
        id: `${current.id}-${localStrokesRef.current.length}`,
        points: [...current.points],
      };
      localStrokesRef.current.push(chunk);
      send({ type: "mm_stroke", stroke: chunk });
      activeStrokeRef.current = {
        ...current,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        points: [pt],
      };
    }
  };

  const handlePointerUp = () => {
    const current = activeStrokeRef.current;
    if (!current) return;
    activeStrokeRef.current = null;
    localStrokesRef.current.push(current);
    send({ type: "mm_stroke", stroke: current });
    redrawLocal();
  };

  const handleUndo = () => {
    localStrokesRef.current.pop();
    redrawLocal();
    send({ type: "mm_undo" });
  };

  const handleClear = () => {
    localStrokesRef.current = [];
    activeStrokeRef.current = null;
    redrawLocal();
    send({ type: "mm_clear" });
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessText.trim()) return;
    vibrate(20);
    send({ type: "mm_guess", text: guessText });
    setGuessText("");
  };

  if (game.phase === "game_over") {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: "3.2rem" }}>🏆</div>
        <h2 style={{ margin: 0 }}>Runde beendet!</h2>
        <div className="pill" style={{ alignSelf: "center" }}>
          Deine Punkte: {game.scores[me.id] ?? 0}
        </div>
        {me.isHost && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => send({ type: "start_game", game: "montagsmaler" })}
            >
              🔄 Nochmal spielen
            </button>
            <button
              className="btn btn-lg"
              onClick={() => send({ type: "return_lobby" })}
            >
              🏠 Zur Lobby
            </button>
          </div>
        )}
      </div>
    );
  }

  if (game.phase === "choosing") {
    if (isDrawer) {
      const labels = ["Leicht", "Mittel", "Knifflig"];
      return (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="pill">✏️ Du bist dran!</span>
            <span className="pill">⏱ {secondsLeft}s</span>
          </div>
          <h2 style={{ margin: 0 }}>Wähle deinen Begriff:</h2>
          {(priv?.wordChoices ?? []).map((word, idx) => (
            <button
              key={word}
              className="btn btn-primary btn-lg"
              style={{ justifyContent: "space-between" }}
              onClick={() => {
                vibrate(35);
                send({ type: "mm_choose_word", word });
              }}
            >
              <span>{word}</span>
              <span style={{ fontSize: "0.82rem", opacity: 0.85 }}>
                {labels[idx] ?? ""}
              </span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: "2.8rem", marginBottom: 8 }}>{drawer?.avatar ?? "🎨"}</div>
        <h2 style={{ margin: "0 0 8px" }}>{drawer?.name ?? "Zeichner"} wählt ein Wort…</h2>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>Gleich geht’s los!</p>
      </div>
    );
  }

  if (game.phase === "round_end") {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ color: "var(--text-muted)" }}>Das gesuchte Wort war:</div>
        <div style={{ fontSize: "2rem", fontWeight: 900, color: "#fde047" }}>
          {game.revealedWord}
        </div>
        <div style={{ color: "var(--text-muted)" }}>Weiter in {secondsLeft}s…</div>
        {me.isHost && (
          <button
            className="btn btn-primary"
            onClick={() => send({ type: "mm_next_turn" })}
          >
            Sofort weiter ⏭
          </button>
        )}
      </div>
    );
  }

  // Drawing phase
  if (isDrawer) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="glass-card" style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>DEIN BEGRIFF</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 900, color: "#fde047" }}>
              {priv?.secretWord}
            </div>
          </div>
          <span className="pill" style={{ fontSize: "1.1rem" }}>⏱ {secondsLeft}s</span>
        </div>

        <div className="mobile-draw-pad">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>

        <div className="glass-card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="color-swatches">
            {INK_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch-btn ${!eraser && color === c ? "active" : ""}`}
                style={{ background: c }}
                onClick={() => {
                  setEraser(false);
                  setColor(c);
                }}
              />
            ))}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.label}
                className={`btn ${size === b.size && !eraser ? "btn-primary" : ""}`}
                style={{ flex: 1, padding: "8px 6px", fontSize: "0.86rem" }}
                onClick={() => {
                  setEraser(false);
                  setSize(b.size);
                }}
              >
                {b.label}
              </button>
            ))}
            <button
              className={`btn ${eraser ? "btn-amber" : ""}`}
              style={{ padding: "8px 12px", fontSize: "0.86rem" }}
              onClick={() => setEraser((e) => !e)}
            >
              🧽
            </button>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" style={{ flex: 1, padding: "10px" }} onClick={handleUndo}>
              ↩ Zurück
            </button>
            <button className="btn btn-danger" style={{ flex: 1, padding: "10px" }} onClick={handleClear}>
              🗑️ Leeren
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Guesser UI
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="glass-card" style={{ padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            {drawer?.name} zeichnet…
          </div>
          <div style={{ fontSize: "1.35rem", fontWeight: 900, letterSpacing: "0.14em", color: "#fde047" }}>
            {alreadyGuessed ? priv?.secretWord : game.wordHint}
          </div>
        </div>
        <span className="pill">⏱ {secondsLeft}s</span>
      </div>

      {alreadyGuessed ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", borderColor: "#10b981" }}>
          <div style={{ fontSize: "2.8rem" }}>🎉</div>
          <h3 style={{ margin: "8px 0 4px", color: "#6ee7b7" }}>Richtig erraten!</h3>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Schau auf den TV und fiebere mit den anderen mit!
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleGuessSubmit}
          className="glass-card"
          style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}
        >
          <input
            className="mobile-input"
            type="text"
            placeholder="Was wird gezeichnet?"
            value={guessText}
            onChange={(e) => setGuessText(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
          />
          <button type="submit" className="btn btn-emerald btn-lg">
            💡 Tipp absenden
          </button>
        </form>
      )}

      <div className="glass-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Letzte Tipps</div>
        {[...game.guesses].reverse().slice(0, 5).map((g) => (
          <div key={g.id} className={`mm-guess-item ${g.status}`}>
            <strong>{g.playerName}: </strong>
            {g.text}
          </div>
        ))}
      </div>
    </div>
  );
}
