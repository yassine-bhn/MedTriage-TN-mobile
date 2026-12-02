import React from 'react';
import Svg, { Rect } from 'react-native-svg';

export interface QrCodeMatrixProps {
  value: string;
  size?: number;
  color?: string;
  muted?: boolean;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderCell(row: number, col: number, n: number): boolean {
  const inTopLeft = row < 5 && col < 5;
  const inTopRight = row < 5 && col >= n - 5;
  const inBottomLeft = row >= n - 5 && col < 5;
  if (inTopLeft || inTopRight || inBottomLeft) {
    const r = row >= n - 5 ? row - (n - 5) : row;
    const c = col >= n - 5 ? col - (n - 5) : col;
    if (r === 0 || r === 4 || c === 0 || c === 4) return true;
    if (r === 2 && c === 2) return true;
    return false;
  }
  return false;
}

/** Deterministic SVG QR matrix for synthetic prescription verification previews. */
export const QrCodeMatrix = React.memo(function QrCodeMatrix({
  value,
  size = 86,
  color = '#0B1C30',
  muted = false,
}: QrCodeMatrixProps) {
  const grid = 15;
  const cell = size / grid;
  const seed = hashSeed(value || 'RX-SYNTHETIC');
  const fill = muted ? '#8A98A9' : color;

  const rects: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      const inFinderZone =
        (r < 6 && c < 6) || (r < 6 && c >= grid - 6) || (r >= grid - 6 && c < 6);
      if (inFinderZone) {
        if (isFinderCell(r, c, grid)) {
          rects.push({ r, c });
        }
      } else {
        const bit = ((seed ^ (r * 31 + c * 17)) >>> ((r + c) % 16)) & 1;
        if (bit === 1) {
          rects.push({ r, c });
        }
      }
    }
  }

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      accessibilityLabel={`QR code ${value}`}
    >
      {rects.map(({ r, c }) => (
        <Rect
          key={`${r}-${c}`}
          x={c * cell}
          y={r * cell}
          width={Math.ceil(cell)}
          height={Math.ceil(cell)}
          rx={1}
          fill={fill}
        />
      ))}
    </Svg>
  );
});
