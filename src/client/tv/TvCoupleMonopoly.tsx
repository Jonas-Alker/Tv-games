import { useEffect, useRef } from "react";
import { COUPLE_BOARD, COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { sound } from "../lib/sound";

interface TvCoupleMonopolyProps {
  game: CoupleMonopolyPublicState;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

/** Map 20 perimeter indices onto a 6x6 CSS grid (1-indexed row/col) */
function getGridPosition(index: number): { gridColumn: number; gridRow: number } {
  if (index <= 5) {
    // Bottom row: 0 (left) -> 5 (right)
    return { gridColumn: index + 1, gridRow: 6 };
  }
  if (index <= 10) {
    // Right col: 6..10 going up
    return { gridColumn: 6, gridRow: 6 - (index - 5) };
  }
  if (index <= 15) {
    // Top row: 11..15 going right -> left
    return { gridColumn: 6 - (index - 10), gridRow: 1 };
  }
  // Left col: 16..19 going top -> bottom
  return { gridColumn: 1, gridRow: index - 14 };
}

export function TvCoupleMonopoly({
  game,
  players,
  clockOffset,
  send,
}: TvCoupleMonopolyProps) {
  const modeMeta = COUPLE_MODES[game.mode];
  const cardTimerLeft = useCountdown(game.activeCard?.timerEndsAt, clockOffset);
  const lastLogHead = useRef("");

  const p0 = players.find((p) => p.id === game.playerIds[0]);
  const p1 = players.find((p) => p.id === game.playerIds[1]);
  const activePlayerId = game.playerIds[game.currentTurnIndex];
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const activePos = game.positions[activePlayerId] ?? 0;
  const landedField = COUPLE_BOARD[activePos];

  // Play soft sound cues on state log updates
  useEffect(() => {
    const head = game.log[0] ?? "";
    if (!head || head === lastLogHead.current) return;
    lastLogHead.current = head;
    if (game.soundCue === "dice") sound.playDice();
    else if (game.soundCue === "buy") sound.playBuy();
    else if (game.soundCue === "card") sound.playCard();
    else if (game.soundCue === "heart") sound.playHeart();
    else if (game.soundCue === "victory") sound.playVictory();
  }, [game.log, game.soundCue]);

  const bondPct = Math.min(100, Math.round((game.bondPoints / 120) * 100));

  return (
    <div className="cm-tv-layout">
      {/* 20-Field Perimeter Board */}
      <div className="cm-board-wrapper">
        {COUPLE_BOARD.map((field) => {
          const gridPos = getGridPosition(field.index);
          const own = game.ownership[field.index];
          const ownerPlayer = own
            ? players.find((p) => p.id === own.ownerId)
            : undefined;
          const isCorner =
            field.index === 0 ||
            field.index === 5 ||
            field.index === 10 ||
            field.index === 15;
          const isLanding = activePos === field.index && game.phase !== "rolling";

          const tokensHere = game.playerIds.filter(
            (id) => (game.positions[id] ?? 0) === field.index
          );

          return (
            <div
              key={field.index}
              className={`cm-field ${isCorner ? "corner" : ""} ${
                isLanding ? "active-landing" : ""
              }`}
              style={gridPos}
            >
              {field.groupColor && (
                <div
                  className="cm-field-bar"
                  style={{ background: field.groupColor }}
                />
              )}

              {ownerPlayer && own && (
                <div
                  className="cm-owner-dot"
                  style={{ background: ownerPlayer.color }}
                >
                  {ownerPlayer.avatar} {own.level === 2 ? "★★" : "★"}
                </div>
              )}

              <div className="cm-field-emoji">{field.emoji}</div>
              <div className="cm-field-name">{field.name}</div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                {field.price ? (
                  <span className="cm-field-price">{field.price} ♥</span>
                ) : (
                  <span className="cm-field-price" style={{ color: "#f9a8d4" }}>
                    {field.kind === "start" ? "+50 ♥" : "Event"}
                  </span>
                )}

                {tokensHere.length > 0 && (
                  <div className="cm-tokens">
                    {tokensHere.map((pid) => {
                      const pl = players.find((p) => p.id === pid);
                      return (
                        <div
                          key={pid}
                          className="cm-token"
                          style={{ background: pl?.color ?? "#ec4899" }}
                        >
                          {pl?.avatar ?? "♥"}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Central Romantic Stage */}
        <div className="cm-center-stage">
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
            <span
              className="pill"
              style={{
                background: `${modeMeta.accent}28`,
                borderColor: modeMeta.accent,
                color: "#ffe4e6",
              }}
            >
              {modeMeta.emoji} {modeMeta.name}
            </span>
            <span className="pill">
              Runde {game.round}
              {game.maxRounds > 0 ? ` / ${game.maxRounds}` : ""}
            </span>
          </div>

          {game.phase === "game_over" ? (
            <div className="cm-active-card">
              <div style={{ fontSize: "3.2rem" }}>🥂✨</div>
              <h2 className="serif" style={{ margin: 0, fontSize: "2.2rem" }}>
                Wundervoller Abend!
              </h2>
              <p className="cm-card-prompt">
                <strong>
                  {players.find((p) => p.id === game.winnerId)?.name ?? "Ihr beide"}
                </strong>{" "}
                hat die meisten Funken gesammelt – und gemeinsam habt ihr{" "}
                <strong>{game.bondPoints} Nähe-Punkte</strong> erreicht!
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button
                  className="btn btn-rose"
                  onClick={() => send({ type: "start_game", game: "couple-monopoly" })}
                >
                  Nochmal spielen
                </button>
                <button className="btn" onClick={() => send({ type: "return_lobby" })}>
                  Zur Lobby
                </button>
              </div>
            </div>
          ) : game.activeCard ? (
            <div className="cm-active-card">
              <span className="pill" style={{ borderColor: "#f472b6", color: "#fbcfe8" }}>
                {game.activeCard.subtitle}
              </span>
              <h2 className="serif" style={{ margin: 0, fontSize: "1.85rem" }}>
                {game.activeCard.title}
              </h2>
              <p className="cm-card-prompt">{game.activeCard.prompt}</p>

              {game.phase === "rent_or_dare" && (
                <div className="pill" style={{ background: "rgba(245,158,11,0.22)", borderColor: "#f59e0b" }}>
                  📱 {activePlayer?.name} wählt am Handy: {game.activeCard.rentAmount} ♥ zahlen ODER Aufgabe annehmen!
                </div>
              )}

              {game.phase === "card_active" && game.activeCard.timerSec && (
                <div
                  className="pill"
                  style={{
                    fontSize: "1.45rem",
                    padding: "10px 22px",
                    background: "rgba(236, 72, 153, 0.28)",
                    borderColor: "#ec4899",
                  }}
                >
                  ⏱{" "}
                  {game.activeCard.timerEndsAt
                    ? cardTimerLeft > 0
                      ? `${cardTimerLeft}s`
                      : "Zeit um! ♥"
                    : `${game.activeCard.timerSec}s Timer bereit (am Handy starten)`}
                </div>
              )}

              {game.phase === "card_active" && (
                <div style={{ fontSize: "0.95rem", color: "#f9a8d4" }}>
                  Nach der Aufgabe am Handy auf „Erfüllt ♥“ tippen!
                </div>
              )}
            </div>
          ) : (
            <>
              <h2 className="serif" style={{ margin: 0, fontSize: "2.15rem" }}>
                Herz &amp; Funke
              </h2>

              {game.lastDice && (
                <div className="cm-dice-pair">
                  <div className="cm-die">{game.lastDice[0]}</div>
                  <div className="cm-die">{game.lastDice[1]}</div>
                </div>
              )}

              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "#ffe4e6" }}>
                {game.phase === "rolling" && (
                  <>
                    {activePlayer?.avatar} {activePlayer?.name} ist dran – würfle am Handy! 🎲
                  </>
                )}
                {game.phase === "buy_or_pass" && (
                  <>
                    {activePlayer?.avatar} {activePlayer?.name} landet auf{" "}
                    {landedField.emoji} {landedField.name} – Beanspruchen oder weiter?
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar: Couple Profiles, Bond Meter, Vouchers & Log */}
      <aside className="cm-sidebar">
        {[p0, p1].map((pl, idx) => {
          if (!pl) return null;
          const isTurn = game.currentTurnIndex === idx && game.phase !== "game_over";
          const ownedCount = Object.values(game.ownership).filter(
            (o) => o.ownerId === pl.id
          ).length;
          const voucherCount = game.vouchers.filter(
            (v) => v.ownerId === pl.id && !v.redeemed
          ).length;

          return (
            <div
              key={pl.id}
              className={`glass-card cm-player-panel ${isTurn ? "current-turn" : ""}`}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: "1.9rem" }}>{pl.avatar}</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "1.2rem" }}>{pl.name}</div>
                    <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                      {isTurn ? "✨ Am Zug" : "Wartet"}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "1.55rem", fontWeight: 900, color: "#fda4af" }}>
                  {game.sparks[pl.id] ?? 0} ♥
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, fontSize: "0.86rem", color: "#cbd5e1" }}>
                <span>🏠 {ownedCount} Orte</span>
                <span>🌠 {voucherCount} Gutscheine</span>
              </div>
            </div>
          );
        })}

        {/* Shared Bond Meter */}
        <div className="glass-card" style={{ padding: "16px 18px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
              fontWeight: 700,
            }}
          >
            <span>💞 Gemeinsame Nähe</span>
            <span style={{ color: "#f9a8d4" }}>{game.bondPoints} Pkt.</span>
          </div>
          <div className="cm-bond-bar-track">
            <div className="cm-bond-bar-fill" style={{ width: `${bondPct}%` }} />
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-card cm-log-box">
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f9a8d4" }}>
            Abend-Verlauf
          </div>
          {game.log.map((entry, idx) => (
            <div key={idx} className="cm-log-item">
              {entry}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
