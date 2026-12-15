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
  const [drawerTab, setDrawerTab] = useState<"none" | "wildcards" | "vouchers" | "rules">("none");

  const isParticipant = game.playerIds.includes(me.id);
  const activePlayerId = game.playerIds[game.currentTurnIndex];
  const isMyTurn = activePlayerId === me.id;
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const mySparks = game.sparks[me.id] ?? 0;
  const myHeat = game.heat[me.id] ?? 0;
  const myFreePasses = game.freePasses?.[me.id] ?? 0;
  const myPos = game.positions[me.id] ?? 0;
  const myField = COUPLE_BOARD[myPos];
  const myFieldOwn = game.ownership[myPos];
  const modeMeta = COUPLE_MODES[game.mode];
  const cardTimerLeft = useCountdown(game.activeCard?.timerEndsAt, clockOffset);

  const myWildcards = game.wildcards.filter((w) => w.ownerId === me.id && !w.used);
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

  /* ===== STORY SETUP & ALIAS PICKER ===== */
  if (game.phase === "story_setup") {
    const myAlias = game.aliases[me.id] || me.name;
    const isReady = game.readyIds.includes(me.id);
    return (
      <div className="glass-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, borderColor: "rgba(236,72,153,0.45)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.8rem" }}>{game.story.emoji}</div>
          <h2 className="serif" style={{ margin: "4px 0" }}>{game.story.title}</h2>
          <p style={{ margin: 0, fontSize: "0.92rem", color: "#fbcfe8", lineHeight: 1.45 }}>
            {game.story.premise}
          </p>
        </div>

        <div>
          <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: 8 }}>
            WÄHLE DEINEN DECKNAMEN (OPTIONAL)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {game.story.aliasPool.map((al) => (
              <button
                key={al}
                className={`btn ${myAlias === al ? "btn-rose" : ""}`}
                style={{ padding: "10px 8px", fontSize: "0.92rem" }}
                onClick={() => {
                  vibrate(15);
                  send({ type: "cm_set_alias", alias: al });
                }}
              >
                {al}
              </button>
            ))}
          </div>
        </div>

        <button
          className="btn btn-emerald btn-lg"
          disabled={isReady}
          onClick={() => {
            vibrate(35);
            send({ type: "cm_story_ready" });
          }}
        >
          {isReady ? "✅ Bereit – warte auf Partner…" : "🥂 Bereit für Kapitel 1!"}
        </button>

        <div style={{ padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.05)", fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.45 }}>
          <strong>📖 Kurzregeln:</strong> Würfle &amp; beanspruche Date-Spots mit <strong>♥ Funken</strong>. Auf Partner-Spots wählst du <em>Sicher / Flirt / Mutig</em> für <strong>🔥 Knistern</strong>. Du hast <strong>2 🎟️ Komfort-Joker</strong> zum Überspringen &amp; <strong>🃏 Wildcards</strong> vor dem Würfeln!
        </div>
      </div>
    );
  }

  /* ===== GAME OVER ===== */
  if (game.phase === "game_over") {
    const wonGreedy = game.greedyCrownIds.includes(me.id);
    const wonPassion = game.passionateCrownIds.includes(me.id);
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.2rem" }}>👑🥂🔥</div>
        <h2 className="serif" style={{ margin: 0 }}>
          {wonGreedy && wonPassion
            ? "Doppel-Krone für dich!"
            : wonPassion
              ? "Du holst die Knister-Krone! 🔥"
              : wonGreedy
                ? "Du holst die Gold-Krone! 👑"
                : "Ein unvergesslicher Abend!"}
        </h2>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
          <span className="pill">♥ {mySparks} Funken</span>
          <span className="pill">🔥 {myHeat} Knistern</span>
          <span className="pill">💞 {game.bondPoints} Nähe</span>
        </div>
        {me.isHost && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="btn btn-rose btn-lg"
              onClick={() => send({ type: "start_game", game: "couple-monopoly" })}
            >
              🔄 Neue Story starten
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
      {/* Personal Sparks, Heat & Inventory Bar */}
      <div
        className="glass-card"
        style={{
          padding: "14px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          borderColor: "rgba(236, 72, 153, 0.35)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.76rem", color: "#f9a8d4", fontWeight: 700 }}>
              {modeMeta.emoji} {game.aliases[me.id] || me.name} · KAPITEL {game.round}
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "baseline", marginTop: 2 }}>
              <span style={{ fontSize: "1.45rem", fontWeight: 900, color: "#fda4af" }}>
                {mySparks} ♥
              </span>
              <span style={{ fontSize: "1.25rem", fontWeight: 900, color: "#fb923c" }}>
                {myHeat} 🔥
              </span>
            </div>
            <div style={{ fontSize: "0.8rem", color: "#e2e8f0", marginTop: 3 }}>
              📍 {myField.emoji} {myField.name}
            </div>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button
              className={`btn ${drawerTab === "wildcards" ? "btn-amber" : ""}`}
              style={{ padding: "8px 10px", fontSize: "0.82rem" }}
              onClick={() =>
                setDrawerTab((t) => (t === "wildcards" ? "none" : "wildcards"))
              }
            >
              🃏 {myWildcards.length}
            </button>
            <button
              className={`btn ${drawerTab === "vouchers" ? "btn-rose" : ""}`}
              style={{ padding: "8px 10px", fontSize: "0.82rem" }}
              onClick={() =>
                setDrawerTab((t) => (t === "vouchers" ? "none" : "vouchers"))
              }
            >
              🌠 {openVouchers.length}
            </button>
            <button
              className={`btn ${drawerTab === "rules" ? "btn-primary" : ""}`}
              style={{ padding: "8px 10px", fontSize: "0.82rem" }}
              onClick={() =>
                setDrawerTab((t) => (t === "rules" ? "none" : "rules"))
              }
              title="Spielregeln anzeigen"
            >
              📖
            </button>
          </div>
        </div>
      </div>

      {/* Rules Drawer (anytime help!) */}
      {drawerTab === "rules" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, fontSize: "0.88rem", color: "#e2e8f0", lineHeight: 1.45 }}>
          <div style={{ fontWeight: 800, color: "#93c5fd" }}>📖 So spielt man Herz &amp; Funke</div>
          <div><strong>♥ Funken:</strong> Eure Währung zum Beanspruchen &amp; Verzaubern (Stufe 2) von Date-Spots.</div>
          <div><strong>🔥 Knistern:</strong> Sammle Leidenschafts-Punkte durch Flirt- &amp; Mutig-Aufgaben.</div>
          <div><strong>💎 Sicher / 🌹 Flirt / 🔥 Mutig:</strong> Auf Partner-Spots wählst du zwischen nur zahlen, halb zahlen + leichter Geste oder 0 ♥ + voller Aufgabe.</div>
          <div><strong>🎟️ Komfort-Joker ({myFreePasses} übrig):</strong> Überspringt eine Aufgabe komplett ohne Strafe – kein Druck!</div>
          <div><strong>💸 Kneifen:</strong> Nach dem Lesen kneifen kostet Funken (bei „Mutig“ die doppelte Miete).</div>
          <div><strong>🃏 Wildcards:</strong> Vor dem Würfeln spielbar (Extrazug, Plätze tauschen, Funken-Flirt, 2× Knistern).</div>
          <div><strong>👑 Zwei Kronen im Finale:</strong> Gold-Krone (Vermögen) &amp; Knister-Krone (Leidenschaft) – beide zählen als Sieg!</div>
        </div>
      )}

      {/* Wildcards Drawer */}
      {drawerTab === "wildcards" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontWeight: 800, color: "#fde047" }}>
            🃏 Deine Wildcards (vor dem Würfeln spielbar)
          </div>
          {myWildcards.length === 0 ? (
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              Keine Wildcards mehr auf der Hand – lande auf dem Wildcard-Spot!
            </div>
          ) : (
            myWildcards.map((wc) => (
              <div
                key={wc.id}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ fontWeight: 800 }}>
                  {wc.emoji} {wc.title}
                </div>
                <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>
                  {wc.description}
                </div>
                <button
                  className="btn btn-amber"
                  style={{ padding: "9px 14px", fontSize: "0.88rem" }}
                  disabled={!isMyTurn || game.phase !== "rolling"}
                  onClick={() => {
                    vibrate([30, 30, 45]);
                    send({ type: "cm_play_wildcard", wildcardId: wc.id });
                    setDrawerTab("none");
                  }}
                >
                  {isMyTurn && game.phase === "rolling"
                    ? "⚡ Jetzt ausspielen"
                    : "Nur in deinem Zug vor dem Würfeln"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Vouchers Drawer */}
      {drawerTab === "vouchers" && (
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
                <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>{v.description}</div>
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
        <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
          {isMyTurn ? (
            <>
              <div style={{ fontSize: "3rem" }}>🎲</div>
              <h2 className="serif" style={{ margin: 0 }}>
                Du bist dran, {game.aliases[me.id] || me.name}!
              </h2>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
                Aktueller Spot: {myField.emoji} {myField.name}
              </p>
              {game.doubleHeatPending[me.id] && (
                <div className="pill" style={{ alignSelf: "center", borderColor: "#f59e0b", color: "#fde047" }}>
                  🔥 2× Knister-Boost aktiv!
                </div>
              )}
              <button
                className="btn btn-rose btn-lg"
                onClick={() => {
                  vibrate([35, 30, 45]);
                  send({ type: "cm_roll" });
                }}
              >
                🎲 Würfeln!
              </button>
              {myWildcards.length > 0 && drawerTab !== "wildcards" && (
                <button
                  className="btn"
                  style={{ fontSize: "0.9rem" }}
                  onClick={() => setDrawerTab("wildcards")}
                >
                  🃏 Wildcard vor dem Wurf spielen ({myWildcards.length})
                </button>
              )}
            </>
          ) : (
            <>
              <div style={{ fontSize: "2.8rem" }}>{activePlayer?.avatar ?? "♥"}</div>
              <h3 style={{ margin: 0 }}>
                {game.aliases[activePlayerId] || activePlayer?.name} würfelt gleich…
              </h3>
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
                    ? `Freier Date-Spot · Preis: ${myField.price} ♥`
                    : `Dein Spot · Verzaubern (Stufe 2): ${myField.upgradeCost} ♥`}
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
              <h3>{activePlayer?.name} überlegt, den Spot zu beanspruchen…</h3>
            </div>
          )}
        </div>
      )}

      {/* PHASE: 3-TIER COVER CHOICE (SMOOCH-INSPIRED) */}
      {game.phase === "rent_or_dare" && game.activeCard && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, borderColor: "#ec4899" }}>
          <div style={{ textAlign: "center" }}>
            <div className="pill" style={{ marginBottom: 6 }}>{game.activeCard.subtitle}</div>
            <h2 className="serif" style={{ margin: 0 }}>{game.activeCard.title}</h2>
          </div>

          {isMyTurn ? (
            <>
              <p style={{ margin: 0, textAlign: "center", color: "#ffe4e6", fontSize: "0.94rem" }}>
                Wähle deine Stufe für den Spot deines Partners:
              </p>

              <button
                className="btn btn-rose btn-lg"
                style={{ flexDirection: "column", gap: 2, padding: "15px 18px" }}
                onClick={() => {
                  vibrate([30, 30, 50]);
                  send({ type: "cm_choose_cover", tier: "bold" });
                }}
              >
                <span>🔥 Mutig (0 ♥ · +{game.activeCard.boldHeat} 🔥)</span>
                <span style={{ fontSize: "0.8rem", opacity: 0.9, fontWeight: 500 }}>
                  Volle sinnliche Aufgabe · Maximales Knistern
                </span>
              </button>

              <button
                className="btn btn-amber btn-lg"
                style={{ flexDirection: "column", gap: 2, padding: "15px 18px" }}
                onClick={() => {
                  vibrate(30);
                  send({ type: "cm_choose_cover", tier: "tease" });
                }}
              >
                <span>
                  🌹 Flirt (-{game.activeCard.teaseCost} ♥ · +{game.activeCard.teaseHeat} 🔥)
                </span>
                <span style={{ fontSize: "0.8rem", opacity: 0.9, fontWeight: 500 }}>
                  Halbe Funken + charmante Flirt-Geste
                </span>
              </button>

              <button
                className="btn btn-lg"
                style={{ flexDirection: "column", gap: 2, padding: "13px 18px" }}
                onClick={() => {
                  vibrate(20);
                  send({ type: "cm_choose_cover", tier: "base" });
                }}
              >
                <span>💎 Sicher (-{game.activeCard.baseCost} ♥ · 0 🔥)</span>
                <span style={{ fontSize: "0.8rem", opacity: 0.78, fontWeight: 500 }}>
                  Nur Funken zahlen, keine Aufgabe
                </span>
              </button>
            </>
          ) : (
            <p style={{ margin: 0, textAlign: "center", color: "var(--text-muted)" }}>
              {activePlayer?.name} wählt gerade zwischen 💎 Sicher, 🌹 Flirt und 🔥 Mutig… 👀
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
            <p style={{ margin: 0, fontSize: "1.06rem", lineHeight: 1.5, color: "#ffe4e6" }}>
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

          {/* Comfort Free Pass & Back Out options for the active player (SMOOCH rule!) */}
          {game.activeCard.actorId === me.id &&
            game.activeCard.kind !== "wish_well" &&
            game.activeCard.kind !== "surprise" && (
              <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                <button
                  className="btn"
                  style={{ flex: 1, padding: "11px 8px", fontSize: "0.84rem" }}
                  disabled={myFreePasses <= 0}
                  onClick={() => {
                    vibrate(20);
                    send({ type: "cm_use_free_pass" });
                  }}
                >
                  🎟️ Joker ({myFreePasses})
                </button>

                <button
                  className="btn"
                  style={{
                    flex: 1,
                    padding: "11px 8px",
                    fontSize: "0.84rem",
                    borderColor: "rgba(239,68,68,0.45)",
                  }}
                  disabled={
                    game.activeCard.tier === "bold" &&
                    mySparks < (game.activeCard.backOutCost ?? 50)
                  }
                  onClick={() => {
                    vibrate(25);
                    send({ type: "cm_back_out" });
                  }}
                >
                  {game.activeCard.tier === "bold" &&
                  mySparks < (game.activeCard.backOutCost ?? 50)
                    ? "🔒 Zu wenig ♥"
                    : `💸 Kneifen (-${game.activeCard.backOutCost ?? 25} ♥)`}
                </button>
              </div>
            )}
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
            👑 Finale auswerten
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
