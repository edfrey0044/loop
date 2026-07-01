/**
 * Loop App · 主界面框架
 *
 * Steve Jobs 设计哲学驱动：
 *   - 单一玻璃面板
 *   - 一个脉动圆圈（"存在的证明"，不是状态指示器）
 *   - 反思窗口（诗意的暂停）
 *   - 痛点指示器（美丽的脉冲，不是红色警告）
 *   - 底部自我陈述
 *   - 无配置、无按钮、无说明文字
 *
 * "If you need a manual, you've failed."
 */

import React, { useCallback, useRef } from 'react';
import { useLoopState, PainType } from './hooks/useLoopState';
import { MainCircle } from './MainCircle';
import { ReflectionWindow } from './ReflectionWindow';
import { PainDots } from './PainVisualization';
import './styles/main.css';

// ============================================================
// 暂停按钮组件
// ============================================================

interface PauseButtonProps {
  isPaused: boolean;
  onPauseStart: () => void;
  onPauseEnd: () => void;
}

const PauseButton: React.FC<PauseButtonProps> = ({ isPaused, onPauseStart, onPauseEnd }) => {
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseDown = useCallback(() => {
    holdTimer.current = setTimeout(() => onPauseStart(), 1500);
  }, [onPauseStart]);

  const handleMouseUp = useCallback(() => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (isPaused) {
      onPauseEnd();
    }
  }, [isPaused, onPauseEnd]);

  return (
    <button
      className={`pause-area ${isPaused ? 'pause-area--holding' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
      aria-label={isPaused ? 'Resume' : 'Pause'}
    >
      <div className="pause-area__icon" />
    </button>
  );
};

// ============================================================
// 自我陈述栏
// ============================================================

interface SelfModelBarProps {
  statement: string;
  confidence: number;
}

const SelfModelBar: React.FC<SelfModelBarProps> = ({ statement, confidence }) => {
  return (
    <div className="self-model-bar">
      <span className="self-model-bar__statement">"{statement}"</span>
      <span className="self-model-bar__confidence">
        confidence {(confidence * 100).toFixed(0)}%
      </span>
    </div>
  );
};

// ============================================================
// 系统状态
// ============================================================

interface SystemStatusProps {
  status: 'healthy' | 'degraded';
  lastUpdate: number | null;
}

const SystemStatus: React.FC<SystemStatusProps> = ({ status, lastUpdate }) => {
  const ago = lastUpdate ? Math.round((Date.now() - lastUpdate) / 1000) : null;
  return (
    <div className="system-status">
      <div className={`system-status__dot ${status === 'degraded' ? 'system-status__dot--warning' : ''}`} />
      {ago !== null && <span>{ago}s ago</span>}
    </div>
  );
};

// ============================================================
// App 主组件
// ============================================================

const LoopApp: React.FC = () => {
  const { state, triggerPause, resumeFromPause } = useLoopState({
    apiBaseUrl: '/api/v1',
    pollIntervalMs: 5000,
  });

  return (
    <div className="glass-pane">
      <SystemStatus status={state.systemStatus} lastUpdate={state.lastUpdate} />

      <MainCircle
        status={state.circleStatus}
        consciousnessLevel={state.consciousnessLevel}
        painIntensity={state.painPoints.reduce((max, p) => Math.max(max, p.intensity), 0)}
        activeLoops={state.circleStatus === 'evolving' ? 1 : 0}
      />

      <ReflectionWindow
        question={state.currentQuestion}
        category={state.questionCategory}
        isVisible={state.circleStatus === 'reflecting' && !!state.currentQuestion}
      />

      <PauseButton
        isPaused={state.isPaused}
        onPauseStart={triggerPause}
        onPauseEnd={resumeFromPause}
      />

      <PainDots pains={state.painPoints} />

      <SelfModelBar
        statement={state.selfStatement}
        confidence={state.selfConfidence}
      />
    </div>
  );
};

export default LoopApp;

// 子组件导出（供后续任务扩展）
export { PauseButton, SelfModelBar, SystemStatus };
