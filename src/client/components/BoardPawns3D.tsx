import type { Player } from "../../shared/protocol";

interface BoardPawns3DProps {
  gridSize: number;
  getGridPosition: (index: number) => { gridColumn: number; gridRow: number };
  playerIds: string[];
  players: Player[];
  positions: Record<string, number>;
  activePlayerId: string;
  hoppingIds: Set<string>;
  bankruptIds?: string[];
  aliases?: Record<string, string>;
}

// Spread offsets (px) when multiple players share the same board tile
const MULTI_OFFSETS: Record<number, Array<[number, number]>> = {
  1: [[0, 0]],
  2: [
    [-20, -4],
    [20, 8],
  ],
  3: [
    [-22, -8],
    [22, -8],
    [0, 14],
  ],
  4: [
    [-22, -12],
    [22, -12],
    [-22, 12],
    [22, 12],
  ],
  5: [
    [-24, -14],
    [24, -14],
    [0, 0],
    [-24, 14],
    [24, 14],
  ],
  6: [
    [-26, -14],
    [0, -16],
    [26, -14],
    [-26, 14],
    [0, 16],
    [26, 14],
  ],
};

export function BoardPawns3D({
  gridSize,
  getGridPosition,
  playerIds,
  players,
  positions,
  activePlayerId,
  hoppingIds,
  bankruptIds = [],
  aliases,
}: BoardPawns3DProps) {
  const visibleIds = playerIds.filter((id) => !bankruptIds.includes(id));

  // Group players by tile index so co-located pawns spread cleanly
  const byTile = new Map<number, string[]>();
  for (const id of visibleIds) {
    const pos = positions[id] ?? 0;
    const list = byTile.get(pos) ?? [];
    list.push(id);
    byTile.set(pos, list);
  }

  return (
    <div className="pawns3d-layer" aria-hidden="true">
      {visibleIds.map((pid) => {
        const pl = players.find((p) => p.id === pid);
        if (!pl) return null;
        const tileIndex = positions[pid] ?? 0;
        const { gridColumn, gridRow } = getGridPosition(tileIndex);
        const siblings = byTile.get(tileIndex) ?? [pid];
        const siblingIdx = siblings.indexOf(pid);
        const offsets =
          MULTI_OFFSETS[Math.min(6, siblings.length)] ?? MULTI_OFFSETS[6];
        const [dx, dy] = offsets[siblingIdx % offsets.length] ?? [0, 0];

        const leftPct = ((gridColumn - 0.5) / gridSize) * 100;
        const topPct = ((gridRow - 0.5) / gridSize) * 100;
        const isActive = pid === activePlayerId;
        const isHopping = hoppingIds.has(pid);
        const label = aliases?.[pid] || pl.name;

        return (
          <div
            key={pid}
            className={`pawn3d-anchor ${isActive ? "is-active" : ""} ${
              isHopping ? "is-hopping" : ""
            }`}
            style={{
              left: `calc(${leftPct}% + ${dx}px)`,
              top: `calc(${topPct}% + ${dy}px)`,
              zIndex: isActive ? 30 : 20,
              ["--pawn-color" as string]: pl.color,
            }}
          >
            {/* Glowing ground spotlight ring */}
            <div className="pawn3d-halo" />
            <div className="pawn3d-pedestal" />

            {/* Upright 3D Figurine */}
            <div className="pawn3d-body">
              {isActive && <div className="pawn3d-pointer">▼</div>}
              <div className="pawn3d-disc">
                <span className="pawn3d-avatar">{pl.avatar}</span>
              </div>
              <div className="pawn3d-nametag">{label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
