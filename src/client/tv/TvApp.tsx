import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DrawStroke } from "../../shared/protocol";
import { useRoomSocket } from "../lib/useRoomSocket";
import { sound } from "../lib/sound";
import { TvLobby } from "./TvLobby";
import { TvMontagsmaler } from "./TvMontagsmaler";
import { TvWerwolf } from "./TvWerwolf";
import { TvMonopoly } from "./TvMonopoly";
import { TvCoupleMonopoly } from "./TvCoupleMonopoly";

export function TvApp() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [drawVersion, setDrawVersion] = useState(0);

  const liveStrokesRef = useRef<DrawStroke[]>([]);

  // Create or restore a room code on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("room")?.trim().toUpperCase();
    const fromSession = sessionStorage.getItem("tv_room_code");

    if (fromUrl && /^[A-Z0-9]{4,8}$/.test(fromUrl)) {
      setRoomCode(fromUrl);
      sessionStorage.setItem("tv_room_code", fromUrl);
      return;
    }

    if (fromSession && /^[A-Z0-9]{4,8}$/.test(fromSession)) {
      setRoomCode(fromSession);
      return;
    }

    fetch("/api/rooms", { method: "POST" })
      .then((r) => r.json() as Promise<{ roomCode: string }>)
      .then((data) => {
        setRoomCode(data.roomCode);
        sessionStorage.setItem("tv_room_code", data.roomCode);
      })
      .catch(() => {
        const fallback = Math.random().toString(36).slice(2, 6).toUpperCase();
        setRoomCode(fallback);
      });
  }, []);

  const drawHandlers = useMemo(
    () => ({
      onStroke: (stroke: DrawStroke) => {
        liveStrokesRef.current = [...liveStrokesRef.current, stroke];
        setDrawVersion((v) => v + 1);
      },
      onClear: () => {
        liveStrokesRef.current = [];
        setDrawVersion((v) => v + 1);
      },
      onUndo: (strokeId: string) => {
        liveStrokesRef.current = liveStrokesRef.current.filter(
          (s) => s.id !== strokeId
        );
        setDrawVersion((v) => v + 1);
      },
    }),
    []
  );

  const { connected, publicState, errorMsg, clearError, clockOffset, send } =
    useRoomSocket(roomCode, "tv", drawHandlers);

  // Sync liveStrokesRef whenever a full state snapshot arrives (e.g. new turn or reconnect)
  useEffect(() => {
    if (publicState?.montagsmaler) {
      liveStrokesRef.current = publicState.montagsmaler.strokes;
      setDrawVersion((v) => v + 1);
    } else {
      liveStrokesRef.current = [];
    }
  }, [publicState?.montagsmaler?.strokes, publicState?.montagsmaler?.phase, publicState?.montagsmaler?.turnIndex]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      sound.enabled = next;
      return next;
    });
  }, []);

  const toggleVoice = useCallback(() => {
    setVoiceOn((prev) => {
      const next = !prev;
      sound.voiceEnabled = next;
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const createNewRoom = useCallback(() => {
    sessionStorage.removeItem("tv_room_code");
    fetch("/api/rooms", { method: "POST" })
      .then((r) => r.json() as Promise<{ roomCode: string }>)
      .then((data) => {
        setRoomCode(data.roomCode);
        sessionStorage.setItem("tv_room_code", data.roomCode);
      })
      .catch(() => {});
  }, []);

  const joinUrl = roomCode
    ? `${window.location.origin}/join?room=${roomCode}`
    : window.location.origin;

  let themeClass = "";
  if (publicState?.activeGame === "montagsmaler") {
    themeClass = "theme-montagsmaler";
  } else if (publicState?.activeGame === "werwolf") {
    const ph = publicState.werwolf?.phase ?? "";
    themeClass =
      ph === "day_discussion" || ph === "day_vote" || ph === "morning_reveal"
        ? "theme-werwolf-day"
        : "theme-werwolf";
  } else if (publicState?.activeGame === "monopoly") {
    themeClass = "theme-monopoly";
  } else if (publicState?.activeGame === "couple-monopoly") {
    themeClass = "theme-couple";
  }

  return (
    <div className={`tv-root ${themeClass}`}>
      <header className="tv-topbar">
        <div className="tv-brand">
          <div className="tv-brand-logo">📺</div>
          <div>
            <h1>TV Games</h1>
            <div className="tv-brand-sub">
              {publicState?.activeGame === "montagsmaler"
                ? "Montagsmaler · Live zeichnen & raten"
                : publicState?.activeGame === "werwolf"
                  ? "Werwolf · Automatischer TV-Moderator"
                  : publicState?.activeGame === "monopoly"
                    ? "Monopoly · Klassisches Wohnzimmer-Brettspiel"
                    : publicState?.activeGame === "couple-monopoly"
                      ? "Herz & Funke · Paar-Brettspiel"
                      : "Wohnzimmer Spieleabend · Fire TV + Handy"}
            </div>
          </div>
        </div>

        <div className="tv-topbar-right">
          {roomCode && (
            <div className="room-badge">
              <span className={`status-dot ${connected ? "" : "offline"}`} />
              <span style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
                RAUM
              </span>
              <span className="room-badge-code">{roomCode}</span>
            </div>
          )}

          {publicState && publicState.activeGame !== "lobby" && (
            <button
              className="btn"
              onClick={() => send({ type: "return_lobby" })}
            >
              🏠 Lobby
            </button>
          )}

          <button className="btn" onClick={toggleSound} title="Sound umschalten">
            {soundOn ? "🔊" : "🔇"}
          </button>

          {publicState?.activeGame === "werwolf" && (
            <button
              className="btn"
              onClick={toggleVoice}
              title="Vorlese-Stimme umschalten"
            >
              {voiceOn ? "🗣️ Stimme" : "🤫 Stumm"}
            </button>
          )}

          <button className="btn" onClick={toggleFullscreen} title="Vollbild">
            ⛶ Vollbild
          </button>

          <button
            className="btn"
            onClick={() => {
              window.location.href = roomCode ? `/join?room=${roomCode}` : "/join";
            }}
            title="Handy-Ansicht öffnen"
          >
            📱 Handy
          </button>

          {publicState?.activeGame === "lobby" && (
            <button className="btn" onClick={createNewRoom} title="Neuer Raumcode">
              🔄
            </button>
          )}
        </div>
      </header>

      {!publicState ? (
        <div
          style={{
            flex: 1,
            display: "grid",
            placeItems: "center",
            fontSize: "1.3rem",
            color: "var(--text-muted)",
          }}
        >
          Verbinde Wohnzimmer-Raum…
        </div>
      ) : publicState.activeGame === "lobby" ? (
        <TvLobby state={publicState} joinUrl={joinUrl} send={send} />
      ) : publicState.activeGame === "montagsmaler" && publicState.montagsmaler ? (
        <TvMontagsmaler
          game={publicState.montagsmaler}
          players={publicState.players}
          clockOffset={clockOffset}
          liveStrokesRef={liveStrokesRef}
          drawVersion={drawVersion}
          send={send}
        />
      ) : publicState.activeGame === "werwolf" && publicState.werwolf ? (
        <TvWerwolf
          game={publicState.werwolf}
          players={publicState.players}
          clockOffset={clockOffset}
          send={send}
        />
      ) : publicState.activeGame === "monopoly" && publicState.monopoly ? (
        <TvMonopoly
          game={publicState.monopoly}
          players={publicState.players}
          send={send}
        />
      ) : publicState.activeGame === "couple-monopoly" &&
        publicState.coupleMonopoly ? (
        <TvCoupleMonopoly
          game={publicState.coupleMonopoly}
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
