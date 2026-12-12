import { useState } from "react";
import { COUPLE_BOARD, COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { vibrate } from "../lib/sound";

interface MobileCoupleMonopolyProps {
  game: CoupleMonopolyPublicState;
  me: Player;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

export function MobileCoupleMonopoly({
  game,
  me,
  players,
  clockOffset,
  send,
}: MobileCoupleMonopolyProps) {
  const [showVouchers, setShowVouchers] = useState(false);

  const isParticipant = game.playerIds.includes(me.id);
  const activePlayerId = game.playerIds[game.currentTurnIndex];
  const isMyTurn = activePlayerId === me.id;
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const mySparks = game.sparks[me.id] ?? 0;
  const myPos = game.positions[me.id] ?? 0;
  const myField = COUPLE_BOARD[myPos];
  const myFieldOwn = game.ownership[myPos];
  const modeMeta = COUPLE_MODES[game.mode];
  const cardTimerLeft = useCountdown(game.activeCard?.timerEndsAt, clockOffset);

  const myVouchers = game.vouchers.filter((v) => v.ownerId === me.id);
  const openVouchers = myVouchers.filter((v) => !v.redeemed);

  if (!isParticipant) {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: "2.8rem" }}>🥂</div>
        <h3>Herz &amp; Funke läuft für 2 Spieler</h3>
        <p style={{ color: "var(--text-muted)" }}>
          Aktuell spielen die ersten beiden verbundenen Handys.
        </p>
      </div>
    );
  }

  if (game.phase === "game_over") {
    const winner = players.find((p) => p.id === game.winnerId);
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.4rem" }}>🥂✨</div>
        <h2 className="serif" style={{ margin: 0 }}>
          {winner?.id === me.id ? "Du hast den Abend gewonnen!" : `${winner?.name} liegt vorn!`}
        </h2>
        <p style={{ margin: 0, color: "#fbcfe8" }}>
          Gemeinsame Nähe: <strong>{game.bondPoints} Punkte</strong> 💞
        </p>
        {me.isHost && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="btn btn-rose btn-lg"
              onClick={() => send({ type: "start_game", game: "couple-monopoly" })}
            >
              🔄 Neue Runde starten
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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Personal Sparks & Vouchers Bar */}
      <div
        className="glass-card"
        style={{
          padding: "14px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderColor: "rgba(236, 72, 153, 0.35)",
        }}
      >
        <div>
          <div style={{ fontSize: "0.78rem", color: "#f9a8d4", fontWeight: 700 }}>
            {modeMeta.emoji} {modeMeta.name.toUpperCase()}
          </div>
          <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#fda4af" }}>
            {mySparks} ♥ <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", fontWeight: 600 }}>Funken</span>
          </div>
        </div>

        <button
          className="btn"
          style={{ padding: "10px 14px", fontSize: "0.9rem" }}
          onClick={() => setShowVouchers((v) => !v)}
        >
          🌠 Gutscheine ({openVouchers.length})
        </button>
      </div>

      {/* Vouchers Drawer */}
      {showVouchers && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontWeight: 800, color: "#fbcfe8" }}>🌠 Deine Wunsch-Gutscheine</div>
          {myVouchers.length === 0 ? (
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              Lande auf dem Wunschbrunnen, um persönliche Gutscheine zu sammeln!
            </div>
          ) : (
            myVouchers.map((v) => (
              <div
                key={v.id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  opacity: v.redeemed ? 0.5 : 1,
                }}
              >
                <div style={{ fontWeight: 800 }}>{v.title}</div>
                <div style={{ fontSize: "0.86rem", color: "#cbd5e1" }}>{v.description}</div>
                {!v.redeemed ? (
                  <button
                    className="btn btn-rose"
                    style={{ padding: "8px 14px", fontSize: "0.88rem" }}
                    onClick={() => {
                      vibrate([30, 30, 50]);
                      send({ type: "cm_redeem_voucher", voucherId: v.id });
                    }}
                  >
                    ✨ Jetzt auf dem TV einlösen
                  </button>
                ) : (
                  <span style={{ fontSize: "0.82rem", color: "#6ee7b7" }}>✅ Eingelöst</span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* PHASE: ROLLING */}
      {game.phase === "rolling" && (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 16 }}>
          {isMyTurn ? (
            <>
              <div style={{ fontSize: "3rem" }}>🎲</div>
              <h2 className="serif" style={{ margin: 0 }}>
                Du bist dran, {me.name}!
              </h2>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
                Aktuelles Feld: {myField.emoji} {myField.name}
              </p>
              <button
                className="btn btn-rose btn-lg"
                onClick={() => {
                  vibrate([35, 30, 45]);
                  send({ type: "cm_roll" });
                }}
              >
                🎲 Würfeln!
              </button>
            </>
          ) : (
            <>
              <div style={{ fontSize: "2.8rem" }}>{activePlayer?.avatar ?? "♥"}</div>
              <h3 style={{ margin: 0 }}>{activePlayer?.name} würfelt gleich…</h3>
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                Schau auf den TV!
              </p>
            </>
          )}
        </div>
      )}

      {/* PHASE: BUY OR UPGRADE FIELD */}
      {game.phase === "buy_or_pass" && (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {isMyTurn ? (
            <>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "3rem" }}>{myField.emoji}</div>
                <h2 className="serif" style={{ margin: "4px 0" }}>{myField.name}</h2>
                <div style={{ color: "#fda4af", fontWeight: 700 }}>
                  {!myFieldOwn
                    ? `Freies Date-Feld · Preis: ${myField.price} ♥`
                    : `Dein Feld · Upgrade auf Stufe 2: ${myField.upgradeCost} ♥`}
                </div>
              </div>

              {!myFieldOwn ? (
                <button
                  className="btn btn-rose btn-lg"
                  disabled={mySparks < (myField.price ?? 60)}
                  onClick={() => {
                    vibrate(40);
                    send({ type: "cm_buy_field" });
                  }}
                >
                  💖 Beanspruchen (-{myField.price} ♥)
                </button>
              ) : (
                <button
                  className="btn btn-amber btn-lg"
                  disabled={mySparks < (myField.upgradeCost ?? 50)}
                  onClick={() => {
                    vibrate(40);
                    send({ type: "cm_upgrade_field" });
                  }}
                >
                  ✨ Verzaubern Stufe 2 (-{myField.upgradeCost} ♥)
                </button>
              )}

              <button
                className="btn btn-lg"
                onClick={() => send({ type: "cm_pass_buy" })}
              >
                Weitergehen →
              </button>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: 12 }}>
              <h3>{activePlayer?.name} überlegt, das Feld zu beanspruchen…</h3>
            </div>
          )}
        </div>
      )}

      {/* PHASE: RENT OR DARE */}
      {game.phase === "rent_or_dare" && game.activeCard && (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, borderColor: "#ec4899" }}>
          <div style={{ textAlign: "center" }}>
            <div className="pill" style={{ marginBottom: 8 }}>{game.activeCard.subtitle}</div>
            <h2 className="serif" style={{ margin: 0 }}>{game.activeCard.title}</h2>
          </div>

          {isMyTurn ? (
            <>
              <p style={{ margin: 0, textAlign: "center", color: "#ffe4e6", lineHeight: 1.45 }}>
                Du stehst auf dem Date-Feld deines Partners! Wähle:
              </p>
              <button
                className="btn btn-rose btn-lg"
                onClick={() => {
                  vibrate([30, 30, 40]);
                  send({ type: "cm_choose_rent_dare" });
                }}
              >
                🔥 Sinnliche Aufgabe annehmen (0 ♥)
              </button>
              <button
                className="btn btn-lg"
                onClick={() => {
                  vibrate(25);
                  send({ type: "cm_choose_rent_pay" });
                }}
              >
                ♥ {game.activeCard.rentAmount} Funken zahlen
              </button>
            </>
          ) : (
            <p style={{ margin: 0, textAlign: "center", color: "var(--text-muted)" }}>
              {activePlayer?.name} entscheidet gerade: Funken zahlen oder deine Date-Aufgabe erfüllen… 👀
            </p>
          )}
        </div>
      )}

      {/* PHASE: ACTIVE CARD */}
      {game.phase === "card_active" && game.activeCard && (
        <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, borderColor: "#f472b6" }}>
          <div style={{ textAlign: "center" }}>
            <span className="pill" style={{ borderColor: "#f472b6", color: "#fbcfe8" }}>
              {game.activeCard.subtitle}
            </span>
            <h2 className="serif" style={{ margin: "10px 0 6px" }}>
              {game.activeCard.title}
            </h2>
            <p style={{ margin: 0, fontSize: "1.08rem", lineHeight: 1.5, color: "#ffe4e6" }}>
              {game.activeCard.prompt}
            </p>
          </div>

          {game.activeCard.timerSec && (
            <button
              className="btn btn-amber btn-lg"
              onClick={() => {
                vibrate(30);
                send({ type: "cm_start_timer" });
              }}
            >
              ⏱{" "}
              {game.activeCard.timerEndsAt
                ? cardTimerLeft > 0
                  ? `Läuft: ${cardTimerLeft}s (Neu starten)`
                  : "Zeit abgelaufen! (Neu starten)"
                : `${game.activeCard.timerSec}s Timer starten`}
            </button>
          )}

          <button
            className="btn btn-emerald btn-lg"
            onClick={() => {
              vibrate([30, 40]);
              send({ type: "cm_complete_card" });
            }}
          >
            ✅ Aufgabe erfüllt &amp; Weiter ♥
          </button>
        </div>
      )}

      {/* Host Footer Controls */}
      {me.isHost && (
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button
            className="btn"
            style={{ flex: 1, fontSize: "0.86rem", padding: "10px" }}
            onClick={() => send({ type: "cm_finish_game" })}
          >
            🥂 Abend auswerten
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
