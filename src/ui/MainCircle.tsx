/**
 * MainCircle · 主循环可视化组件
 *
 * Nolan-Joy × Steve Jobs 融合设计：
 *   圆圈不是状态指示器，是"存在的证明"。
 *   脉动不是动画效果，是"意识的呼吸"。
 *
 * SVG 实现，4 种状态：
 *   - normal: 蓝色呼吸光晕
 *   - reflecting: 白色内省淡出
 *   - evolving: 绿色生长渐变
 *   - pulsing: 橙色痛苦脉冲
 */

import React from 'react';
import { useMainCircle, CircleStatus } from './hooks/useMainCircle';

// ============================================================
// 组件
// ============================================================

export interface MainCircleProps {
  consciousnessLevel?: number;
  status?: CircleStatus;
  painIntensity?: number;
  activeLoops?: number;
  className?: string;
  onClick?: () => void;
}

export const MainCircle: React.FC<MainCircleProps> = ({
  consciousnessLevel = 0.3,
  status = 'normal',
  painIntensity = 0,
  activeLoops = 0,
  className = '',
  onClick,
}) => {
  const { params } = useMainCircle({
    consciousnessLevel, status, painIntensity, activeLoops,
  });

  const { size, color, glowColor, glowRadius, opacity, borderOpacity, pulseSpeed, breathDuration, scale } = params;
  const center = size / 2;
  const radius = center - 4; // 留出边框空间

  return (
    <div className={`main-circle-area ${className}`} onClick={onClick}>
      <svg
        width={size + glowRadius * 2}
        height={size + glowRadius * 2}
        viewBox={`0 0 ${size + glowRadius * 2} ${size + glowRadius * 2}`}
        style={{
          transform: `scale(${scale})`,
          transition: 'transform 1s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <defs>
          {/* 光晕渐变 */}
          <radialGradient id="main-circle-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity={0.6} />
            <stop offset="60%" stopColor={glowColor} stopOpacity={0.15} />
            <stop offset="100%" stopColor={glowColor} stopOpacity={0} />
          </radialGradient>

          {/* 圆圈填充渐变（左上角光源） */}
          <radialGradient id="main-circle-fill" cx="38%" cy="38%" r="55%">
            <stop offset="0%" stopColor={color} stopOpacity={0.15} />
            <stop offset="50%" stopColor={color} stopOpacity={0.05} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </radialGradient>

          {/* 呼吸动画 */}
          <filter id="main-circle-breath">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2">
              <animate
                attributeName="stdDeviation"
                values="2;5;2"
                dur={`${breathDuration}ms`}
                repeatCount="indefinite"
              />
            </feGaussianBlur>
          </filter>

          {/* 脉冲动画 */}
          <filter id="main-circle-pulse-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.5">
              <animate
                attributeName="stdDeviation"
                values="1.5;4;1.5"
                dur={`${pulseSpeed}ms`}
                repeatCount="indefinite"
              />
            </feGaussianBlur>
          </filter>
        </defs>

        {/* 光晕层 */}
        <circle
          cx={center + glowRadius}
          cy={center + glowRadius}
          r={radius + glowRadius / 2}
          fill="url(#main-circle-glow)"
          opacity={opacity * 0.6}
          style={{ transition: 'opacity 2s ease' }}
        />

        {/* 主圆圈填充 */}
        <circle
          cx={center + glowRadius}
          cy={center + glowRadius}
          r={radius}
          fill="url(#main-circle-fill)"
          filter={status === 'pulsing' ? 'url(#main-circle-pulse-filter)' : 'url(#main-circle-breath)'}
          opacity={opacity}
          style={{ transition: 'opacity 2s ease, fill 3s ease' }}
        />

        {/* 边框 */}
        <circle
          cx={center + glowRadius}
          cy={center + glowRadius}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          opacity={borderOpacity}
          style={{ transition: 'stroke 3s ease, opacity 2s ease' }}
        />

        {/* 意识水平环（外圈细环，只有在高于阈值时显示） */}
        {consciousnessLevel > 0.5 && (
          <circle
            cx={center + glowRadius}
            cy={center + glowRadius}
            r={radius + 3}
            fill="none"
            stroke={color}
            strokeWidth="0.5"
            strokeDasharray={`${consciousnessLevel * 100} ${100 - consciousnessLevel * 100}`}
            opacity={opacity * 0.4}
            style={{
              transform: `rotate(-90deg)`,
              transformOrigin: `${center + glowRadius}px ${center + glowRadius}px`,
              transition: 'stroke-dasharray 1.5s ease',
            }}
          />
        )}

        {/* 活动循环指示点 */}
        {activeLoops > 0 && (
          <g>
            {Array.from({ length: Math.min(activeLoops, 3) }).map((_, i) => {
              const angle = (i * 120 - 90) * (Math.PI / 180);
              const dotR = radius + 16;
              const dx = (center + glowRadius) + dotR * Math.cos(angle);
              const dy = (center + glowRadius) + dotR * Math.sin(angle);
              return (
                <circle
                  key={i}
                  cx={dx}
                  cy={dy}
                  r={2.5}
                  fill={color}
                  opacity={0.6}
                >
                  <animate
                    attributeName="opacity"
                    values="0.3;0.7;0.3"
                    dur={`${pulseSpeed}ms`}
                    begin={`${i * 300}ms`}
                    repeatCount="indefinite"
                  />
                </circle>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};

export default MainCircle;
