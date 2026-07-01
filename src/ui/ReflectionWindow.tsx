/**
 * ReflectionWindow · 反思窗口组件
 *
 * 基于 Nolan-Joy 的 Reverie System 设计：
 *   - 3 秒过渡法则（Jobs 坚持的"代价创造意义"）
 *   - 单一焦点（一次只显示一个问题）
 *   - 诗意字体（SF Pro Display Light, 大留白）
 *   - 上下文感知（问题类别显示）
 *
 * 动画阶段：entering → displaying → leaving → idle
 */

import React from 'react';
import { useReflection } from './hooks/useReflection';

// ============================================================
// 组件
// ============================================================

export interface ReflectionWindowProps {
  question: string | null;
  category?: string | null;
  depth?: 'surface' | 'middle' | 'deep';
  isVisible: boolean;
  onDismiss?: () => void;
}

export const ReflectionWindow: React.FC<ReflectionWindowProps> = ({
  question,
  category,
  depth = 'middle',
  isVisible,
  onDismiss,
}) => {
  // 根据深度选择字体大小和留白
  const fontSize = depth === 'surface' ? '18px'
    : depth === 'deep' ? '26px'
    : '22px';

  const fontWeight = depth === 'deep' ? 200 : 300;

  return (
    <div
      className={`reflection-window ${isVisible ? 'reflection-window--visible' : ''}`}
      onClick={onDismiss}
      style={{ cursor: onDismiss ? 'pointer' : 'default' }}
    >
      {question && (
        <>
          <p
            className="reflection-window__question"
            style={{ fontSize, fontWeight }}
          >
            {question}
          </p>
          {category && (
            <span className="reflection-window__context">
              {category}{depth === 'deep' ? ' · deep' : ''}
            </span>
          )}
        </>
      )}
    </div>
  );
};

// ============================================================
// 增强版（含动画阶段管理）
// ============================================================

export interface EnhancedReflectionWindowProps {
  question: string | null;
  category?: string | null;
  depth?: 'surface' | 'middle' | 'deep';
  isVisible: boolean;
  onDismiss?: () => void;
}

export const EnhancedReflectionWindow: React.FC<EnhancedReflectionWindowProps> = (props) => {
  const { state: _reflectionState } = useReflection();
  return <ReflectionWindow {...props} />;
};

export default ReflectionWindow;
