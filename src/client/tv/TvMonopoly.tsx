import { useEffect, useRef } from "react";
import { MONOPOLY_BOARD } from "../../shared/data/monopoly";
import type {
  ClientMessage,
  MonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { sound } from "../lib/sound";

interface TvMonopolyProps {
  game: MonopolyPublicState;
  players: Player[];
  send: (msg: ClientMessage) => void;
}

/** Map 24 perimeter indices onto a 7x7 CSS grid (1-indexed col/row) */
function getGridPos24(index: number): { gridColumn: number; gridRow: number } {
  if (index <= 6) {
    // Bottom row: 0 (left) -> 6 (right)
    return { gridColumn: index + 1, gridRow: 7 };
  }
  if (index <= 12) {
    // Right col: 7..12 going up
    return { gridColumn: 7, gridRow: 7 - (index - 6) };
  }
  if (index <= 18) {
    // Top row: 13..18 going right -> left
    return { gridColumn: 7 - (index - 12), gridRow: 1 };
  }
  // Left col: 19..23 going top -> bottom
  return { gridColumn: 1, gridRow: index - 17 };
}

export function TvMonopoly({ game, players, send }: TvMonopolyProps) {
  const lastLogHead = useRef("");
  const activeId = game.playerOrder[game.currentTurnIndex];
  const activePlayer = players.find((p) => p.id === activeId);
  const activePos = game.positions[activeId] ?? 0;
  const pendingBuyField =
    game.pendingBuyIndex !== null ? MONOPOLY_BOARD[game.pendingBuyIndex] : null;

  useEffect(() => {
    const head = game.log[0] ?? "";
    if (!head || head === lastLogHead.current) return;
    lastLogHead.current = head;
    if (game.soundCue === "dice") sound.playDice();
    else if (game.soundCue === "buy") sound.playBuy();
    else if (game.soundCue === "card") sound.playCard();
    else if (game.soundCue === "rent" || game.soundCue === "jail") sound.playDeath();
    else if (game.soundCue === "victory") sound.playVictory();
  }, [game.log, game.soundCue]);

  const orderedPlayers = game.playerOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  return (
    <div className="mp-tv-layout">
      {/* 24-Field Classic 7x7 Board */}
      <div className="mp-board-wrapper">
        {MONOPOLY_BOARD.map((field) => {
          const pos = getGridPos24(field.index);
          const own = game.ownership[field.index];
          const ownerPlayer = own
            ? players.find((p) => p.id === own.ownerId)
            : undefined;
          const isCorner =
            field.index === 0 ||
            field.index === 6 ||
            field.index === 12 ||
            field.index === 18;
          const isLanding = activePos === field.index && game.phase !== "rolling";

          const tokensHere = game.playerOrder.filter(
            (id) =>
              !game.bankruptIds.includes(id) && (game.positions[id] ?? 0) === field.index
          );

          return (
            <div
              key={field.index}
              className={`mp-field ${isCorner ? "corner" : ""} ${
                isLanding ? "active-landing" : ""
              }`}
              style={pos}
            >
              {field.groupColor && (
                <div
                  className="cm-field-bar"
                  style={{ background: field.groupColor }}
                />
              )}

              {ownerPlayer && own && (
                <div
                  className="mp-houses-row"
                  style={{ background: ownerPlayer.color }}
                >
                  {ownerPlayer.avatar}{" "}
                  {own.houses === 4
                    ? "🏨"
                    : own.houses > 0
                      ? "🏠".repeat(own.houses)
                      : ""}
                </div>
              )}

              <div style={{ fontSize: "1.2rem", lineHeight: 1 }}>{field.emoji}</div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, lineHeight: 1.12 }}>
                {field.name}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                }}
              >
                {field.price ? (
                  <span style={{ fontSize: "0.68rem", color: "#6ee7b7", fontWeight: 700 }}>
                    {field.price} €
                  </span>
                ) : field.taxAmount ? (
                  <span style={{ fontSize: "0.68rem", color: "#fca5a5", fontWeight: 700 }}>
                    -{field.taxAmount} €
                  </span>
                ) : (
                  <span style={{ fontSize: "0.68rem", color: "#93c5fd", fontWeight: 700 }}>
                    {field.kind === "go"
                      ? "+200 €"
                      : field.kind === "free_parking"
                        ? `${game.freeParkingPot} €`
                        : ""}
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
                          style={{
                            width: 24,
                            height: 24,
                            fontSize: "0.82rem",
                            background: pl?.color ?? "#10b981",
                          }}
                        >
                          {pl?.avatar ?? "🎩"}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Central Board Stage */}
        <div className="mp-center-stage">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <span className="pill" style={{ borderColor: "#10b981", color: "#6ee7b7" }}>
              🎩 MONOPOLY · Runde {game.round}
            </span>
            <span className="pill" style={{ borderColor: "#fde047", color: "#fde047" }}>
              🅿️ Frei-Parken-Topf: {game.freeParkingPot} €
            </span>
          </div>

          {game.phase === "game_over" ? (
            <div className="cm-active-card" style={{ borderColor: "#10b981" }}>
              <div style={{ fontSize: "3.2rem" }}>🏆🎩</div>
              <h2 style={{ margin: 0, fontSize: "2.2rem" }}>
                {players.find((p) => p.id === game.winnerId)?.name ?? "Sieger"} gewinnt!
              </h2>
              <p style={{ margin: 0, color: "#a7f3d0" }}>
                Herzlichen Glückwunsch zum Immobilien-Imperium!
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button
                  className="btn btn-emerald"
                  onClick={() => send({ type: "start_game", game: "monopoly" })}
                >
                  🔄 Neue Partie
                </button>
                <button
                  className="btn"
                  onClick={() => send({ type: "return_lobby" })}
                >
                  🏠 Zur Lobby
                </button>
              </div>
            </div>
          ) : (
            <>
              {game.lastDice && (
                <div className="cm-dice-pair">
                  <div className="cm-die" style={{ color: "#065f46", background: "linear-gradient(145deg, #ecfdf5, #a7f3d0)" }}>
                    {game.lastDice[0]}
                  </div>
                  <div className="cm-die" style={{ color: "#065f46", background: "linear-gradient(145deg, #ecfdf5, #a7f3d0)" }}>
                    {game.lastDice[1]}
                  </div>
                </div>
              )}

              {game.activeCard ? (
                <div
                  className="cm-active-card"
                  style={{
                    borderColor:
                      game.activeCard.kind === "chance" ? "#f59e0b" : "#38bdf8",
                  }}
                >
                  <span className="pill">
                    {game.activeCard.kind === "chance"
                      ? "❓ Ereigniskarte"
                      : "📦 Gemeinschaftskarte"}
                  </span>
                  <h3 style={{ margin: "4px 0", fontSize: "1.6rem" }}>
                    {game.activeCard.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "1.12rem", color: "#e2e8f0" }}>
                    {game.activeCard.text}
                  </p>
                </div>
              ) : pendingBuyField ? (
                <div className="cm-active-card" style={{ borderColor: pendingBuyField.groupColor ?? "#10b981" }}>
                  <div style={{ fontSize: "2.2rem" }}>{pendingBuyField.emoji}</div>
                  <h3 style={{ margin: 0, fontSize: "1.7rem" }}>
                    {pendingBuyField.name}
                  </h3>
                  <div style={{ fontSize: "1.15rem", color: "#6ee7b7", fontWeight: 800 }}>
                    Kaufpreis: {pendingBuyField.price} € · Grundmiete:{" "}
                    {pendingBuyField.rents?.[0] ?? 20} €
                  </div>
                  <div style={{ color: "var(--text-muted)" }}>
                    📱 {activePlayer?.name} entscheidet am Handy: Kaufen oder weiter?
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: "1.35rem", fontWeight: 800 }}>
                  {game.phase === "rolling" && (
                    <>
                      {activePlayer?.avatar} {activePlayer?.name} ist dran – würfle am Handy! 🎲
                    </>
                  )}
                  {game.phase === "turn_end" && (
                    <>
                      {activePlayer?.avatar} {activePlayer?.name} kann bauen oder den Zug beenden!
                    </>
                  )}
                </div>
              )}

              {game.extraRollEarned && (
                <span className="pill" style={{ borderColor: "#fde047", color: "#fde047" }}>
                  🎲 Pasch gewürfelt – danach direkt nochmal dran!
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar: Player Balances + Log */}
      <aside className="cm-sidebar">
        <div className="glass-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontWeight: 800, color: "#6ee7b7", fontSize: "0.95rem" }}>
            Spieler &amp; Kontostand
          </div>
          {orderedPlayers.map((pl) => {
            const isTurn = pl.id === activeId && game.phase !== "game_over";
            const isBankrupt = game.bankruptIds.includes(pl.id);
            const propsCount = Object.values(game.ownership).filter(
              (o) => o.ownerId === pl.id
            ).length;
            return (
              <div
                key={pl.id}
                style={{
                  padding: "10px 12px",
                  borderRadius: 14,
                  background: isTurn
                    ? "rgba(16, 185, 129, 0.2)"
                    : "rgba(255, 255, 255, 0.05)",
                  border: isTurn
                    ? "2px solid #10b981"
                    : "1px solid rgba(255,255,255,0.08)",
                  opacity: isBankrupt ? 0.4 : 1,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: "1.45rem" }}>{pl.avatar}</span>
                  <div>
                    <div style={{ fontWeight: 800 }}>
                      {pl.name} {game.inJail[pl.id] ? "⛓️" : ""}{" "}
                      {isBankrupt ? "💥" : ""}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      🏠 {propsCount} Straßen
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#6ee7b7" }}>
                  {game.money[pl.id] ?? 0} €
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-card cm-log-box">
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#6ee7b7" }}>
            Spielverlauf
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
