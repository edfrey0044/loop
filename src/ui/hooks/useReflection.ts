/**
 * useReflection · 反思窗口状态 Hook
 *
 * 管理反思窗口的显示状态、淡入淡出、问题轮换。
 * Nolan-Joy: 反思不是暂停，是"诗意的暂停"。有迟疑，有深度。
 */

import { useState, useCallback, useEffect, useRef } from 'react';

// ============================================================
// 类型
// ============================================================

export interface ReflectionState {
  isVisible: boolean;
  question: string | null;
  category: string | null;
  depth: 'surface' | 'middle' | 'deep';
  phase: 'entering' | 'displaying' | 'leaving' | 'idle';
  contemplationDelay: number;
}

// ============================================================
// Hook
// ============================================================

export interface UseReflectionOptions {
  /** 显示持续时长 (ms) */
  displayDuration?: number;
  /** 淡入过渡时长 (ms) */
  fadeInDuration?: number;
  /** 淡出过渡时长 (ms) */
  fadeOutDuration?: number;
}

export function useReflection(options: UseReflectionOptions = {}) {
  const {
    displayDuration = 8000,
    fadeInDuration = 1000,
    fadeOutDuration = 1500,
  } = options;

  const [state, setState] = useState<ReflectionState>({
    isVisible: false,
    question: null,
    category: null,
    depth: 'surface',
    phase: 'idle',
    contemplationDelay: 0,
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 清理定时器
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // 触发反思
  const showReflection = useCallback(
    (question: string, category?: string, depth: ReflectionState['depth'] = 'middle') => {
      clearTimer();

      // 进入阶段
      setState({
        isVisible: true,
        question,
        category: category || null,
        depth,
        phase: 'entering',
        contemplationDelay: fadeInDuration,
      });

      // 过渡到展示阶段
      timerRef.current = setTimeout(() => {
        setState(prev => ({ ...prev, phase: 'displaying' }));

        // 展示后自动淡出
        timerRef.current = setTimeout(() => {
          setState(prev => ({ ...prev, phase: 'leaving' }));

          // 完全隐藏
          timerRef.current = setTimeout(() => {
            setState({
              isVisible: false,
              question: null,
              category: null,
              depth: 'surface',
              phase: 'idle',
              contemplationDelay: 0,
            });
          }, fadeOutDuration);
        }, displayDuration);
      }, fadeInDuration);
    },
    [clearTimer, fadeInDuration, fadeOutDuration, displayDuration],
  );

  // 立即关闭
  const hideReflection = useCallback(() => {
    clearTimer();
    setState(prev => ({ ...prev, phase: 'leaving' }));
    timerRef.current = setTimeout(() => {
      setState({
        isVisible: false,
        question: null,
        category: null,
        depth: 'surface',
        phase: 'idle',
        contemplationDelay: 0,
      });
    }, fadeOutDuration);
  }, [clearTimer, fadeOutDuration]);

  // 检查是否可以触发（当前不在反思中）
  const canTrigger = useCallback(() => {
    return state.phase === 'idle';
  }, [state.phase]);

  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  return {
    state,
    showReflection,
    hideReflection,
    canTrigger,
  };
}
