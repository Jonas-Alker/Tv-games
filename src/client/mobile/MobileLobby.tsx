import { useState } from "react";
import { COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMode,
  Player,
  RoomPublicState,
} from "../../shared/protocol";
import { vibrate } from "../lib/sound";

interface MobileLobbyProps {
  state: RoomPublicState;
  me: Player;
  send: (msg: ClientMessage) => void;
}

export function MobileLobby({ state, me, send }: MobileLobbyProps) {
  const [selectedTab, setSelectedTab] = useState<
    "montagsmaler" | "werwolf" | "couple-monopoly"
  >("couple-monopoly");

  const connectedPlayers = state.players.filter((p) => p.connected);

  if (!me.isHost) {
    return (
      <div className="glass-card" style={{ padding: 22, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.2rem" }}>{me.avatar}</div>
        <h2 style={{ margin: 0 }}>Willkommen, {me.name}!</h2>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          Du bist mit dem TV verbunden. Warte, bis der Host (👑) das nächste Spiel startet!
        </p>
        <div className="pill" style={{ alignSelf: "center" }}>
          👥 {connectedPlayers.length} Spieler im Raum
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="glass-card" style={{ padding: 16 }}>
        <div style={{ fontSize: "0.86rem", color: "#fde047", fontWeight: 700, marginBottom: 10 }}>
          👑 DU BIST HOST – SPIEL AM HANDY WÄHLEN
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <button
            className={`btn ${selectedTab === "montagsmaler" ? "btn-primary" : ""}`}
            style={{ padding: "12px 6px", fontSize: "0.86rem", flexDirection: "column", gap: 4 }}
            onClick={() => setSelectedTab("montagsmaler")}
          >
            <span style={{ fontSize: "1.4rem" }}>🎨</span>
            <span>Maler</span>
          </button>
          <button
            className={`btn ${selectedTab === "werwolf" ? "btn-amber" : ""}`}
            style={{ padding: "12px 6px", fontSize: "0.86rem", flexDirection: "column", gap: 4 }}
            onClick={() => setSelectedTab("werwolf")}
          >
            <span style={{ fontSize: "1.4rem" }}>🐺</span>
            <span>Werwolf</span>
          </button>
          <button
            className={`btn ${selectedTab === "couple-monopoly" ? "btn-rose" : ""}`}
            style={{ padding: "12px 6px", fontSize: "0.86rem", flexDirection: "column", gap: 4 }}
            onClick={() => setSelectedTab("couple-monopoly")}
          >
            <span style={{ fontSize: "1.4rem" }}>🥂</span>
            <span>Paare</span>
          </button>
        </div>
      </div>

      {/* Montagsmaler Config */}
      {selectedTab === "montagsmaler" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0 }}>🎨 Montagsmaler</h2>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
            Zeichne live am Handy und rate die Kunstwerke der anderen am TV.
          </p>

          <div>
            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Runden pro Spieler
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3].map((r) => (
                <button
                  key={r}
                  className={`btn ${state.montagsmalerRounds === r ? "btn-primary" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() =>
                    send({ type: "update_lobby_settings", montagsmalerRounds: r })
                  }
                >
                  {r}×
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Zeit pro Begriff
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[60, 75, 90].map((sec) => (
                <button
                  key={sec}
                  className={`btn ${state.montagsmalerDuration === sec ? "btn-primary" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() =>
                    send({ type: "update_lobby_settings", montagsmalerDuration: sec })
                  }
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg"
            disabled={connectedPlayers.length < 2}
            onClick={() => {
              vibrate(40);
              send({ type: "start_game", game: "montagsmaler" });
            }}
          >
            {connectedPlayers.length < 2
              ? "Mind. 2 Spieler nötig"
              : "🎨 Montagsmaler starten"}
          </button>
        </div>
      )}

      {/* Werwolf Config */}
      {selectedTab === "werwolf" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0 }}>🐺 Werwolf</h2>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
            Automatischer TV-Moderator mit geheimen Rollen (Werwolf, Seherin, Hexe, Amor, Jäger).
          </p>

          <div>
            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Diskussionszeit pro Tag
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[90, 150, 240].map((sec) => (
                <button
                  key={sec}
                  className={`btn ${state.werwolfDiscussionSec === sec ? "btn-amber" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() =>
                    send({ type: "update_lobby_settings", werwolfDiscussionSec: sec })
                  }
                >
                  {sec === 90 ? "1,5 Min" : sec === 150 ? "2,5 Min" : "4 Min"}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-amber btn-lg"
            disabled={connectedPlayers.length < 3}
            onClick={() => {
              vibrate(40);
              send({ type: "start_game", game: "werwolf" });
            }}
          >
            {connectedPlayers.length < 3
              ? "Mind. 3 Spieler nötig"
              : "🐺 Werwolf starten"}
          </button>
        </div>
      )}

      {/* Couple Monopoly Config */}
      {selectedTab === "couple-monopoly" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="serif" style={{ margin: 0 }}>
            🥂 Herz &amp; Funke (Paare)
          </h2>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
            Wähle die Intensität eures Abends (stilvoll, romantisch &amp; sinnlich):
          </p>

          <div className="mode-select-grid">
            {(["playful", "romantic", "sensual"] as CoupleMode[]).map((m) => {
              const meta = COUPLE_MODES[m];
              return (
                <button
                  key={m}
                  className={`mode-select-card ${
                    state.selectedCoupleMode === m ? "selected" : ""
                  }`}
                  onClick={() => {
                    vibrate(20);
                    send({ type: "update_lobby_settings", coupleMode: m });
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                    <span>
                      {meta.emoji} {meta.name}
                    </span>
                    <span style={{ fontSize: "0.78rem", color: "#f9a8d4" }}>
                      {meta.badge}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "#cbd5e1" }}>
                    {meta.tagline}
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Spieldauer
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { label: "Kurz (12)", val: 12 },
                { label: "Klassik (16)", val: 16 },
                { label: "Endlos ∞", val: 0 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  className={`btn ${state.coupleMaxRounds === opt.val ? "btn-rose" : ""}`}
                  style={{ flex: 1, padding: "10px 6px", fontSize: "0.88rem" }}
                  onClick={() =>
                    send({ type: "update_lobby_settings", coupleMaxRounds: opt.val })
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-rose btn-lg"
            disabled={connectedPlayers.length < 2}
            onClick={() => {
              vibrate(40);
              send({ type: "start_game", game: "couple-monopoly" });
            }}
          >
            {connectedPlayers.length < 2
              ? "Zweites Handy verbinden"
              : "🥂 Herz & Funke starten"}
          </button>
        </div>
      )}

      {/* Player Roster */}
      <div className="glass-card" style={{ padding: 14 }}>
        <div style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 8 }}>
          Im Raum ({connectedPlayers.length} online)
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {state.players.map((p) => (
            <span
              key={p.id}
              className="pill"
              style={{ opacity: p.connected ? 1 : 0.45 }}
            >
              {p.avatar} {p.name} {p.isHost ? "👑" : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
