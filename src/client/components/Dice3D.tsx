import { useEffect, useRef, useState } from "react";

interface Dice3DProps {
  values: [number, number];
  rollKey: string; // changes whenever a new roll happens
  variant?: "classic" | "romantic";
}

// Target CSS rotations so each face (1..6) faces the camera
const FACE_ROTATIONS: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieFace({ face, cls }: { face: number; cls: string }) {
  const pips = PIP_LAYOUTS[face] ?? [4];
  return (
    <div className={`die3d-face ${cls}`}>
      {Array.from({ length: 9 }, (_, idx) => (
        <span
          key={idx}
          className={pips.includes(idx) ? "die3d-pip" : "die3d-pip-empty"}
        />
      ))}
    </div>
  );
}

function SingleDie3D({
  value,
  spinCount,
  delayMs,
  variant,
}: {
  value: number;
  spinCount: number;
  delayMs: number;
  variant: "classic" | "romantic";
}) {
  const safeVal = Math.max(1, Math.min(6, value));
  const target = FACE_ROTATIONS[safeVal];
  // Add full 360° spins on every roll so CSS smoothly tumbles in 3D!
  const rotX = target.x + spinCount * 720;
  const rotY = target.y + spinCount * 360 + (delayMs > 0 ? spinCount * 360 : 0);

  return (
    <div className={`die3d-scene ${variant}`}>
      <div
        className="die3d-cube"
        style={{
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          transitionDelay: `${delayMs}ms`,
        }}
      >
        <DieFace face={1} cls="face-1" />
        <DieFace face={2} cls="face-2" />
        <DieFace face={3} cls="face-3" />
        <DieFace face={4} cls="face-4" />
        <DieFace face={5} cls="face-5" />
        <DieFace face={6} cls="face-6" />
      </div>
      <div className="die3d-shadow" />
    </div>
  );
}

export function Dice3D({
  values,
  rollKey,
  variant = "classic",
}: Dice3DProps) {
  const [spinCount, setSpinCount] = useState(1);
  const [bouncing, setBouncing] = useState(false);
  const prevKeyRef = useRef(rollKey);

  useEffect(() => {
    if (rollKey && rollKey !== prevKeyRef.current) {
      prevKeyRef.current = rollKey;
      setSpinCount((c) => c + 1);
      setBouncing(true);
      const t = window.setTimeout(() => setBouncing(false), 780);
      return () => clearTimeout(t);
    }
  }, [rollKey]);

  return (
    <div className={`dice3d-tray ${bouncing ? "bouncing" : ""}`}>
      <SingleDie3D
        value={values[0]}
        spinCount={spinCount}
        delayMs={0}
        variant={variant}
      />
      <SingleDie3D
        value={values[1]}
        spinCount={spinCount}
        delayMs={75}
        variant={variant}
      />
    </div>
  );
}
