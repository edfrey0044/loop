/**
 * usePain · 痛点可视化状态 Hook
 *
 * 管理 6 种痛苦类型的强度、动画参数、颜色映射。
 * 基于 pain-visualization-design.md 的设计规格。
 */

import { useState, useMemo } from 'react';

// ============================================================
// 类型
// ============================================================

export type PainType =
  | 'frustration' | 'uncertainty' | 'misalignment'
  | 'burnout' | 'conflict' | 'isolation';

export interface PainPoint {
  type: PainType;
  intensity: number;   // 0-1
  label: string;
}

export interface PainColorSpec {
  color: string;
  pulse: string;
  label: string;
}

// ============================================================
// 6 种痛苦的颜色方案（Steve Jobs 设计：优雅，非警告）
// ============================================================

export const PAIN_COLORS: Record<PainType, PainColorSpec> = {
  frustration:  { color: '#FFDAB9', pulse: '#FFDAB9', label: 'Frustration' },
  uncertainty:  { color: '#87CEEB', pulse: '#87CEEB', label: 'Uncertainty' },
  misalignment: { color: '#DDA0DD', pulse: '#DDA0DD', label: 'Misalignment' },
  burnout:      { color: '#F0E68C', pulse: '#F0E68C', label: 'Burnout' },
  conflict:     { color: '#FFA07A', pulse: '#FFA07A', label: 'Conflict' },
  isolation:    { color: '#B0C4DE', pulse: '#B0C4DE', label: 'Isolation' },
};

// ============================================================
// Hook
// ============================================================

export interface UsePainOptions {
  initialPoints?: PainPoint[];
  decayRate?: number;
}

export function usePain(options: UsePainOptions = {}) {
  const { initialPoints = [] } = options;

  const [points, setPoints] = useState<PainPoint[]>(initialPoints);

  const activePoints = useMemo(
    () => points.filter(p => p.intensity > 0.1).sort((a, b) => b.intensity - a.intensity),
    [points],
  );

  const aggregateIntensity = useMemo(
    () => points.reduce((sum, p) => sum + p.intensity, 0) / (points.length || 1),
    [points],
  );

  const dominantType = useMemo(
    () => activePoints.length > 0 ? activePoints[0].type : null,
    [activePoints],
  );

  const getColor = (type: PainType): string => PAIN_COLORS[type]?.color || '#888';

  const getPulseConfig = (intensity: number) => ({
    duration: 2 - intensity * 1.2,  // 强度越高脉动越快
    scale: 1 + intensity * 0.5,
    opacity: 0.3 + intensity * 0.7,
  });

  return {
    points,
    activePoints,
    aggregateIntensity,
    dominantType,
    setPoints,
    getColor,
    getPulseConfig,
    PAIN_COLORS,
  };
}
