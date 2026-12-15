import { useState } from "react";
import { getGroupFieldIndices, MONOPOLY_BOARD } from "../../shared/data/monopoly";
import type {
  ClientMessage,
  MonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { vibrate } from "../lib/sound";

interface MobileMonopolyProps {
  game: MonopolyPublicState;
  me: Player;
  players: Player[];
  send: (msg: ClientMessage) => void;
}

export function MobileMonopoly({
  game,
  me,
  players,
  send,
}: MobileMonopolyProps) {
  const [showProps, setShowProps] = useState(false);

  const isParticipant = game.playerOrder.includes(me.id);
  const isBankrupt = game.bankruptIds.includes(me.id);
  const activeId = game.playerOrder[game.currentTurnIndex];
  const isMyTurn = activeId === me.id;
  const activePlayer = players.find((p) => p.id === activeId);
  const myMoney = game.money[me.id] ?? 0;
  const inJail = Boolean(game.inJail[me.id]);
  const myField = MONOPOLY_BOARD[game.positions[me.id] ?? 0];
  const pendingBuyField =
    game.pendingBuyIndex !== null ? MONOPOLY_BOARD[game.pendingBuyIndex] : null;

  const myProperties = MONOPOLY_BOARD.filter(
    (f) => game.ownership[f.index]?.ownerId === me.id
  );

  const canBuildOn = (fieldIndex: number): boolean => {
    const f = MONOPOLY_BOARD[fieldIndex];
    const own = game.ownership[fieldIndex];
    if (!f || f.kind !== "property" || !f.group || !f.houseCost || !own) {
      return false;
    }
    if (own.ownerId !== me.id || own.houses >= 4) return false;
    if (myMoney < f.houseCost) return false;
    const indices = getGroupFieldIndices(f.group);
    return indices.every((idx) => game.ownership[idx]?.ownerId === me.id);
  };

  const buildableProps = myProperties.filter((f) => canBuildOn(f.index));

  if (!isParticipant) {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: "2.8rem" }}>🎩</div>
        <h3>Monopoly läuft bereits</h3>
        <p style={{ color: "var(--text-muted)" }}>
          Schau auf dem TV zu – bei der nächsten Runde bist du dabei!
        </p>
      </div>
    );
  }

  if (game.phase === "game_over") {
    const winner = players.find((p) => p.id === game.winnerId);
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.4rem" }}>🏆🎩</div>
        <h2 style={{ margin: 0 }}>
          {winner?.id === me.id ? "Du hast gewonnen!" : `${winner?.name} gewinnt!`}
        </h2>
        <div className="pill" style={{ alignSelf: "center" }}>
          Dein Kontostand: {myMoney} € · {myProperties.length} Straßen
        </div>
        {me.isHost && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="btn btn-emerald btn-lg"
              onClick={() => send({ type: "start_game", game: "monopoly" })}
            >
              🔄 Neue Partie Monopoly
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

  if (isBankrupt) {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: "3rem" }}>💥</div>
        <h3>Du bist bankrott!</h3>
        <p style={{ color: "var(--text-muted)" }}>
          Fiebere am TV mit, wer das Spiel für sich entscheidet!
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Balance & Properties Bar */}
      <div
        className="glass-card"
        style={{
          padding: "14px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderColor: "rgba(16, 185, 129, 0.4)",
        }}
      >
        <div>
          <div style={{ fontSize: "0.78rem", color: "#6ee7b7", fontWeight: 700 }}>
            🎩 MONOPOLY · RUNDE {game.round}
          </div>
          <div style={{ fontSize: "1.65rem", fontWeight: 900, color: "#a7f3d0" }}>
            {myMoney} €
          </div>
          <div style={{ fontSize: "0.8rem", color: "#e2e8f0", marginTop: 2 }}>
            📍 {myField.emoji} {myField.name}
          </div>
        </div>
        <button
          className={`btn ${showProps ? "btn-emerald" : ""}`}
          style={{ padding: "10px 14px", fontSize: "0.88rem" }}
          onClick={() => setShowProps((v) => !v)}
        >
          🏠 Straßen ({myProperties.length})
        </button>
      </div>

      {/* Properties & Building Drawer */}
      {showProps && (
        <div className="glass-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontWeight: 800, color: "#6ee7b7" }}>
            🏠 Deine Straßen &amp; Häuser bauen
          </div>
          {myProperties.length === 0 ? (
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              Du besitzt noch keine Straßen.
            </div>
          ) : (
            myProperties.map((f) => {
              const own = game.ownership[f.index];
              const canBuild =
                isMyTurn &&
                (game.phase === "rolling" || game.phase === "turn_end") &&
                canBuildOn(f.index);
              return (
                <div
                  key={f.index}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.06)",
                    borderLeft: `5px solid ${f.groupColor ?? "#64748b"}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800 }}>
                      {f.emoji} {f.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                      {own.houses === 4
                        ? "🏨 Hotel"
                        : own.houses > 0
                          ? `🏠 ${own.houses} Häuser`
                          : "Unbebaut"}
                    </div>
                  </div>
                  {canBuild && f.houseCost && (
                    <button
                      className="btn btn-amber"
                      style={{ padding: "8px 12px", fontSize: "0.82rem" }}
                      onClick={() => {
                        vibrate(30);
                        send({ type: "mp_build_house", fieldIndex: f.index });
                      }}
                    >
                      🏗️ +{f.houseCost} €
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* PHASE: ROLLING */}
      {game.phase === "rolling" && (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
          {isMyTurn ? (
            <>
              <div style={{ fontSize: "3rem" }}>{inJail ? "⛓️" : "🎲"}</div>
              <h2 style={{ margin: 0 }}>
                {inJail ? "Du sitzt im Gefängnis!" : `Du bist dran, ${me.name}!`}
              </h2>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
                Aktuelles Feld: {myField.emoji} {myField.name}
              </p>

              {inJail && myMoney >= 50 && (
                <button
                  className="btn btn-amber btn-lg"
                  onClick={() => {
                    vibrate(30);
                    send({ type: "mp_pay_bail" });
                  }}
                >
                  🔓 Für 50 € freikaufen
                </button>
              )}

              <button
                className="btn btn-emerald btn-lg"
                onClick={() => {
                  vibrate([35, 30, 45]);
                  send({ type: "mp_roll" });
                }}
              >
                {inJail ? "🎲 Auf Pasch würfeln" : "🎲 Würfeln!"}
              </button>
            </>
          ) : (
            <>
              <div style={{ fontSize: "2.8rem" }}>{activePlayer?.avatar ?? "🎩"}</div>
              <h3 style={{ margin: 0 }}>{activePlayer?.name} würfelt gleich…</h3>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                Schau auf das Spielfeld am TV!
              </p>
            </>
          )}
        </div>
      )}

      {/* PHASE: BUY OR PASS */}
      {game.phase === "buy_or_pass" && pendingBuyField && (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {isMyTurn ? (
            <>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "3rem" }}>{pendingBuyField.emoji}</div>
                <h2 style={{ margin: "4px 0" }}>{pendingBuyField.name}</h2>
                <div style={{ color: "#6ee7b7", fontWeight: 800 }}>
                  Kaufpreis: {pendingBuyField.price} € · Grundmiete:{" "}
                  {pendingBuyField.rents?.[0] ?? 20} €
                </div>
              </div>
              <button
                className="btn btn-emerald btn-lg"
                disabled={myMoney < (pendingBuyField.price ?? 0)}
                onClick={() => {
                  vibrate(40);
                  send({ type: "mp_buy" });
                }}
              >
                🏠 Kaufen (-{pendingBuyField.price} €)
              </button>
              <button
                className="btn btn-lg"
                onClick={() => send({ type: "mp_pass_buy" })}
              >
                Nicht kaufen →
              </button>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: 12 }}>
              <h3>
                {activePlayer?.name} überlegt, {pendingBuyField.name} zu kaufen…
              </h3>
            </div>
          )}
        </div>
      )}

      {/* PHASE: TURN END */}
      {game.phase === "turn_end" && (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {game.activeCard && (
            <div style={{ padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.06)", textAlign: "center" }}>
              <div style={{ fontWeight: 800 }}>{game.activeCard.title}</div>
              <div style={{ fontSize: "0.9rem", color: "#cbd5e1", marginTop: 4 }}>
                {game.activeCard.text}
              </div>
            </div>
          )}

          {isMyTurn ? (
            <>
              {buildableProps.length > 0 && !showProps && (
                <button
                  className="btn btn-amber btn-lg"
                  onClick={() => setShowProps(true)}
                >
                  🏗️ Du kannst Häuser bauen! ({buildableProps.length})
                </button>
              )}

              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  vibrate(25);
                  send({ type: "mp_end_turn" });
                }}
              >
                {game.extraRollEarned
                  ? "🎲 Nochmal würfeln (Pasch!)"
                  : "✅ Zug beenden →"}
              </button>
            </>
          ) : (
            <div style={{ textAlign: "center" }}>
              <h3>{activePlayer?.name} beendet gleich den Zug…</h3>
            </div>
          )}
        </div>
      )}

      {/* Host Controls */}
      {me.isHost && (
        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <button
            className="btn"
            style={{ flex: 1, fontSize: "0.86rem", padding: "10px" }}
            onClick={() => send({ type: "mp_finish_game" })}
          >
            🏆 Jetzt auswerten
          </button>
          <button
            className="btn"
            style={{ flex: 1, fontSize: "0.86rem", padding: "10px" }}
            onClick={() => send({ type: "return_lobby" })}
          >
            🏠 Lobby
          </button>
        </div>
      )}
    </div>
  );
}
