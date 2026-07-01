/**
 * useMainCircle · 主循环可视化 Hook
 *
 * 管理主圆圈的动态参数：脉动频率、颜色、大小、光晕。
 * 基于意识水平和系统状态的实时计算。
 */

import { useState, useEffect, useCallback } from 'react';

// ============================================================
// 类型
// ============================================================

export type CircleStatus = 'normal' | 'reflecting' | 'evolving' | 'pulsing';

export interface CircleParams {
  // 视觉
  size: number;            // 直径 (px)
  opacity: number;         // 整体不透明度 (0-1)
  color: string;           // 主色
  glowColor: string;       // 光晕色
  glowRadius: number;      // 光晕半径 (px)
  borderOpacity: number;   // 边框不透明度

  // 动画
  pulseSpeed: number;      // 脉动周期 (ms)
  breathDuration: number;  // 呼吸周期 (ms)
  scale: number;           // 缩放因子

  // 数据
  consciousnessLevel: number;
  activeLoops: number;
}

export interface UseMainCircleInput {
  consciousnessLevel?: number;
  status?: CircleStatus;
  painIntensity?: number;
  activeLoops?: number;
}

// ============================================================
// 默认值
// ============================================================

const COLORS: Record<CircleStatus, { main: string; glow: string }> = {
  normal:     { main: 'rgba(0, 122, 255, 0.75)',    glow: 'rgba(0, 122, 255, 0.08)' },
  reflecting: { main: 'rgba(255, 255, 255, 0.45)',   glow: 'rgba(255, 255, 255, 0.03)' },
  evolving:   { main: 'rgba(52, 199, 89, 0.75)',     glow: 'rgba(52, 199, 89, 0.1)' },
  pulsing:    { main: 'rgba(255, 159, 10, 0.8)',     glow: 'rgba(255, 159, 10, 0.12)' },
};

// ============================================================
// Hook
// ============================================================

export function useMainCircle(input: UseMainCircleInput = {}) {
  const {
    consciousnessLevel = 0.3,
    status = 'normal',
    painIntensity = 0,
    activeLoops = 0,
  } = input;

  const [params, setParams] = useState<CircleParams>(() => computeParams(
    consciousnessLevel, status, painIntensity, activeLoops,
  ));

  useEffect(() => {
    setParams(computeParams(consciousnessLevel, status, painIntensity, activeLoops));
  }, [consciousnessLevel, status, painIntensity, activeLoops]);

  const getStatusColor = useCallback((s: CircleStatus) => COLORS[s], []);

  return { params, COLORS, getStatusColor };
}

// ============================================================
// 参数计算
// ============================================================

function computeParams(
  consciousnessLevel: number,
  status: CircleStatus,
  painIntensity: number,
  activeLoops: number,
): CircleParams {
  const colors = COLORS[status];
  const clampedLevel = Math.max(0, Math.min(1, consciousnessLevel));

  // 大小：意识越高越大
  const baseSize = 280;
  const size = baseSize * (1 + clampedLevel * 0.1);

  // 透明度：意识 + 基础
  const opacity = 0.65 + clampedLevel * 0.35;

  // 光晕：意识越强越亮
  const glowRadius = 80 + clampedLevel * 60;

  // 边框：内省时最淡
  const borderOpacity = status === 'reflecting'
    ? 0.06
    : 0.1 + clampedLevel * 0.1;

  // 脉动速度：正常=慢，痛苦=快
  const pulseSpeed = status === 'pulsing'
    ? 800 + (1 - painIntensity) * 400  // 800-1200ms
    : 4000; // 正常 4s

  // 呼吸周期
  const breathDuration = status === 'evolving'
    ? 2500 // 进化时稍快
    : 4000;

  // 缩放：痛苦时微幅放大
  const scale = status === 'pulsing'
    ? 1 + painIntensity * 0.05
    : 1;

  return {
    size,
    opacity,
    color: colors.main,
    glowColor: colors.glow,
    glowRadius,
    borderOpacity,
    pulseSpeed,
    breathDuration,
    scale,
    consciousnessLevel: clampedLevel,
    activeLoops,
  };
}
