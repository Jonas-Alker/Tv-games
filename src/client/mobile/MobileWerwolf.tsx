import { useState } from "react";
import { WERWOLF_ROLES } from "../../shared/data/werwolf";
import type {
  ClientMessage,
  Player,
  WerwolfPrivateState,
  WerwolfPublicState,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { vibrate } from "../lib/sound";

interface MobileWerwolfProps {
  game: WerwolfPublicState;
  priv?: WerwolfPrivateState;
  me: Player;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

export function MobileWerwolf({
  game,
  priv,
  me,
  players,
  clockOffset,
  send,
}: MobileWerwolfProps) {
  const [roleVisible, setRoleVisible] = useState(false);
  const [amorPicks, setAmorPicks] = useState<string[]>([]);
  const [witchHeal, setWitchHeal] = useState(false);
  const [witchPoison, setWitchPoison] = useState<string>("");

  const secondsLeft = useCountdown(game.phaseEndsAt, clockOffset);
  const roleMeta = priv ? WERWOLF_ROLES[priv.role] : WERWOLF_ROLES.dorfbewohner;
  const alivePlayers = players.filter((p) => game.aliveIds.includes(p.id));
  const loverPlayer = priv?.loverId
    ? players.find((p) => p.id === priv.loverId)
    : null;

  if (game.phase === "game_over") {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.4rem" }}>
          {game.winner === "werwolf" ? "🐺" : game.winner === "liebespaar" ? "💘" : "🏡"}
        </div>
        <h2 style={{ margin: 0 }}>Spiel beendet!</h2>
        <p style={{ margin: 0, color: "#cbd5e1" }}>{game.winnerText}</p>
        {me.isHost && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="btn btn-amber btn-lg"
              onClick={() => send({ type: "start_game", game: "werwolf" })}
            >
              🔄 Neue Runde Werwolf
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
      {/* Secret Role Card (Tap to Reveal/Hide) */}
      <button
        className="glass-card"
        style={{
          padding: 18,
          textAlign: "left",
          color: "#fff",
          borderColor: roleVisible ? roleMeta.color : "rgba(255,255,255,0.14)",
        }}
        onClick={() => setRoleVisible((v) => !v)}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 700 }}>
            DEINE GEHEIME ROLLE
          </span>
          <span className="pill" style={{ fontSize: "0.78rem" }}>
            {roleVisible ? "🙈 Tippen zum Verbergen" : "👁️ Tippen zum Zeigen"}
          </span>
        </div>

        {roleVisible ? (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: "1.65rem", fontWeight: 900, color: roleMeta.color }}>
              {roleMeta.emoji} {roleMeta.name}
            </div>
            <div style={{ fontSize: "0.94rem", color: "#e2e8f0" }}>
              {roleMeta.shortDesc}
            </div>
            {priv && priv.teammateIds.length > 0 && (
              <div className="pill" style={{ background: "rgba(239,68,68,0.22)", borderColor: "#ef4444" }}>
                🐺 Rudel:{" "}
                {priv.teammateIds
                  .map((id) => players.find((p) => p.id === id)?.name)
                  .join(", ")}
              </div>
            )}
            {loverPlayer && (
              <div className="pill" style={{ background: "rgba(236,72,153,0.22)", borderColor: "#ec4899" }}>
                💘 Verliebt mit {loverPlayer.avatar} {loverPlayer.name}
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 10, color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Rolle ist verborgen (sicher vor neugierigen Blicken).
          </div>
        )}
      </button>

      {/* Dead Notice */}
      {priv && !priv.alive && priv.actionType !== "hunter_shoot" && (
        <div className="glass-card" style={{ padding: 20, textAlign: "center", borderColor: "rgba(239,68,68,0.4)" }}>
          <div style={{ fontSize: "2.5rem" }}>👻</div>
          <h3 style={{ margin: "6px 0" }}>Du bist ausgeschieden</h3>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
            Verrate nichts und beobachte gespannt das Dorf!
          </p>
        </div>
      )}

      {/* Phase Status Banner */}
      <div className="glass-card" style={{ padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 700 }}>{game.narratorTitle}</span>
        {game.phaseEndsAt > 0 && <span className="pill">⏱ {secondsLeft}s</span>}
      </div>

      {/* Role Confirm */}
      {priv?.actionType === "confirm_role" && (
        <button
          className="btn btn-emerald btn-lg"
          onClick={() => {
            vibrate(35);
            send({ type: "ww_ready" });
          }}
        >
          ✅ Rolle gemerkt – Ich bin bereit!
        </button>
      )}

      {/* Amor Pick 2 */}
      {priv?.actionType === "amor_pick" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0 }}>💘 Wähle 2 Verliebte ({amorPicks.length}/2)</h3>
          <div className="target-list">
            {alivePlayers.map((p) => {
              const selected = amorPicks.includes(p.id);
              return (
                <button
                  key={p.id}
                  className={`target-btn ${selected ? "selected" : ""}`}
                  onClick={() => {
                    setAmorPicks((prev) => {
                      if (prev.includes(p.id)) return prev.filter((x) => x !== p.id);
                      if (prev.length >= 2) return [prev[1], p.id];
                      return [...prev, p.id];
                    });
                  }}
                >
                  <span>
                    {p.avatar} {p.name}
                  </span>
                  <span>{selected ? "💘" : ""}</span>
                </button>
              );
            })}
          </div>
          <button
            className="btn btn-rose btn-lg"
            disabled={amorPicks.length !== 2}
            onClick={() => {
              vibrate(40);
              send({
                type: "ww_amor_pick",
                targets: [amorPicks[0], amorPicks[1]],
              });
            }}
          >
            💘 Liebespfeile abschießen
          </button>
        </div>
      )}

      {/* Werewolf Night Vote */}
      {priv?.actionType === "wolf_vote" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0, color: "#fca5a5" }}>🐺 Wählt euer Opfer</h3>
          <div className="target-list">
            {alivePlayers
              .filter(
                (p) => p.id !== me.id && !priv.teammateIds.includes(p.id)
              )
              .map((p) => {
                const wolvesPicking = Object.entries(priv.wolfSelections ?? {})
                  .filter(([, t]) => t === p.id)
                  .map(([wId]) => players.find((pl) => pl.id === wId)?.name);
                const myPick = priv.wolfSelections?.[me.id] === p.id;
                return (
                  <button
                    key={p.id}
                    className={`target-btn ${myPick ? "selected" : ""}`}
                    onClick={() => {
                      vibrate(35);
                      send({ type: "ww_wolf_vote", targetId: p.id });
                    }}
                  >
                    <span>
                      {p.avatar} {p.name}
                    </span>
                    <span style={{ fontSize: "0.84rem", color: "#fca5a5" }}>
                      {wolvesPicking.length > 0 ? `🐺 ${wolvesPicking.join(", ")}` : ""}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Seer Inspect */}
      {priv?.actionType === "seer_inspect" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0, color: "#d8b4fe" }}>🔮 Wen möchtest du prüfen?</h3>
          <div className="target-list">
            {alivePlayers
              .filter((p) => p.id !== me.id)
              .map((p) => (
                <button
                  key={p.id}
                  className="target-btn"
                  onClick={() => {
                    vibrate(35);
                    send({ type: "ww_seer_inspect", targetId: p.id });
                  }}
                >
                  <span>
                    {p.avatar} {p.name}
                  </span>
                  <span>🔮 Prüfen</span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Seer Result Card */}
      {priv?.seerResult && game.phase === "night_seherin" && (
        <div
          className="glass-card"
          style={{
            padding: 20,
            textAlign: "center",
            borderColor: priv.seerResult.isWolf ? "#ef4444" : "#10b981",
          }}
        >
          <div style={{ fontSize: "2.8rem" }}>
            {priv.seerResult.isWolf ? "🐺" : "🏡"}
          </div>
          <h3 style={{ margin: "8px 0 4px" }}>{priv.seerResult.targetName}</h3>
          <p style={{ margin: 0, fontWeight: 800, color: priv.seerResult.isWolf ? "#fca5a5" : "#6ee7b7" }}>
            {priv.seerResult.isWolf
              ? "IST EIN WERWOLF!"
              : "Gehört zum Dorf (kein Werwolf)."}
          </p>
        </div>
      )}

      {/* Witch Night Actions */}
      {priv?.actionType === "witch_act" && priv.witchInfo && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
          <h3 style={{ margin: 0, color: "#6ee7b7" }}>🧪 Deine Tränke</h3>

          {priv.witchInfo.healAvailable && priv.witchInfo.attackedPlayerName ? (
            <button
              className={`target-btn ${witchHeal ? "selected" : ""}`}
              style={{ borderColor: witchHeal ? "#10b981" : undefined }}
              onClick={() => setWitchHeal((h) => !h)}
            >
              <span>
                💚 {priv.witchInfo.attackedPlayerName} retten (Heiltrank)
              </span>
              <span>{witchHeal ? "AKTIV" : "Aus"}</span>
            </button>
          ) : (
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              Heiltrank nicht mehr verfügbar.
            </div>
          )}

          {priv.witchInfo.poisonAvailable && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: "0.9rem", color: "#cbd5e1" }}>
                ☠️ Optional: Jemanden vergiften
              </div>
              <select
                className="mobile-input"
                value={witchPoison}
                onChange={(e) => setWitchPoison(e.target.value)}
              >
                <option value="">Niemanden vergiften</option>
                {alivePlayers
                  .filter((p) => p.id !== me.id)
                  .map((p) => (
                    <option key={p.id} value={p.id} style={{ color: "#000" }}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <button
            className="btn btn-emerald btn-lg"
            onClick={() => {
              vibrate(35);
              send({
                type: "ww_witch_act",
                heal: witchHeal,
                poisonTargetId: witchPoison || null,
              });
              setWitchHeal(false);
              setWitchPoison("");
            }}
          >
            ✅ Entscheidung bestätigen
          </button>
        </div>
      )}

      {/* Day Vote */}
      {priv?.actionType === "day_vote" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <h3 style={{ margin: 0 }}>⚖️ Wen willst du verbannen?</h3>
          <div className="target-list">
            {alivePlayers
              .filter((p) => p.id !== me.id)
              .map((p) => (
                <button
                  key={p.id}
                  className={`target-btn ${priv.myVote === p.id ? "selected" : ""}`}
                  onClick={() => {
                    vibrate(30);
                    send({ type: "ww_day_vote", targetId: p.id });
                  }}
                >
                  <span>
                    {p.avatar} {p.name}
                  </span>
                  <span>{priv.myVote === p.id ? "🗳️ Gewählt" : ""}</span>
                </button>
              ))}
            <button
              className={`target-btn ${priv.myVote === "skip" ? "selected" : ""}`}
              onClick={() => {
                vibrate(20);
                send({ type: "ww_day_vote", targetId: "skip" });
              }}
            >
              <span>🕊️ Niemanden wählen (Enthalten)</span>
              <span>{priv.myVote === "skip" ? "✓" : ""}</span>
            </button>
          </div>
        </div>
      )}

      {/* Hunter Final Shot */}
      {priv?.actionType === "hunter_shoot" && (
        <div className="glass-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, borderColor: "#f59e0b" }}>
          <h3 style={{ margin: 0, color: "#fde047" }}>🏹 Dein letzter Schuss!</h3>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "#cbd5e1" }}>
            Wen reißt du noch mit dir?
          </p>
          <div className="target-list">
            {alivePlayers.map((p) => (
              <button
                key={p.id}
                className="target-btn"
                onClick={() => {
                  vibrate([40, 40, 60]);
                  send({ type: "ww_hunter_shoot", targetId: p.id });
                }}
              >
                <span>
                  {p.avatar} {p.name}
                </span>
                <span>🏹 Schießen</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sleeping / Waiting State */}
      {priv?.alive && priv.actionType === "none" && game.phase.startsWith("night_") && (
        <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: "3rem" }}>🌙</div>
          <h3 style={{ margin: "8px 0 4px" }}>Schlaf tief und fest…</h3>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
            Höre auf den TV-Moderator. Wenn deine Rolle dran ist, erscheint hier automatisch deine Aktion!
          </p>
        </div>
      )}

      {/* Host Day Controls */}
      {me.isHost && game.phase === "day_discussion" && (
        <button
          className="btn btn-amber btn-lg"
          onClick={() => {
            vibrate(35);
            send({ type: "ww_start_vote" });
          }}
        >
          ⚖️ Diskussion beenden & Abstimmen
        </button>
      )}
    </div>
  );
}
