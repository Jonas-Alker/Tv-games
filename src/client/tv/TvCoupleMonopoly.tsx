import { useEffect, useRef } from "react";
import { COUPLE_BOARD, COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { useAnimatedBoardPositions } from "../lib/useAnimatedBoardPositions";
import { sound } from "../lib/sound";
import { Dice3D } from "../components/Dice3D";
import { BoardPawns3D } from "../components/BoardPawns3D";

interface TvCoupleMonopolyProps {
  game: CoupleMonopolyPublicState;
  players: Player[];
  clockOffset: number;
  send: (msg: ClientMessage) => void;
}

function getGridPosition(index: number): { gridColumn: number; gridRow: number } {
  if (index <= 5) return { gridColumn: index + 1, gridRow: 6 };
  if (index <= 10) return { gridColumn: 6, gridRow: 6 - (index - 5) };
  if (index <= 15) return { gridColumn: 6 - (index - 10), gridRow: 1 };
  return { gridColumn: 1, gridRow: index - 14 };
}

function formatChapterLabel(
  round: number,
  maxRounds: number
): { text: string; isFinalCountdown: boolean } {
  if (maxRounds <= 0) {
    return { text: `Kapitel ${round}`, isFinalCountdown: false };
  }
  const remaining = maxRounds - round + 1;
  if (remaining <= 1) {
    return { text: "🔥 Letztes Kapitel!", isFinalCountdown: true };
  }
  if (remaining <= 5) {
    return { text: `⏳ Finale: noch ${remaining} Kapitel`, isFinalCountdown: true };
  }
  return { text: `Kapitel ${round} / ${maxRounds}`, isFinalCountdown: false };
}

export function TvCoupleMonopoly({
  game,
  players,
  clockOffset,
  send,
}: TvCoupleMonopolyProps) {
  const modeMeta = COUPLE_MODES[game.mode];
  const cardTimerLeft = useCountdown(game.activeCard?.timerEndsAt, clockOffset);
  const lastLogHead = useRef("");

  const { displayPositions, hoppingIds, trailIndices } =
    useAnimatedBoardPositions(game.positions, COUPLE_BOARD.length);

  const p0 = players.find((p) => p.id === game.playerIds[0]);
  const p1 = players.find((p) => p.id === game.playerIds[1]);
  const activePlayerId = game.playerIds[game.currentTurnIndex];
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const activeAlias =
    game.aliases[activePlayerId] || activePlayer?.name || "Spieler";
  const activePos = displayPositions[activePlayerId] ?? game.positions[activePlayerId] ?? 0;
  const landedField = COUPLE_BOARD[game.positions[activePlayerId] ?? 0];
  const chapterBadge = formatChapterLabel(game.round, game.maxRounds);

  useEffect(() => {
    const head = game.log[0] ?? "";
    if (!head || head === lastLogHead.current) return;
    lastLogHead.current = head;
    if (game.soundCue === "dice") sound.playDice();
    else if (game.soundCue === "buy") sound.playBuy();
    else if (game.soundCue === "card") sound.playCard();
    else if (game.soundCue === "heart") sound.playHeart();
    else if (game.soundCue === "victory") sound.playVictory();
  }, [game.log, game.soundCue]);

  const bondPct = Math.min(100, Math.round((game.bondPoints / 140) * 100));
  const rollKey = `${game.round}-${game.currentTurnIndex}-${game.lastDice?.join(",") ?? ""}-${game.log[0] ?? ""}`;

  return (
    <div className="cm-tv-layout">
      {/* Ambient floating candlelight embers */}
      <div className="ambient-embers" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={`ember ember-${i % 6}`} />
        ))}
      </div>

      {/* 3D Tilted Luxury Velvet & Rose-Gold Tabletop */}
      <div className="board3d-stage couple-tabletop">
        <div className="board3d-plane cm-board-3d">
          <div className="cm-board-wrapper">
            {COUPLE_BOARD.map((field) => {
              const gridPos = getGridPosition(field.index);
              const own = game.ownership[field.index];
              const ownerPlayer = own
                ? players.find((p) => p.id === own.ownerId)
                : undefined;
              const isCorner =
                field.index === 0 ||
                field.index === 5 ||
                field.index === 10 ||
                field.index === 15;
              const isLanding =
                activePos === field.index && game.phase !== "story_setup";
              const isTrail = trailIndices.includes(field.index);

              return (
                <div
                  key={field.index}
                  className={`cm-field ${isCorner ? "corner" : ""} ${
                    isLanding ? "active-landing" : ""
                  } ${isTrail ? "hop-trail" : ""} ${
                    own?.level === 2 ? "upgraded-shimmer" : ""
                  }`}
                  style={{
                    ...gridPos,
                    borderColor: ownerPlayer
                      ? `${ownerPlayer.color}aa`
                      : undefined,
                  }}
                >
                  {field.groupColor && (
                    <div
                      className="cm-field-bar"
                      style={{
                        background: `linear-gradient(90deg, ${field.groupColor}, ${field.groupColor}cc)`,
                        boxShadow: `0 0 10px ${field.groupColor}66`,
                      }}
                    />
                  )}

                  {ownerPlayer && own && (
                    <div
                      className="cm-owner-ribbon"
                      style={{ background: ownerPlayer.color }}
                    >
                      {ownerPlayer.avatar} {own.level === 2 ? "★★" : "★"}
                    </div>
                  )}

                  <div className="cm-field-emoji">{field.emoji}</div>
                  <div className="cm-field-name">{field.name}</div>

                  <div className="cm-field-footer">
                    {field.price ? (
                      <span className="cm-field-price">{field.price} ♥</span>
                    ) : (
                      <span
                        className="cm-field-price"
                        style={{ color: "#f9a8d4" }}
                      >
                        {field.kind === "start" ? "+60 ♥" : "Event"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Central Romantic Story Stage */}
            <div className="cm-center-stage">
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  flexWrap: "wrap",
                  justifyContent: "center",
                }}
              >
                <span
                  className="pill"
                  style={{
                    background: `${modeMeta.accent}2e`,
                    borderColor: modeMeta.accent,
                    color: "#ffe4e6",
                  }}
                >
                  {modeMeta.emoji} {modeMeta.name}
                </span>
                <span
                  className="pill"
                  style={
                    chapterBadge.isFinalCountdown
                      ? {
                          background: "rgba(245, 158, 11, 0.25)",
                          borderColor: "#f59e0b",
                          color: "#fde68a",
                        }
                      : undefined
                  }
                >
                  {chapterBadge.text}
                </span>
              </div>

              {/* STORY INTRO / ALIAS SETUP */}
              {game.phase === "story_setup" ? (
                <div className="cm-active-card card-flip-in" style={{ gap: 11 }}>
                  <div style={{ fontSize: "2.4rem" }}>{game.story.emoji}</div>
                  <h2 className="serif" style={{ margin: 0, fontSize: "1.8rem" }}>
                    {game.story.title}
                  </h2>
                  <p className="cm-card-prompt" style={{ fontSize: "1rem" }}>
                    {game.story.premise}
                  </p>

                  <div className="cm-mini-rules-grid">
                    <div>
                      🎲 <strong>Spots kaufen:</strong> Mit ♥ Funken sichern (Partner erhält 🃏 Wildcard).
                    </div>
                    <div>
                      🔥 <strong>Partner-Spot:</strong> 💎 Sicher, 🌹 Flirt oder 🔥 Mutig (0 ♥!).
                    </div>
                    <div>
                      🎟️ <strong>Kein Druck:</strong> 2 Komfort-Joker zum Überspringen oder gegen ♥ kneifen.
                    </div>
                    <div>
                      👑 <strong>Zwei Kronen:</strong> Gold-Krone (♥) &amp; Knister-Krone (🔥).
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 12,
                      flexWrap: "wrap",
                      justifyContent: "center",
                    }}
                  >
                    {[p0, p1].map((pl) => {
                      if (!pl) return null;
                      const ready = game.readyIds.includes(pl.id);
                      return (
                        <span
                          key={pl.id}
                          className="pill"
                          style={{
                            borderColor: ready ? "#10b981" : "#f472b6",
                            background: ready
                              ? "rgba(16, 185, 129, 0.22)"
                              : "rgba(255,255,255,0.08)",
                          }}
                        >
                          {pl.avatar} {pl.name} als „{game.aliases[pl.id] || pl.name}“{" "}
                          {ready ? "✅" : "⏳"}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ) : game.phase === "game_over" ? (
                <div className="cm-active-card card-flip-in">
                  <div style={{ fontSize: "3rem" }}>👑🥂🔥</div>
                  <h2 className="serif" style={{ margin: 0, fontSize: "2rem" }}>
                    Finale von „{game.story.title}“
                  </h2>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                      width: "100%",
                    }}
                  >
                    <div className="crown-result-box gold">
                      <div className="crown-result-label">👑 GOLD-KRONE (VERMÖGEN)</div>
                      <div className="crown-result-name">
                        {game.greedyCrownIds
                          .map((id) => players.find((p) => p.id === id)?.name)
                          .join(" & ")}
                      </div>
                    </div>
                    <div className="crown-result-box rose">
                      <div className="crown-result-label">🔥 KNISTER-KRONE</div>
                      <div className="crown-result-name">
                        {game.passionateCrownIds.length > 0
                          ? game.passionateCrownIds
                              .map((id) => players.find((p) => p.id === id)?.name)
                              .join(" & ")
                          : "Noch offen"}
                      </div>
                    </div>
                  </div>
                  <p style={{ margin: "4px 0 0", color: "#fbcfe8" }}>
                    Gemeinsame Nähe: <strong>{game.bondPoints} Punkte</strong> 💞
                  </p>
                  <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                    <button
                      className="btn btn-rose"
                      onClick={() =>
                        send({ type: "start_game", game: "couple-monopoly" })
                      }
                    >
                      Neue Story starten
                    </button>
                    <button
                      className="btn"
                      onClick={() => send({ type: "return_lobby" })}
                    >
                      Zur Lobby
                    </button>
                  </div>
                </div>
              ) : game.activeCard ? (
                <div
                  key={game.activeCard.id}
                  className="cm-active-card card-flip-in"
                >
                  <span
                    className="pill"
                    style={{ borderColor: "#f472b6", color: "#fbcfe8" }}
                  >
                    {game.activeCard.subtitle}
                  </span>
                  <h2 className="serif" style={{ margin: 0, fontSize: "1.75rem" }}>
                    {game.activeCard.title}
                  </h2>
                  <p className="cm-card-prompt">{game.activeCard.prompt}</p>

                  {game.phase === "rent_or_dare" && (
                    <div className="cm-tier-preview-row">
                      <div className="cm-tier-pill">
                        <span>💎 Sicher</span>
                        <small>-{game.activeCard.baseCost} ♥</small>
                      </div>
                      <div className="cm-tier-pill flirt">
                        <span>🌹 Flirt</span>
                        <small>
                          -{game.activeCard.teaseCost} ♥ · +{game.activeCard.teaseHeat} 🔥
                        </small>
                      </div>
                      <div className="cm-tier-pill bold">
                        <span>🔥 Mutig</span>
                        <small>0 ♥ · +{game.activeCard.boldHeat} 🔥</small>
                      </div>
                    </div>
                  )}

                  {game.phase === "card_active" && game.activeCard.timerSec && (
                    <div className="cm-timer-badge">
                      ⏱{" "}
                      {game.activeCard.timerEndsAt
                        ? cardTimerLeft > 0
                          ? `${cardTimerLeft}s`
                          : "Zeit um! ♥"
                        : `${game.activeCard.timerSec}s Timer bereit`}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div
                    style={{
                      fontSize: "0.95rem",
                      color: "#f9a8d4",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {game.story.emoji} {game.story.title.toUpperCase()}
                  </div>

                  <Dice3D
                    values={game.lastDice ?? [3, 2]}
                    rollKey={rollKey}
                    variant="romantic"
                  />

                  <div className="stage-turn-callout">
                    {game.phase === "rolling" && (
                      <>
                        <span
                          className="turn-avatar-badge"
                          style={{ background: activePlayer?.color }}
                        >
                          {activePlayer?.avatar}
                        </span>
                        <span>
                          <strong>{activeAlias}</strong> ist dran – würfle am Handy!
                        </span>
                      </>
                    )}
                    {game.phase === "buy_or_pass" && (
                      <>
                        <span
                          className="turn-avatar-badge"
                          style={{ background: activePlayer?.color }}
                        >
                          {activePlayer?.avatar}
                        </span>
                        <span>
                          Landet auf <strong>{landedField.emoji} {landedField.name}</strong> – Beanspruchen?
                        </span>
                      </>
                    )}
                  </div>

                  {game.extraTurnPending && (
                    <span
                      className="pill"
                      style={{ borderColor: "#f59e0b", color: "#fde047" }}
                    >
                      ⚡ Extrazug aktiv!
                    </span>
                  )}
                </>
              )}
            </div>

            {/* FLOATING 3D UPRIGHT PAWNS LAYER */}
            <BoardPawns3D
              gridSize={6}
              getGridPosition={getGridPosition}
              playerIds={game.playerIds}
              players={players}
              positions={displayPositions}
              activePlayerId={activePlayerId}
              hoppingIds={hoppingIds}
              aliases={game.aliases}
            />
          </div>
        </div>
      </div>

      {/* Right Sidebar: Couple Profiles + Exact Location + Crowns + Bond Meter */}
      <aside className="cm-sidebar">
        {[p0, p1].map((pl, idx) => {
          if (!pl) return null;
          const isTurn =
            game.currentTurnIndex === idx &&
            game.phase !== "game_over" &&
            game.phase !== "story_setup";
          const ownedCount = Object.values(game.ownership).filter(
            (o) => o.ownerId === pl.id
          ).length;
          const wcCount = game.wildcards.filter(
            (w) => w.ownerId === pl.id && !w.used
          ).length;
          const hasGreedy = game.greedyCrownIds.includes(pl.id);
          const hasPassion = game.passionateCrownIds.includes(pl.id);
          const alias = game.aliases[pl.id];
          const standingField =
            COUPLE_BOARD[displayPositions[pl.id] ?? game.positions[pl.id] ?? 0];

          return (
            <div
              key={pl.id}
              className={`glass-card cm-player-panel ${isTurn ? "current-turn" : ""}`}
              style={{
                borderColor: isTurn ? pl.color : "rgba(255,255,255,0.12)",
                boxShadow: isTurn ? `0 0 28px ${pl.color}44` : undefined,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    className="sidebar-pawn-badge"
                    style={{ background: pl.color }}
                  >
                    {pl.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "1.18rem" }}>
                      {pl.name} {hasGreedy ? "👑" : ""} {hasPassion ? "🔥" : ""}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#f9a8d4" }}>
                      {alias && alias !== pl.name ? `„${alias}“` : ""}{" "}
                      {isTurn ? "· AM ZUG ✨" : ""}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: "1.35rem",
                      fontWeight: 900,
                      color: "#fda4af",
                    }}
                  >
                    {game.sparks[pl.id] ?? 0} ♥
                  </div>
                  <div
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      color: "#fb923c",
                    }}
                  >
                    {game.heat[pl.id] ?? 0} 🔥
                  </div>
                </div>
              </div>

              {/* Explicit Current Field Pill so location is ALWAYS crystal clear! */}
              <div className="player-location-pill">
                <span>📍 Steht auf:</span>
                <strong>
                  {standingField.emoji} {standingField.name}
                </strong>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  fontSize: "0.82rem",
                  color: "#cbd5e1",
                  flexWrap: "wrap",
                }}
              >
                <span>🏠 {ownedCount} Orte</span>
                <span>🃏 {wcCount} Wildcards</span>
                <span>🎟️ {game.freePasses?.[pl.id] ?? 0} Joker</span>
              </div>
            </div>
          );
        })}

        {/* Shared Bond Meter */}
        <div className="glass-card" style={{ padding: "14px 18px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
              fontWeight: 700,
              fontSize: "0.95rem",
            }}
          >
            <span>💞 Gemeinsame Nähe</span>
            <span style={{ color: "#f9a8d4" }}>{game.bondPoints} Pkt.</span>
          </div>
          <div className="cm-bond-bar-track">
            <div className="cm-bond-bar-fill" style={{ width: `${bondPct}%` }} />
          </div>
          <div
            style={{
              marginTop: 7,
              fontSize: "0.76rem",
              color: "var(--text-muted)",
            }}
          >
            👑 Gold-Krone = Vermögen · 🔥 Knister-Krone = Leidenschaft
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-card cm-log-box">
          <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "#f9a8d4" }}>
            Kapitel-Verlauf
          </div>
          {game.log.map((entry, idx) => (
            <div key={idx} className="cm-log-item">
              {entry}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
