export type Motion = {
  x?: number;
  y?: number;
  angle?: number;
  scale?: number;
  pivotX?: number;
  pivotY?: number;
  delay?: number;
  peak?: number;
};

export const durations = { quick: 400, normal: 500, expressive: 600 } as const;

export function partMatrix(progress: number, motion: Motion) {
  "worklet";
  const { x = 0, y = 0, angle = 0, scale = 1, pivotX = 12, pivotY = 12, delay = 0, peak = 0.4 } = motion;
  const phase = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
  // Reach the accent sooner than the return. Both ends and the turning point have zero velocity.
  const t = phase <= peak ? phase / peak : (1 - phase) / (1 - peak);
  const amount = 1.2 * t * t * (3 - 2 * t);
  const radians = (angle * Math.PI * amount) / 180;
  const size = 1 + (scale - 1) * amount;
  const a = Math.cos(radians) * size;
  const b = Math.sin(radians) * size;
  return [
    a,
    b,
    -b,
    a,
    x * amount + (1 - a) * pivotX + b * pivotY,
    y * amount + (1 - a) * pivotY - b * pivotX,
  ];
}

export function disclosurePath(variant: "arrow" | "calendar" | "plus", progress: number) {
  "worklet";
  if (variant === "plus") {
    const radius = 7 * (1 - progress);
    return `M12 ${12 - radius}V${12 + radius}`;
  }
  if (variant === "calendar") {
    const offset = 3 - 6 * progress;
    return `M6 ${12 - offset}L12 ${12 + offset}L18 ${12 - offset}`;
  }
  const angle = (progress * Math.PI) / 2;
  const x = 3 * Math.cos(angle);
  const y = 3 * Math.sin(angle);
  return `M${12 - x + 2 * y} ${12 - y - 2 * x}L${12 + x} ${12 + y}L${12 - x - 2 * y} ${12 - y + 2 * x}`;
}
