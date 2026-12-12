import { useEffect, useRef } from "react";
import { COUPLE_BOARD, COUPLE_MODES } from "../../shared/data/couple-monopoly";
import type {
  ClientMessage,
  CoupleMonopolyPublicState,
  Player,
} from "../../shared/protocol";
import { useCountdown } from "../lib/useRoomSocket";
import { sound } from "../lib/sound";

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

function formatChapterLabel(round: number, maxRounds: number): { text: string; isFinalCountdown: boolean } {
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

  const p0 = players.find((p) => p.id === game.playerIds[0]);
  const p1 = players.find((p) => p.id === game.playerIds[1]);
  const activePlayerId = game.playerIds[game.currentTurnIndex];
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const activeAlias = game.aliases[activePlayerId] || activePlayer?.name || "Spieler";
  const activePos = game.positions[activePlayerId] ?? 0;
  const landedField = COUPLE_BOARD[activePos];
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

  return (
    <div className="cm-tv-layout">
      {/* 20-Field Perimeter Board */}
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
            activePos === field.index &&
            game.phase !== "rolling" &&
            game.phase !== "story_setup";

          const tokensHere = game.playerIds.filter(
            (id) => (game.positions[id] ?? 0) === field.index
          );

          return (
            <div
              key={field.index}
              className={`cm-field ${isCorner ? "corner" : ""} ${
                isLanding ? "active-landing" : ""
              }`}
              style={gridPos}
            >
              {field.groupColor && (
                <div
                  className="cm-field-bar"
                  style={{ background: field.groupColor }}
                />
              )}

              {ownerPlayer && own && (
                <div
                  className="cm-owner-dot"
                  style={{ background: ownerPlayer.color }}
                >
                  {ownerPlayer.avatar} {own.level === 2 ? "★★" : "★"}
                </div>
              )}

              <div className="cm-field-emoji">{field.emoji}</div>
              <div className="cm-field-name">{field.name}</div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                }}
              >
                {field.price ? (
                  <span className="cm-field-price">{field.price} ♥</span>
                ) : (
                  <span className="cm-field-price" style={{ color: "#f9a8d4" }}>
                    {field.kind === "start" ? "+60 ♥" : "Event"}
                  </span>
                )}

                {tokensHere.length > 0 && (
                  <div className="cm-tokens">
                    {tokensHere.map((pid) => {
                      const pl = players.find((p) => p.id === pid);
                      return (
                        <div
                          key={pid}
                          className="cm-token"
                          style={{ background: pl?.color ?? "#ec4899" }}
                        >
                          {pl?.avatar ?? "♥"}
                        </div>
                      );
                    })}
                  </div>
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
                background: `${modeMeta.accent}28`,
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

          {/* STORY INTRO / ALIAS SETUP + QUICK RULES */}
          {game.phase === "story_setup" ? (
            <div className="cm-active-card" style={{ gap: 12 }}>
              <div style={{ fontSize: "2.4rem" }}>{game.story.emoji}</div>
              <h2 className="serif" style={{ margin: 0, fontSize: "1.85rem" }}>
                {game.story.title}
              </h2>
              <p className="cm-card-prompt" style={{ fontSize: "1.02rem" }}>
                {game.story.premise}
              </p>

              <div
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 16px",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(244,114,182,0.3)",
                  fontSize: "0.88rem",
                  color: "#f1f5f9",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "6px 14px",
                }}
              >
                <div>🎲 <strong>Spots kaufen:</strong> Mit ♥ Funken sichern (Partner erhält 🃏 Wildcard).</div>
                <div>🔥 <strong>Partner-Spot:</strong> Wähle 💎 Sicher, 🌹 Flirt oder 🔥 Mutig (0 ♥!).</div>
                <div>🎟️ <strong>Kein Druck:</strong> 2 Komfort-Joker zum Überspringen oder gegen ♥ kneifen.</div>
                <div>👑 <strong>Zwei Kronen:</strong> Gold-Krone (♥ Vermögen) &amp; Knister-Krone (🔥).</div>
              </div>

              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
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
              <div style={{ fontSize: "0.9rem", color: "#f9a8d4" }}>
                Wählt auf eurem Handy euren Decknamen &amp; tippt auf „Bereit“!
              </div>
            </div>
          ) : game.phase === "game_over" ? (
            <div className="cm-active-card">
              <div style={{ fontSize: "3rem" }}>👑🥂🔥</div>
              <h2 className="serif" style={{ margin: 0, fontSize: "2.1rem" }}>
                Finale von „{game.story.title}“
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  width: "100%",
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    padding: 14,
                    borderRadius: 16,
                    background: "rgba(250, 204, 21, 0.16)",
                    border: "1px solid rgba(250, 204, 21, 0.45)",
                  }}
                >
                  <div style={{ fontSize: "0.86rem", color: "#fde047", fontWeight: 700 }}>
                    👑 GOLD-KRONE (VERMÖGEN)
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, marginTop: 4 }}>
                    {game.greedyCrownIds
                      .map((id) => players.find((p) => p.id === id)?.name)
                      .join(" & ")}
                  </div>
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 16,
                    background: "rgba(236, 72, 153, 0.2)",
                    border: "1px solid rgba(236, 72, 153, 0.55)",
                  }}
                >
                  <div style={{ fontSize: "0.86rem", color: "#f9a8d4", fontWeight: 700 }}>
                    🔥 KNISTER-KRONE (LEIDENSCHAFT)
                  </div>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, marginTop: 4 }}>
                    {game.passionateCrownIds.length > 0
                      ? game.passionateCrownIds
                          .map((id) => players.find((p) => p.id === id)?.name)
                          .join(" & ")
                      : "Noch unentschieden"}
                  </div>
                </div>
              </div>
              <p style={{ margin: "4px 0 0", color: "#fbcfe8" }}>
                Gemeinsame Nähe: <strong>{game.bondPoints} Punkte</strong> 💞
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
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
            <div className="cm-active-card">
              <span
                className="pill"
                style={{ borderColor: "#f472b6", color: "#fbcfe8" }}
              >
                {game.activeCard.subtitle}
              </span>
              <h2 className="serif" style={{ margin: 0, fontSize: "1.8rem" }}>
                {game.activeCard.title}
              </h2>
              <p className="cm-card-prompt">{game.activeCard.prompt}</p>

              {/* 3-Tier Cover Preview on TV */}
              {game.phase === "rent_or_dare" && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 10,
                    width: "100%",
                    marginTop: 6,
                  }}
                >
                  <div className="pill" style={{ flexDirection: "column", padding: "10px 8px", borderRadius: 14 }}>
                    <span>💎 Sicher</span>
                    <span style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>
                      -{game.activeCard.baseCost} ♥
                    </span>
                  </div>
                  <div
                    className="pill"
                    style={{
                      flexDirection: "column",
                      padding: "10px 8px",
                      borderRadius: 14,
                      borderColor: "#ec4899",
                      background: "rgba(236,72,153,0.18)",
                    }}
                  >
                    <span>🌹 Flirt</span>
                    <span style={{ fontSize: "0.8rem", color: "#fbcfe8" }}>
                      -{game.activeCard.teaseCost} ♥ · +{game.activeCard.teaseHeat} 🔥
                    </span>
                  </div>
                  <div
                    className="pill"
                    style={{
                      flexDirection: "column",
                      padding: "10px 8px",
                      borderRadius: 14,
                      borderColor: "#f43f5e",
                      background: "rgba(225,29,72,0.28)",
                    }}
                  >
                    <span>🔥 Mutig</span>
                    <span style={{ fontSize: "0.8rem", color: "#ffe4e6" }}>
                      0 ♥ · +{game.activeCard.boldHeat} 🔥
                    </span>
                  </div>
                </div>
              )}

              {game.phase === "card_active" && game.activeCard.timerSec && (
                <div
                  className="pill"
                  style={{
                    fontSize: "1.4rem",
                    padding: "10px 22px",
                    background: "rgba(236, 72, 153, 0.28)",
                    borderColor: "#ec4899",
                  }}
                >
                  ⏱{" "}
                  {game.activeCard.timerEndsAt
                    ? cardTimerLeft > 0
                      ? `${cardTimerLeft}s`
                      : "Zeit um! ♥"
                    : `${game.activeCard.timerSec}s Timer bereit (am Handy starten)`}
                </div>
              )}

              {game.phase === "card_active" && (
                <div style={{ fontSize: "0.94rem", color: "#f9a8d4" }}>
                  Nach dem Moment am Handy auf „Erfüllt ♥“ tippen!
                </div>
              )}
            </div>
          ) : (
            <>
              <div style={{ fontSize: "0.95rem", color: "#f9a8d4", fontWeight: 700 }}>
                {game.story.emoji} {game.story.title}
              </div>

              {game.lastDice && (
                <div className="cm-dice-pair">
                  <div className="cm-die">{game.lastDice[0]}</div>
                  <div className="cm-die">{game.lastDice[1]}</div>
                </div>
              )}

              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "#ffe4e6" }}>
                {game.phase === "rolling" && (
                  <>
                    {activePlayer?.avatar} {activeAlias} ist dran – würfle am Handy! 🎲
                  </>
                )}
                {game.phase === "buy_or_pass" && (
                  <>
                    {activePlayer?.avatar} {activeAlias} landet auf{" "}
                    {landedField.emoji} {landedField.name} – Beanspruchen oder weiter?
                  </>
                )}
              </div>

              {game.extraTurnPending && (
                <span className="pill" style={{ borderColor: "#f59e0b", color: "#fde047" }}>
                  ⚡ Extrazug aktiv!
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar: Couple Profiles + Dual Crowns + Bond Meter + Log */}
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

          return (
            <div
              key={pl.id}
              className={`glass-card cm-player-panel ${isTurn ? "current-turn" : ""}`}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: "1.9rem" }}>{pl.avatar}</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "1.18rem" }}>
                      {pl.name} {hasGreedy ? "👑" : ""} {hasPassion ? "🔥" : ""}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#f9a8d4" }}>
                      {alias && alias !== pl.name ? `„${alias}“` : ""}{" "}
                      {isTurn ? "· Am Zug ✨" : ""}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "1.35rem", fontWeight: 900, color: "#fda4af" }}>
                    {game.sparks[pl.id] ?? 0} ♥
                  </div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#fb923c" }}>
                    {game.heat[pl.id] ?? 0} 🔥
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, fontSize: "0.84rem", color: "#cbd5e1", flexWrap: "wrap" }}>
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
          <div style={{ marginTop: 8, fontSize: "0.78rem", color: "var(--text-muted)" }}>
            👑 Gold-Krone = Vermögen · 🔥 Knister-Krone = Leidenschaft
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-card cm-log-box">
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f9a8d4" }}>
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
