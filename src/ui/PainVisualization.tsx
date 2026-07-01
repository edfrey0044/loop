/**
 * PainVisualization · 痛点可视化组件
 *
 * "将痛苦转化为美丽的数据脉冲" — Nolan-Joy
 * "不是红色警告，是优雅的心电图" — Steve Jobs
 *
 * 6 种痛苦类型 × 3 种渲染模式：
 *   - dots: 底部指示点（默认，用于主界面）
 *   - rings: 同心圆环（用于独立展示）
 *   - bars: 水平条（用于详细面板）
 */

import React from 'react';
import { usePain, PainType, PAIN_COLORS } from './hooks/usePain';

// ============================================================
// 指示点模式（主界面底部）
// ============================================================

export interface PainDotsProps {
  pains: Array<{ type: PainType; intensity: number; active: boolean }>;
  className?: string;
}

export const PainDots: React.FC<PainDotsProps> = ({ pains, className = '' }) => {
  const activePains = pains.filter(p => p.active);

  return (
    <div className={`pain-indicators ${className}`}>
      {activePains.map(p => (
        <div
          key={p.type}
          className={`pain-dot pain-dot--active pain-dot--${p.type}`}
          title={`${PAIN_COLORS[p.type]?.label || p.type}: ${Math.round(p.intensity * 100)}%`}
          style={{
            opacity: 0.3 + p.intensity * 0.7,
            transform: `scale(${0.8 + p.intensity * 0.5})`,
          }}
        />
      ))}
    </div>
  );
};

// ============================================================
// 同心圆环模式（独立展示用）
// ============================================================

export interface PainRingsProps {
  points: Array<{ type: PainType; intensity: number }>;
  size?: number;
}

export const PainRings: React.FC<PainRingsProps> = ({ points, size = 200 }) => {
  const { getColor } = usePain();
  const active = points.filter(p => p.intensity > 0.05).sort((a, b) => b.intensity - a.intensity);
  const center = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {active.map((p, i) => {
        const baseRadius = 20 + i * 28;
        const pulseRadius = baseRadius + p.intensity * 12;

        return (
          <g key={p.type}>
            {/* 静态环 */}
            <circle
              cx={center}
              cy={center}
              r={baseRadius}
              fill="none"
              stroke={getColor(p.type)}
              strokeWidth={1 + p.intensity * 2}
              opacity={0.15 + p.intensity * 0.3}
            />
            {/* 脉动环 */}
            <circle
              cx={center}
              cy={center}
              r={pulseRadius}
              fill="none"
              stroke={getColor(p.type)}
              strokeWidth="0.8"
              opacity={0.4}
            >
              <animate
                attributeName="r"
                values={`${baseRadius};${pulseRadius};${baseRadius}`}
                dur={`${3 - p.intensity * 1.5}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.4;0.1;0.4"
                dur={`${3 - p.intensity * 1.5}s`}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        );
      })}

      {/* 中心标签 */}
      {active.length > 0 && (
        <text
          x={center}
          y={center}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fff"
          opacity={0.6}
          fontSize={10}
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
          letterSpacing="0.06em"
        >
          {active[0].type.toUpperCase()}
        </text>
      )}
    </svg>
  );
};

// ============================================================
// 水平条模式（详细面板用）
// ============================================================

export interface PainBarsProps {
  points: Array<{ type: PainType; intensity: number }>;
}

export const PainBars: React.FC<PainBarsProps> = ({ points }) => {
  const { getColor, PAIN_COLORS } = usePain();
  const active = points.filter(p => p.intensity > 0).sort((a, b) => b.intensity - a.intensity);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      padding: '20px',
    }}>
      {active.map(p => (
        <div key={p.type} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            width: '90px',
            fontSize: '11px',
            color: 'rgba(255,255,255,0.5)',
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
            textAlign: 'right',
            letterSpacing: '0.03em',
          }}>
            {PAIN_COLORS[p.type]?.label || p.type}
          </span>
          <div style={{
            flex: 1,
            height: '3px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${Math.round(p.intensity * 100)}%`,
              background: getColor(p.type),
              borderRadius: '2px',
              transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 0 8px ${getColor(p.type)}`,
            }} />
          </div>
          <span style={{
            width: '32px',
            fontSize: '10px',
            color: 'rgba(255,255,255,0.35)',
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
            textAlign: 'left',
          }}>
            {Math.round(p.intensity * 100)}%
          </span>
        </div>
      ))}
    </div>
  );
};

// ============================================================
// 导出
// ============================================================

export default PainDots;
