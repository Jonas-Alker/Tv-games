import { useEffect, useRef } from "react";
import { MONOPOLY_BOARD } from "../../shared/data/monopoly";
import type {
  ClientMessage,
  MonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { useAnimatedBoardPositions } from "../lib/useAnimatedBoardPositions";
import { sound } from "../lib/sound";
import { Dice3D } from "../components/Dice3D";
import { BoardPawns3D } from "../components/BoardPawns3D";

interface TvMonopolyProps {
  game: MonopolyPublicState;
  players: Player[];
  send: (msg: ClientMessage) => void;
}

function getGridPos24(index: number): { gridColumn: number; gridRow: number } {
  if (index <= 6) return { gridColumn: index + 1, gridRow: 7 };
  if (index <= 12) return { gridColumn: 7, gridRow: 7 - (index - 6) };
  if (index <= 18) return { gridColumn: 7 - (index - 12), gridRow: 1 };
  return { gridColumn: 1, gridRow: index - 17 };
}

export function TvMonopoly({ game, players, send }: TvMonopolyProps) {
  const lastLogHead = useRef("");
  const { displayPositions, hoppingIds, trailIndices } =
    useAnimatedBoardPositions(game.positions, MONOPOLY_BOARD.length);

  const activeId = game.playerOrder[game.currentTurnIndex];
  const activePlayer = players.find((p) => p.id === activeId);
  const activePos = displayPositions[activeId] ?? game.positions[activeId] ?? 0;
  const activeField = MONOPOLY_BOARD[game.positions[activeId] ?? 0];
  const pendingBuyField =
    game.pendingBuyIndex !== null ? MONOPOLY_BOARD[game.pendingBuyIndex] : null;

  useEffect(() => {
    const head = game.log[0] ?? "";
    if (!head || head === lastLogHead.current) return;
    lastLogHead.current = head;
    if (game.soundCue === "dice") sound.playDice();
    else if (game.soundCue === "buy") sound.playBuy();
    else if (game.soundCue === "card") sound.playCard();
    else if (game.soundCue === "rent" || game.soundCue === "jail")
      sound.playDeath();
    else if (game.soundCue === "victory") sound.playVictory();
  }, [game.log, game.soundCue]);

  const orderedPlayers = game.playerOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const rollKey = `${game.round}-${game.currentTurnIndex}-${game.lastDice?.join(",") ?? ""}-${game.log[0] ?? ""}`;

  return (
    <div className="mp-tv-layout">
      {/* 3D Tilted Luxury Emerald & Mahogany Monopoly Board */}
      <div className="board3d-stage monopoly-tabletop">
        <div className="board3d-plane mp-board-3d">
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
              const isLanding = activePos === field.index;
              const isTrail = trailIndices.includes(field.index);

              return (
                <div
                  key={field.index}
                  className={`mp-field ${isCorner ? "corner" : ""} ${
                    isLanding ? "active-landing" : ""
                  } ${isTrail ? "hop-trail" : ""}`}
                  style={{
                    ...pos,
                    borderColor: ownerPlayer
                      ? `${ownerPlayer.color}bb`
                      : undefined,
                  }}
                >
                  {field.groupColor && (
                    <div
                      className="mp-street-header"
                      style={{
                        background: `linear-gradient(135deg, ${field.groupColor}, ${field.groupColor}cc)`,
                        boxShadow: `0 2px 10px ${field.groupColor}55`,
                      }}
                    >
                      {own && own.houses > 0 && (
                        <div className="mp-3d-buildings">
                          {own.houses === 4 ? (
                            <span className="mp-hotel-block" title="Hotel">
                              🏨
                            </span>
                          ) : (
                            Array.from({ length: own.houses }, (_, idx) => (
                              <span
                                key={idx}
                                className="mp-house-block"
                                title="Haus"
                              />
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {ownerPlayer && (
                    <div
                      className="mp-owner-badge"
                      style={{ background: ownerPlayer.color }}
                    >
                      {ownerPlayer.avatar}
                    </div>
                  )}

                  <div className="mp-field-emoji">{field.emoji}</div>
                  <div className="mp-field-name">{field.name}</div>

                  <div className="mp-field-footer">
                    {field.price ? (
                      <span className="mp-price-tag">{field.price} €</span>
                    ) : field.taxAmount ? (
                      <span className="mp-tax-tag">-{field.taxAmount} €</span>
                    ) : (
                      <span className="mp-special-tag">
                        {field.kind === "go"
                          ? "+200 €"
                          : field.kind === "free_parking"
                            ? `${game.freeParkingPot} €`
                            : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Central Classic Tabletop Felt Stage */}
            <div className="mp-center-stage">
              <div className="mp-watermark-title">MONOPOLY</div>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  justifyContent: "center",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <span
                  className="pill"
                  style={{
                    borderColor: "#10b981",
                    color: "#6ee7b7",
                    background: "rgba(16,185,129,0.16)",
                  }}
                >
                  🎩 Runde {game.round}
                </span>
                <span
                  className="pill"
                  style={{
                    borderColor: "#fde047",
                    color: "#fde047",
                    background: "rgba(253,224,71,0.14)",
                  }}
                >
                  🅿️ Frei-Parken-Jackpot: {game.freeParkingPot} €
                </span>
              </div>

              {game.phase === "game_over" ? (
                <div
                  className="cm-active-card card-flip-in"
                  style={{ borderColor: "#10b981", position: "relative", zIndex: 2 }}
                >
                  <div style={{ fontSize: "3.2rem" }}>🏆🎩</div>
                  <h2 style={{ margin: 0, fontSize: "2.1rem" }}>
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
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 14,
                    width: "100%",
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  <Dice3D
                    values={game.lastDice ?? [4, 3]}
                    rollKey={rollKey}
                    variant="classic"
                  />

                  {game.activeCard ? (
                    <div
                      key={game.activeCard.title}
                      className="cm-active-card card-flip-in"
                      style={{
                        borderColor:
                          game.activeCard.kind === "chance"
                            ? "#f59e0b"
                            : "#38bdf8",
                      }}
                    >
                      <span className="pill">
                        {game.activeCard.kind === "chance"
                          ? "❓ Ereigniskarte"
                          : "📦 Gemeinschaftskarte"}
                      </span>
                      <h3 style={{ margin: "4px 0", fontSize: "1.55rem" }}>
                        {game.activeCard.title}
                      </h3>
                      <p style={{ margin: 0, fontSize: "1.08rem", color: "#e2e8f0" }}>
                        {game.activeCard.text}
                      </p>
                    </div>
                  ) : pendingBuyField ? (
                    <div
                      key={pendingBuyField.index}
                      className="cm-active-card card-flip-in"
                      style={{
                        borderColor: pendingBuyField.groupColor ?? "#10b981",
                      }}
                    >
                      {pendingBuyField.groupColor && (
                        <div
                          style={{
                            width: "100%",
                            height: 10,
                            borderRadius: 99,
                            background: pendingBuyField.groupColor,
                          }}
                        />
                      )}
                      <div style={{ fontSize: "2.1rem" }}>
                        {pendingBuyField.emoji}
                      </div>
                      <h3 style={{ margin: 0, fontSize: "1.65rem" }}>
                        {pendingBuyField.name}
                      </h3>
                      <div
                        style={{
                          fontSize: "1.12rem",
                          color: "#6ee7b7",
                          fontWeight: 800,
                        }}
                      >
                        Kaufpreis: {pendingBuyField.price} € · Grundmiete:{" "}
                        {pendingBuyField.rents?.[0] ?? 20} €
                      </div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                        📱 {activePlayer?.name} entscheidet am Handy: Kaufen oder weiter?
                      </div>
                    </div>
                  ) : (
                    <div className="stage-turn-callout">
                      <span
                        className="turn-avatar-badge"
                        style={{ background: activePlayer?.color }}
                      >
                        {activePlayer?.avatar}
                      </span>
                      <span>
                        {game.phase === "rolling" ? (
                          <>
                            <strong>{activePlayer?.name}</strong> ist dran – würfle am Handy!
                          </>
                        ) : (
                          <>
                            <strong>{activePlayer?.name}</strong> steht auf{" "}
                            <strong>
                              {activeField.emoji} {activeField.name}
                            </strong>
                          </>
                        )}
                      </span>
                    </div>
                  )}

                  {game.extraRollEarned && (
                    <span
                      className="pill"
                      style={{ borderColor: "#fde047", color: "#fde047" }}
                    >
                      🎲 Pasch! Danach direkt nochmal würfeln!
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* FLOATING 3D UPRIGHT PAWNS LAYER */}
            <BoardPawns3D
              gridSize={7}
              getGridPosition={getGridPos24}
              playerIds={game.playerOrder}
              players={players}
              positions={displayPositions}
              activePlayerId={activeId}
              hoppingIds={hoppingIds}
              bankruptIds={game.bankruptIds}
            />
          </div>
        </div>
      </div>

      {/* Right Sidebar: Rich Player Cards with Exact Current Street + Log */}
      <aside className="cm-sidebar">
        <div
          className="glass-card"
          style={{
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontWeight: 800, color: "#6ee7b7", fontSize: "0.95rem" }}>
            Spieler &amp; Position
          </div>
          {orderedPlayers.map((pl) => {
            const isTurn = pl.id === activeId && game.phase !== "game_over";
            const isBankrupt = game.bankruptIds.includes(pl.id);
            const propsCount = Object.values(game.ownership).filter(
              (o) => o.ownerId === pl.id
            ).length;
            const standingField =
              MONOPOLY_BOARD[displayPositions[pl.id] ?? game.positions[pl.id] ?? 0];

            return (
              <div
                key={pl.id}
                className={`mp-sidebar-player ${isTurn ? "is-turn" : ""}`}
                style={{
                  borderColor: isTurn ? pl.color : "rgba(255,255,255,0.1)",
                  boxShadow: isTurn ? `0 0 22px ${pl.color}44` : undefined,
                  opacity: isBankrupt ? 0.42 : 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <div
                      className="sidebar-pawn-badge"
                      style={{
                        background: pl.color,
                        width: 38,
                        height: 38,
                        fontSize: "1.25rem",
                      }}
                    >
                      {pl.avatar}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>
                        {pl.name} {game.inJail[pl.id] ? "⛓️" : ""}{" "}
                        {isBankrupt ? "💥" : ""}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#cbd5e1" }}>
                        🏠 {propsCount} Straßen {isTurn ? "· AM ZUG" : ""}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: "1.22rem",
                      fontWeight: 900,
                      color: "#6ee7b7",
                    }}
                  >
                    {game.money[pl.id] ?? 0} €
                  </div>
                </div>

                {!isBankrupt && (
                  <div className="player-location-pill">
                    <span>📍</span>
                    <strong>
                      {standingField.emoji} {standingField.name}
                    </strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="glass-card cm-log-box">
          <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "#6ee7b7" }}>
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
