import { useEffect, useRef } from "react";
import { WERWOLF_ROLES } from "../../shared/data/werwolf";
import type {
  ClientMessage,
  Player,
  WerwolfPublicState,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { sound } from "../lib/sound";

interface TvWerwolfProps {
  game: WerwolfPublicState;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

export function TvWerwolf({ game, players, clockOffset, send }: TvWerwolfProps) {
  const secondsLeft = useCountdown(game.phaseEndsAt, clockOffset);
  const lastAnnouncedKey = useRef("");

  // Trigger audio cues & optional German voice narrator on phase transitions
  useEffect(() => {
    const key = `${game.dayNumber}-${game.phase}-${game.narratorTitle}`;
    if (key === lastAnnouncedKey.current) return;
    lastAnnouncedKey.current = key;

    if (game.soundCue === "night") sound.playNight();
    else if (game.soundCue === "wolf") sound.playWolf();
    else if (game.soundCue === "morning") sound.playMorning();
    else if (game.soundCue === "death") sound.playDeath();
    else if (game.soundCue === "victory") sound.playVictory();

    const cleanTitle = game.narratorTitle.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "");
    const cleanText = game.narratorText.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "");
    sound.speakGerman(`${cleanTitle}. ${cleanText}`);
  }, [game.dayNumber, game.phase, game.narratorTitle, game.narratorText, game.soundCue]);

  const isNight = game.phase.startsWith("night_");

  return (
    <div className="ww-tv-stage">
      {/* Automated Moderator Banner */}
      <section className="glass-card ww-narrator-banner">
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          <span className="pill">
            {isNight ? `🌙 Nacht ${game.dayNumber}` : `☀️ Tag ${game.dayNumber}`}
          </span>
          <span className="pill">
            Lebend: {game.aliveIds.length} / {players.length}
          </span>
          {game.phaseEndsAt > 0 && (
            <span className="pill" style={{ color: "#fde047", borderColor: "rgba(253,224,71,0.4)" }}>
              ⏱ {secondsLeft}s
            </span>
          )}
        </div>

        <h2>{game.winner ? "Das Spiel ist entschieden!" : game.narratorTitle}</h2>
        <p>{game.winner ? game.winnerText : game.narratorText}</p>

        {game.phase === "day_discussion" && (
          <button
            className="btn btn-amber"
            onClick={() => send({ type: "ww_start_vote" })}
          >
            ⚖️ Abstimmung jetzt starten
          </button>
        )}

        {game.phase === "game_over" && (
          <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
            <button
              className="btn btn-amber"
              onClick={() => send({ type: "start_game", game: "werwolf" })}
            >
              🔄 Neue Runde Werwolf
            </button>
            <button
              className="btn"
              onClick={() => send({ type: "return_lobby" })}
            >
              Zurück zur Lobby
            </button>
          </div>
        )}
      </section>

      {/* Village Roster */}
      <section className="ww-players-grid">
        {players.map((p) => {
          const isAlive = game.aliveIds.includes(p.id);
          const revealedRoleId = game.revealedRoles[p.id];
          const revealedMeta = revealedRoleId ? WERWOLF_ROLES[revealedRoleId] : null;
          const isReady = game.phase === "role_reveal" && game.readyIds.includes(p.id);
          const votesAgainst = game.voteCounts[p.id] ?? 0;
          const hasVoted = Boolean(game.votes[p.id]);
          const isLover = game.loversRevealed?.includes(p.id);

          return (
            <div
              key={p.id}
              className={`ww-player-card ${!isAlive ? "dead" : ""} ${
                isReady ? "ready" : ""
              } ${votesAgainst > 0 && (game.phase === "day_vote" || game.phase === "vote_result") ? "voted-hot" : ""}`}
            >
              <div style={{ fontSize: "2.6rem" }}>{isAlive ? p.avatar : "💀"}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                {p.name} {isLover ? "💘" : ""}
              </div>

              {game.phase === "role_reveal" && (
                <span className="pill" style={{ fontSize: "0.82rem" }}>
                  {isReady ? "✅ Bereit" : "👀 Schaut aufs Handy…"}
                </span>
              )}

              {game.phase === "day_vote" && isAlive && (
                <span className="pill" style={{ fontSize: "0.82rem" }}>
                  {hasVoted ? "🗳️ Abgestimmt" : "⏳ Wählt…"}
                </span>
              )}

              {(game.phase === "day_vote" || game.phase === "vote_result") && votesAgainst > 0 && (
                <span
                  className="pill"
                  style={{ background: "rgba(245,158,11,0.25)", borderColor: "#f59e0b" }}
                >
                  🔥 {votesAgainst} {votesAgainst === 1 ? "Stimme" : "Stimmen"}
                </span>
              )}

              {revealedMeta && (
                <span
                  className="pill"
                  style={{
                    borderColor: revealedMeta.color,
                    background: `${revealedMeta.color}28`,
                  }}
                >
                  {revealedMeta.emoji} {revealedMeta.name}
                </span>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
