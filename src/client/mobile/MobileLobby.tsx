import { useEffect, useState } from "react";
import { COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMode,
  PlayableGameId,
  Player,
  RoomPublicState,
} from "../../shared/protocol";
import { vibrate } from "../lib/sound";

interface MobileLobbyProps {
  state: RoomPublicState;
  me: Player;
  send: (msg: ClientMessage) => void;
}

const GAME_LABELS: Record<PlayableGameId, { title: string; emoji: string; min: number }> = {
  montagsmaler: { title: "Montagsmaler", emoji: "🎨", min: 2 },
  werwolf: { title: "Werwolf", emoji: "🐺", min: 3 },
  monopoly: { title: "Monopoly", emoji: "🎩", min: 2 },
  "couple-monopoly": { title: "Herz & Funke", emoji: "🥂", min: 2 },
};

export function MobileLobby({ state, me, send }: MobileLobbyProps) {
  const [selectedTab, setSelectedTab] = useState<PlayableGameId>(
    state.selectedLobbyGame ?? "monopoly"
  );

  // Follow TV selection automatically when TV picks a game!
  useEffect(() => {
    if (state.selectedLobbyGame) {
      setSelectedTab(state.selectedLobbyGame);
    }
  }, [state.selectedLobbyGame]);

  const connectedPlayers = state.players.filter((p) => p.connected);
  const queuedMeta = state.selectedLobbyGame
    ? GAME_LABELS[state.selectedLobbyGame]
    : null;

  if (!me.isHost) {
    return (
      <div className="glass-card" style={{ padding: 22, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: "3.2rem" }}>{queuedMeta ? queuedMeta.emoji : me.avatar}</div>
        <h2 style={{ margin: 0 }}>
          {queuedMeta ? `Bereit für ${queuedMeta.title}!` : `Willkommen, ${me.name}!`}
        </h2>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          {queuedMeta
            ? `Du bist im Warteraum. Sobald genug Spieler da sind, kann am TV gestartet werden!`
            : `Du bist mit dem TV verbunden. Wähle am TV ein Spiel aus oder warte auf den Start!`}
        </p>
        <div className="pill" style={{ alignSelf: "center" }}>
          👥 {connectedPlayers.length} Spieler im Raum
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="glass-card" style={{ padding: 14 }}>
        <div style={{ fontSize: "0.82rem", color: "#fde047", fontWeight: 700, marginBottom: 10 }}>
          👑 HOST-STEUERUNG (ODER DIREKT AM TV PER D-PAD)
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
          {(["montagsmaler", "werwolf", "monopoly", "couple-monopoly"] as PlayableGameId[]).map(
            (gid) => {
              const info = GAME_LABELS[gid];
              const active = selectedTab === gid;
              const cls =
                gid === "montagsmaler"
                  ? "btn-primary"
                  : gid === "werwolf"
                    ? "btn-amber"
                    : gid === "monopoly"
                      ? "btn-emerald"
                      : "btn-rose";
              return (
                <button
                  key={gid}
                  className={`btn ${active ? cls : ""}`}
                  style={{ padding: "10px 4px", fontSize: "0.76rem", flexDirection: "column", gap: 4 }}
                  onClick={() => {
                    setSelectedTab(gid);
                    send({ type: "select_lobby_game", game: gid });
                  }}
                >
                  <span style={{ fontSize: "1.35rem" }}>{info.emoji}</span>
                  <span>{gid === "couple-monopoly" ? "Paare" : gid === "montagsmaler" ? "Maler" : info.title}</span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Montagsmaler */}
      {selectedTab === "montagsmaler" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0 }}>🎨 Montagsmaler</h2>
          <div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Runden pro Spieler
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3].map((r) => (
                <button
                  key={r}
                  className={`btn ${state.montagsmalerRounds === r ? "btn-primary" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() => send({ type: "update_lobby_settings", montagsmalerRounds: r })}
                >
                  {r}×
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Zeit pro Begriff
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[60, 75, 90].map((sec) => (
                <button
                  key={sec}
                  className={`btn ${state.montagsmalerDuration === sec ? "btn-primary" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() => send({ type: "update_lobby_settings", montagsmalerDuration: sec })}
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
            {connectedPlayers.length < 2 ? "Mind. 2 Spieler nötig" : "🎨 Montagsmaler starten"}
          </button>
        </div>
      )}

      {/* Werwolf */}
      {selectedTab === "werwolf" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0 }}>🐺 Werwolf</h2>
          <div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Diskussionszeit pro Tag
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[90, 150, 240].map((sec) => (
                <button
                  key={sec}
                  className={`btn ${state.werwolfDiscussionSec === sec ? "btn-amber" : ""}`}
                  style={{ flex: 1, padding: "10px" }}
                  onClick={() => send({ type: "update_lobby_settings", werwolfDiscussionSec: sec })}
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
            {connectedPlayers.length < 3 ? "Mind. 3 Spieler nötig" : "🐺 Werwolf starten"}
          </button>
        </div>
      )}

      {/* Classic Monopoly */}
      {selectedTab === "monopoly" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0 }}>🎩 Monopoly (Klassisch)</h2>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
            24 klassische deutsche Straßen von Badstraße bis Schlossallee, 1.500 € Startgeld,
            Häuser &amp; Hotels, Ereigniskarten, Pasch-Regel und Gefängnis!
          </p>
          <button
            className="btn btn-emerald btn-lg"
            disabled={connectedPlayers.length < 2}
            onClick={() => {
              vibrate(40);
              send({ type: "start_game", game: "monopoly" });
            }}
          >
            {connectedPlayers.length < 2 ? "Mind. 2 Spieler nötig" : "🎩 Monopoly starten"}
          </button>
        </div>
      )}

      {/* Couple Monopoly */}
      {selectedTab === "couple-monopoly" && (
        <div className="glass-card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 className="serif" style={{ margin: 0 }}>
            🥂 Herz &amp; Funke (Paare)
          </h2>
          <div className="mode-select-grid">
            {(["playful", "romantic", "sensual"] as CoupleMode[]).map((m) => {
              const meta = COUPLE_MODES[m];
              return (
                <button
                  key={m}
                  className={`mode-select-card ${state.selectedCoupleMode === m ? "selected" : ""}`}
                  onClick={() => {
                    vibrate(20);
                    send({ type: "update_lobby_settings", coupleMode: m });
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                    <span>
                      {meta.emoji} {meta.name}
                    </span>
                    <span style={{ fontSize: "0.76rem", color: "#f9a8d4" }}>{meta.badge}</span>
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>{meta.tagline}</div>
                </button>
              );
            })}
          </div>
          <div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Kapitel-Anzahl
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
                  style={{ flex: 1, padding: "10px 6px", fontSize: "0.86rem" }}
                  onClick={() => send({ type: "update_lobby_settings", coupleMaxRounds: opt.val })}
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
            {connectedPlayers.length < 2 ? "Zweites Handy verbinden" : "🥂 Herz & Funke starten"}
          </button>
        </div>
      )}

      {/* Player Roster with Host Kick Controls */}
      <div className="glass-card" style={{ padding: 14 }}>
        <div style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 8 }}>
          Im Raum ({connectedPlayers.length} online) – tippe auf ✕ zum Rauswerfen
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {state.players.map((p) => (
            <span key={p.id} className="pill" style={{ opacity: p.connected ? 1 : 0.55 }}>
              {p.avatar} {p.name} {p.isHost ? "👑" : ""}
              {p.id !== me.id && (
                <button
                  className="kick-btn"
                  title={`${p.name} rauswerfen`}
                  onClick={() => {
                    vibrate(25);
                    send({ type: "kick_player", targetId: p.id });
                  }}
                >
                  ✕
                </button>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
