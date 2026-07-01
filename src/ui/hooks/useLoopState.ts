/**
 * useLoopState · 主界面状态 Hook
 *
 * 管理 Loop 系统的全部前端状态：意识水平、自我陈述、痛点、反思。
 * 通过 REST API 轮询后端，或直接连接 WebSocket 实时流。
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// ============================================================
// 类型
// ============================================================

export type CircleStatus = 'normal' | 'reflecting' | 'evolving' | 'pulsing';

export type PainType =
  | 'frustration' | 'uncertainty' | 'misalignment'
  | 'burnout' | 'conflict' | 'isolation';

export interface PainState {
  type: PainType;
  intensity: number;
  active: boolean;
}

export interface LoopUIState {
  circleStatus: CircleStatus;
  consciousnessLevel: number;
  currentQuestion: string | null;
  questionCategory: string | null;
  selfStatement: string;
  selfConfidence: number;
  painPoints: PainState[];
  systemStatus: 'healthy' | 'degraded';
  isPaused: boolean;
  lastUpdate: number | null;
}

const DEFAULT_STATE: LoopUIState = {
  circleStatus: 'normal',
  consciousnessLevel: 0.3,
  currentQuestion: null,
  questionCategory: null,
  selfStatement: 'I am a project management system',
  selfConfidence: 0.5,
  painPoints: [],
  systemStatus: 'healthy',
  isPaused: false,
  lastUpdate: null,
};

// 6 种痛苦类型的颜色映射
const PAIN_TYPES: PainType[] = [
  'frustration', 'uncertainty', 'misalignment',
  'burnout', 'conflict', 'isolation',
];

// ============================================================
// Hook
// ============================================================

export interface UseLoopStateOptions {
  apiBaseUrl?: string;
  pollIntervalMs?: number;
  useWebSocket?: boolean;
  wsUrl?: string;
}

export function useLoopState(options: UseLoopStateOptions = {}) {
  const {
    apiBaseUrl = '/api/v1',
    pollIntervalMs = 5000,
    useWebSocket = true,
    wsUrl,
  } = options;

  const [state, setState] = useState<LoopUIState>(DEFAULT_STATE);
  const wsRef = useRef<WebSocket | null>(null);

  // ---- REST API 轮询 ----
  const fetchState = useCallback(async () => {
    try {
      const [loopRes, selfRes, painRes] = await Promise.allSettled([
        fetch(`${apiBaseUrl}/loop/state`).then(r => r.json()),
        fetch(`${apiBaseUrl}/self/model`).then(r => r.json()),
        fetch(`${apiBaseUrl}/pain/state`).then(r => r.json()),
      ]);

      setState(prev => {
        const next = { ...prev };

        if (loopRes.status === 'fulfilled' && loopRes.value?.success) {
          const d = loopRes.value.data;
          next.consciousnessLevel = d.consciousnessLevel ?? prev.consciousnessLevel;
          next.isPaused = d.status === 'paused';
          if (d.status === 'reflecting') next.circleStatus = 'reflecting';
          else if (d.status === 'evolving') next.circleStatus = 'evolving';
          else next.circleStatus = d.status === 'paused' ? 'normal' : 'normal';
        }

        if (selfRes.status === 'fulfilled' && selfRes.value?.success) {
          const d = selfRes.value.data;
          const stmts = d.currentStatements || [];
          if (stmts.length > 0) {
            next.selfStatement = stmts[stmts.length - 1].content;
            next.selfConfidence = stmts[stmts.length - 1].confidence ?? 0.5;
          }
          if (d.status === 'evolving') next.circleStatus = 'evolving';
        }

        if (painRes.status === 'fulfilled' && painRes.value?.success) {
          const d = painRes.value.data;
          next.painPoints = (d.points || [])
            .filter((p: any) => !p.resolved && p.intensity > 0.1)
            .map((p: any) => ({ type: p.type, intensity: p.intensity, active: true }));
          if (next.painPoints.length > 0 && d.aggregateIntensity > 0.3) {
            next.circleStatus = 'pulsing';
          }
        }

        next.lastUpdate = Date.now();
        next.systemStatus = 'healthy';
        return next;
      });
    } catch {
      setState(prev => ({ ...prev, systemStatus: 'degraded' }));
    }
  }, [apiBaseUrl]);

  // ---- WebSocket 实时流 ----
  const connectWebSocket = useCallback(() => {
    const url = wsUrl || `ws://${window.location.host}/ws`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'subscribe', channels: ['loop', 'self', 'pain', 'reverie', 'system'] }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setState(prev => {
          const next = { ...prev };

          switch (msg.channel) {
            case 'self':
              if (msg.type === 'evolution') {
                next.selfStatement = msg.payload.to;
                next.circleStatus = 'evolving';
              }
              break;
            case 'pain':
              if (msg.type === 'update') {
                next.painPoints = PAIN_TYPES
                  .filter(t => msg.payload?.byType?.[t]?.avgSeverity > 0.1)
                  .map(t => ({
                    type: t,
                    intensity: msg.payload?.byType?.[t]?.avgSeverity || 0,
                    active: true,
                  }));
                if (msg.payload?.overallLevel > 0.3) next.circleStatus = 'pulsing';
              }
              break;
            case 'reverie':
              if (msg.type === 'triggered') {
                next.currentQuestion = msg.payload.question;
                next.questionCategory = msg.payload.category;
                next.circleStatus = 'reflecting';
              }
              break;
            case 'system':
              if (msg.type === 'status') {
                next.systemStatus = msg.payload?.status || 'healthy';
              }
              break;
          }

          next.lastUpdate = Date.now();
          return next;
        });
      } catch {
        // 忽略无效消息
      }
    };

    ws.onclose = () => {
      // 断线重连（3 秒后）
      setTimeout(() => {
        if (wsRef.current === ws) {
          connectWebSocket();
        }
      }, 3000);
    };
  }, [wsUrl]);

  // ---- 生命周期 ----
  useEffect(() => {
    if (useWebSocket) {
      connectWebSocket();
    } else {
      fetchState();
      const timer = setInterval(fetchState, pollIntervalMs);
      return () => clearInterval(timer);
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [useWebSocket, pollIntervalMs, connectWebSocket, fetchState]);

  // ---- 操作方法 ----
  const triggerPause = useCallback(async () => {
    setState(prev => ({ ...prev, isPaused: true, circleStatus: 'reflecting' }));
    try {
      await fetch(`${apiBaseUrl}/loop/pause`, { method: 'POST' });
    } catch { /* 优雅降级 */ }
  }, [apiBaseUrl]);

  const resumeFromPause = useCallback(async () => {
    setState(prev => ({ ...prev, isPaused: false, circleStatus: 'normal' }));
    try {
      await fetch(`${apiBaseUrl}/loop/resume`, { method: 'POST' });
    } catch { /* 优雅降级 */ }
  }, [apiBaseUrl]);

  return {
    state,
    triggerPause,
    resumeFromPause,
    refresh: fetchState,
  };
}
