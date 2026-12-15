import { useEffect, useRef, useState } from "react";
import { sound } from "../lib/sound";

/**
 * Animates player board positions step-by-step around a circular board
 * so pawns visually hop tile-by-tile instead of teleporting!
 */
export function useAnimatedBoardPositions(
  targetPositions: Record<string, number>,
  boardSize: number
): {
  displayPositions: Record<string, number>;
  hoppingIds: Set<string>;
  trailIndices: number[];
} {
  const [displayPositions, setDisplayPositions] =
    useState<Record<string, number>>(targetPositions);
  const [hoppingIds, setHoppingIds] = useState<Set<string>>(new Set());
  const [trailIndices, setTrailIndices] = useState<number[]>([]);

  const currentRef = useRef<Record<string, number>>(targetPositions);

  useEffect(() => {
    const timers: number[] = [];

    for (const [playerId, targetPos] of Object.entries(targetPositions)) {
      const curPos = currentRef.current[playerId];
      if (curPos === undefined) {
        currentRef.current[playerId] = targetPos;
        setDisplayPositions((prev) => ({ ...prev, [playerId]: targetPos }));
        continue;
      }

      if (curPos === targetPos) continue;

      const forwardSteps = (targetPos - curPos + boardSize) % boardSize;
      // If it's a huge jump (e.g. swap or teleport to jail), hop up to 12 steps max
      const steps = forwardSteps > 12 ? 1 : forwardSteps;

      setHoppingIds((prev) => new Set(prev).add(playerId));

      for (let s = 1; s <= steps; s++) {
        const nextIdx =
          steps === 1 ? targetPos : (curPos + s) % boardSize;

        const timerId = window.setTimeout(() => {
          currentRef.current[playerId] = nextIdx;
          setDisplayPositions((prev) => ({ ...prev, [playerId]: nextIdx }));
          setTrailIndices((prev) => [...prev.slice(-4), nextIdx]);
          sound.playHop();

          if (s === steps) {
            const doneTimer = window.setTimeout(() => {
              setHoppingIds((prev) => {
                const next = new Set(prev);
                next.delete(playerId);
                return next;
              });
            }, 220);
            timers.push(doneTimer);
          }
        }, s * 175);

        timers.push(timerId);
      }
    }

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [targetPositions, boardSize]);

  return { displayPositions, hoppingIds, trailIndices };
}
