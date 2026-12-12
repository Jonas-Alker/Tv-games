import { useEffect, useState } from "react";
import { useRoomSocket } from "../lib/useRoomSocket";
import { vibrate } from "../lib/sound";
import { MobileLobby } from "./MobileLobby";
import { MobileMontagsmaler } from "./MobileMontagsmaler";
import { MobileWerwolf } from "./MobileWerwolf";
import { MobileMonopoly } from "./MobileMonopoly";
import { MobileCoupleMonopoly } from "./MobileCoupleMonopoly";

const AVATARS = [
  "🦊", "🐼", "🦁", "🐙", "🦄", "🐸",
  "😎", "🤠", "🧙", "🕵️", "🌹", "🔥",
];

export function MobileApp() {
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get("room")?.trim().toUpperCase() ?? "";

  const [roomInput, setRoomInput] = useState(
    urlRoom || sessionStorage.getItem("player_room_code") || ""
  );
  const [activeRoom, setActiveRoom] = useState<string | null>(
    urlRoom || sessionStorage.getItem("player_room_code") || null
  );
  const [nameInput, setNameInput] = useState(
    localStorage.getItem("tvgames_name") || ""
  );
  const [avatar, setAvatar] = useState(
    localStorage.getItem("tvgames_avatar") || AVATARS[0]
  );
  const [hasSubmittedJoin, setHasSubmittedJoin] = useState(false);

  const {
    connected,
    publicState,
    privateState,
    playerId,
    errorMsg,
    clearError,
    clockOffset,
    send,
  } = useRoomSocket(activeRoom, "player");

  // Keep phone screen awake while playing
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    if ("wakeLock" in navigator) {
      navigator.wakeLock
        .request("screen")
        .then((s) => {
          lock = s;
        })
        .catch(() => {});
    }
    return () => {
      lock?.release().catch(() => {});
    };
  }, []);

  // Send player_join once per WebSocket connection when ready
  useEffect(() => {
    if (!connected || !activeRoom || playerId) return;
    const savedId = sessionStorage.getItem(`tvgames_pid_${activeRoom}`);
    const savedName = localStorage.getItem("tvgames_name");
    const savedAvatar = localStorage.getItem("tvgames_avatar") || AVATARS[0];
    if ((savedId || hasSubmittedJoin) && savedName) {
      send({
        type: "player_join",
        name: savedName,
        avatar: savedAvatar,
        playerId: savedId || undefined,
      });
    }
  }, [connected, activeRoom, hasSubmittedJoin, playerId, send]);

  // Persist assigned playerId for reconnects
  useEffect(() => {
    if (playerId && activeRoom) {
      sessionStorage.setItem(`tvgames_pid_${activeRoom}`, playerId);
      sessionStorage.setItem("player_room_code", activeRoom);
    }
  }, [playerId, activeRoom]);

  // Clear stored session if kicked from lobby
  useEffect(() => {
    if (errorMsg?.includes("entfernt") && activeRoom) {
      sessionStorage.removeItem(`tvgames_pid_${activeRoom}`);
      setHasSubmittedJoin(false);
    }
  }, [errorMsg, activeRoom]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRoom = roomInput.trim().toUpperCase();
    const cleanName = nameInput.trim();
    if (cleanRoom.length < 4 || !cleanName) return;

    vibrate(35);
    localStorage.setItem("tvgames_name", cleanName);
    localStorage.setItem("tvgames_avatar", avatar);
    sessionStorage.setItem("player_room_code", cleanRoom);
    setHasSubmittedJoin(true);

    if (activeRoom !== cleanRoom) {
      setActiveRoom(cleanRoom);
    }
  };

  const me =
    publicState && playerId
      ? publicState.players.find((p) => p.id === playerId) ?? null
      : null;

  return (
    <div className="mobile-root">
      <header className="mobile-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800 }}>
          <span>📺</span>
          <span>TV Games</span>
          {activeRoom && (
            <span className="pill" style={{ padding: "3px 10px", fontSize: "0.78rem", color: "#fde047" }}>
              {activeRoom}
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {me && (
            <span style={{ fontSize: "0.9rem", fontWeight: 700 }}>
              {me.avatar} {me.name} {me.isHost ? "👑" : ""}
            </span>
          )}
          <span className={`status-dot ${connected ? "" : "offline"}`} />
        </div>
      </header>

      {!me || !publicState ? (
        <form
          onSubmit={handleJoinSubmit}
          className="glass-card"
          style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "2.8rem" }}>📱✨</div>
            <h2 style={{ margin: "6px 0 4px" }}>Mit TV verbinden</h2>
            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem" }}>
              Gib den 4-stelligen Raum-Code vom Fernseher ein und wähle deinen Namen.
            </p>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: 6 }}>
              RAUM-CODE
            </label>
            <input
              className="mobile-input"
              style={{ textTransform: "uppercase", letterSpacing: "0.22em", textAlign: "center", fontSize: "1.4rem" }}
              maxLength={8}
              placeholder="z. B. A7K2"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: 6 }}>
              DEIN NAME
            </label>
            <input
              className="mobile-input"
              maxLength={18}
              placeholder="Wie heißt du?"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: 8 }}>
              DEIN AVATAR
            </label>
            <div className="avatar-grid">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  className={`avatar-btn ${avatar === av ? "selected" : ""}`}
                  onClick={() => {
                    vibrate(15);
                    setAvatar(av);
                  }}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            🚀 Raum beitreten
          </button>

          <button
            type="button"
            className="btn"
            style={{ fontSize: "0.86rem", padding: "10px" }}
            onClick={() => {
              window.location.href = "/";
            }}
          >
            📺 Zur TV-Ansicht wechseln
          </button>
        </form>
      ) : publicState.activeGame === "lobby" ? (
        <MobileLobby state={publicState} me={me} send={send} />
      ) : publicState.activeGame === "montagsmaler" && publicState.montagsmaler ? (
        <MobileMontagsmaler
          game={publicState.montagsmaler}
          priv={privateState?.montagsmaler}
          me={me}
          players={publicState.players}
          clockOffset={clockOffset}
          send={send}
        />
      ) : publicState.activeGame === "werwolf" && publicState.werwolf ? (
        <MobileWerwolf
          game={publicState.werwolf}
          priv={privateState?.werwolf}
          me={me}
          players={publicState.players}
          clockOffset={clockOffset}
          send={send}
        />
      ) : publicState.activeGame === "monopoly" && publicState.monopoly ? (
        <MobileMonopoly
          game={publicState.monopoly}
          me={me}
          players={publicState.players}
          send={send}
        />
      ) : publicState.activeGame === "couple-monopoly" &&
        publicState.coupleMonopoly ? (
        <MobileCoupleMonopoly
          game={publicState.coupleMonopoly}
          me={me}
          players={publicState.players}
          clockOffset={clockOffset}
          send={send}
        />
      ) : null}

      {errorMsg && (
        <div className="error-toast" onClick={clearError}>
          <span>⚠️ {errorMsg}</span>
        </div>
      )}
    </div>
  );
}
