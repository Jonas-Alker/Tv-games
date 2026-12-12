import { COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type { ClientMessage, CoupleMode, RoomPublicState } from "../../shared/protocol";
import { QrCodeBox } from "../components/QrCodeBox";

interface TvLobbyProps {
  state: RoomPublicState;
  joinUrl: string;
  send: (msg: ClientMessage) => void;
}

export function TvLobby({ state, joinUrl, send }: TvLobbyProps) {
  const connectedCount = state.players.filter((p) => p.connected).length;

  return (
    <div className="tv-lobby-grid">
      {/* Left: QR Code & Room Code */}
      <aside className="glass-card tv-join-panel">
        <div className="pill">📱 Mit Handy steuern</div>
        <QrCodeBox value={joinUrl} size={220} />
        <div style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
          QR-Code scannen oder öffnen & Code eingeben:
        </div>
        <div className="tv-join-code-big">{state.roomCode}</div>
        <div className="tv-join-url">{joinUrl}</div>
        <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-muted)" }}>
          Das erste Handy (👑) steuert die Spielauswahl & alle Einstellungen direkt vom Sofa.
        </p>
      </aside>

      {/* Right: 3 Games + Connected Players */}
      <main className="tv-lobby-main">
        <div className="tv-games-row">
          {/* Game 1: Montagsmaler */}
          <div className="game-showcase-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="game-showcase-icon">🎨</span>
              <span className="pill">2–10 Spieler</span>
            </div>
            <h2>Montagsmaler</h2>
            <p>
              Ein Spieler malt live auf dem Handy – alle sehen jeden Strich in Echtzeit auf dem TV
              und raten blitzschnell um die Wette!
            </p>
            <div style={{ fontSize: "0.85rem", color: "#93c5fd" }}>
              {state.montagsmalerRounds} Runden · {state.montagsmalerDuration}s pro Begriff
            </div>
            <button
              className="btn btn-primary"
              disabled={connectedCount < 2}
              onClick={() => send({ type: "start_game", game: "montagsmaler" })}
            >
              {connectedCount < 2 ? "Ab 2 Spielern" : "Montagsmaler starten"}
            </button>
          </div>

          {/* Game 2: Werwolf */}
          <div className="game-showcase-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="game-showcase-icon">🐺</span>
              <span className="pill">3–12 Spieler</span>
            </div>
            <h2>Werwolf</h2>
            <p>
              Der TV moderiert automatisch Nacht & Tag! Geheime Rollen (Werwolf, Seherin, Hexe,
              Amor, Jäger) landen direkt auf euren Handys.
            </p>
            <div style={{ fontSize: "0.85rem", color: "#fca5a5" }}>
              Diskussion: {Math.round(state.werwolfDiscussionSec / 60)} Min. · Auto-Moderator
            </div>
            <button
              className="btn btn-amber"
              disabled={connectedCount < 3}
              onClick={() => send({ type: "start_game", game: "werwolf" })}
            >
              {connectedCount < 3 ? "Ab 3 Spielern" : "Werwolf starten"}
            </button>
          </div>

          {/* Game 3: Paar-Monopoly */}
          <div
            className="game-showcase-card"
            style={{
              borderColor: "rgba(236, 72, 153, 0.38)",
              background:
                "linear-gradient(160deg, rgba(44, 18, 36, 0.92), rgba(20, 14, 30, 0.92))",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="game-showcase-icon">🥂</span>
              <span className="pill" style={{ borderColor: "rgba(236, 72, 153, 0.5)" }}>
                Für 2 (Paare)
              </span>
            </div>
            <h2 className="serif">Herz &amp; Funke</h2>
            <p>
              Das sinnliche Paar-Brettspiel im Monopoly-Stil: Beansprucht Date-Orte, zieht
              Herzensfragen &amp; wählt zwischen Funken zahlen oder prickelnder Aufgabe.
            </p>
            <div className="mode-pills">
              {(["playful", "romantic", "sensual"] as CoupleMode[]).map((m) => (
                <button
                  key={m}
                  className={`mode-pill ${state.selectedCoupleMode === m ? "active" : ""}`}
                  onClick={() => send({ type: "update_lobby_settings", coupleMode: m })}
                >
                  {COUPLE_MODES[m].emoji} {COUPLE_MODES[m].name.split(" ")[0]}
                </button>
              ))}
            </div>
            <button
              className="btn btn-rose"
              disabled={connectedCount < 2}
              onClick={() => send({ type: "start_game", game: "couple-monopoly" })}
            >
              {connectedCount < 2 ? "2 Handys verbinden" : "Herz & Funke starten"}
            </button>
          </div>
        </div>

        {/* Connected Players Dock */}
        <section className="glass-card players-dock">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: "1.2rem" }}>
              Verbundene Spieler ({connectedCount})
            </h3>
            <span style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
              Warte auf Handys… einfach QR-Code links scannen!
            </span>
          </div>

          {state.players.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: "grid",
                placeItems: "center",
                color: "var(--text-muted)",
                fontSize: "1.1rem",
                padding: "20px",
              }}
            >
              Noch niemand im Raum – scanne den QR-Code mit dem Smartphone, um loszulegen!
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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
