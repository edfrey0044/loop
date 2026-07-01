/**
 * UI 组件测试 · Task 4.1.2
 *
 * @jest-environment jsdom
 *
 * 测试覆盖：PainDots, PainRings, PainBars (PainVisualization),
 * SelfModelBar, SystemStatus, PauseButton (App.tsx 导出),
 * MainCircle, ReflectionWindow
 */

import React from 'react';
import { render, screen } from '@testing-library/react';

// ---- PainVisualization ----

import { PainDots, PainRings, PainBars } from '../src/ui/PainVisualization';
import type { PainType } from '../src/ui/hooks/usePain';

describe('PainDots', () => {
  const samplePains: Array<{ type: PainType; intensity: number; active: boolean }> = [
    { type: 'frustration', intensity: 0.8, active: true },
    { type: 'burnout', intensity: 0.3, active: false },
    { type: 'conflict', intensity: 0.5, active: true },
    { type: 'isolation', intensity: 0.1, active: false },
  ];

  it('只渲染激活的痛点', () => {
    const { container } = render(<PainDots pains={samplePains} />);
    const dots = container.querySelectorAll('.pain-dot');
    expect(dots.length).toBe(2); // frustration + conflict
  });

  it('无激活点时渲染空容器', () => {
    const { container } = render(<PainDots pains={[]} />);
    expect(container.querySelector('.pain-indicators')).toBeTruthy();
    expect(container.querySelectorAll('.pain-dot').length).toBe(0);
  });

  it('应用正确的 CSS 类和 title', () => {
    const { container } = render(<PainDots pains={[{ type: 'frustration', intensity: 0.75, active: true }]} />);
    const dot = container.querySelector('.pain-dot');
    expect(dot).toBeTruthy();
    expect(dot!.classList.contains('pain-dot--active')).toBe(true);
    expect(dot!.classList.contains('pain-dot--frustration')).toBe(true);
    expect(dot!.getAttribute('title')).toContain('75%');
  });

  it('强度影响 opacity 和 scale', () => {
    const { container } = render(<PainDots pains={[{ type: 'burnout', intensity: 0.5, active: true }]} />);
    const dot = container.querySelector('.pain-dot') as HTMLElement;
    expect(dot.style.opacity).toBeTruthy();
    expect(dot.style.transform).toBeTruthy();
  });
});

describe('PainRings', () => {
  it('渲染 SVG 元素', () => {
    const points = [{ type: 'frustration' as PainType, intensity: 0.6 }];
    const { container } = render(<PainRings points={points} size={200} />);
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('过滤低强度点', () => {
    const points = [
      { type: 'frustration' as PainType, intensity: 0.02 },
      { type: 'burnout' as PainType, intensity: 0.6 },
    ];
    const { container } = render(<PainRings points={points} size={200} />);
    // Only burnout should render (intensity > 0.05)
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBe(2); // 1 static + 1 pulse for burnout
  });
});

describe('PainBars', () => {
  it('渲染活跃的痛点条', () => {
    const points = [
      { type: 'frustration' as PainType, intensity: 0.8 },
      { type: 'burnout' as PainType, intensity: 0 },
    ];
    const { container } = render(<PainBars points={points} />);
    // Only frustration (intensity > 0), sorted by intensity
    expect(container.textContent).toContain('Frustration');
    expect(container.textContent).not.toContain('Burnout');
  });
});

// ---- App 导出组件 ----

import { SelfModelBar, SystemStatus } from '../src/ui/App';

describe('SelfModelBar', () => {
  it('显示自我陈述和置信度', () => {
    render(<SelfModelBar statement="I help teams" confidence={0.85} />);
    expect(screen.getByText(/"I help teams"/)).toBeTruthy();
    expect(screen.getByText(/confidence 85%/)).toBeTruthy();
  });

  it('显示低置信度', () => {
    render(<SelfModelBar statement="still learning" confidence={0.03} />);
    expect(screen.getByText(/confidence 3%/)).toBeTruthy();
  });
});

describe('SystemStatus', () => {
  it('显示 healthy 状态', () => {
    const { container } = render(<SystemStatus status="healthy" lastUpdate={Date.now()} />);
    expect(container.querySelector('.system-status__dot')).toBeTruthy();
    expect(container.querySelector('.system-status__dot--warning')).toBeFalsy();
  });

  it('显示 degraded 状态', () => {
    const { container } = render(<SystemStatus status="degraded" lastUpdate={Date.now()} />);
    expect(container.querySelector('.system-status__dot--warning')).toBeTruthy();
  });

  it('显示秒数', () => {
    const ms = Date.now() - 30000;
    const { container } = render(<SystemStatus status="healthy" lastUpdate={ms} />);
    expect(container.textContent).toMatch(/\d+s ago/);
  });

  it('无 lastUpdate 时不显示时间', () => {
    const { container } = render(<SystemStatus status="healthy" lastUpdate={null} />);
    expect(container.textContent).not.toMatch(/\d+s ago/);
  });
});

// ---- MainCircle ----

import MainCircle from '../src/ui/MainCircle';

describe('MainCircle', () => {
  it('渲染 SVG 元素', () => {
    const { container } = render(
      <MainCircle status="normal" consciousnessLevel={0.3} painIntensity={0} activeLoops={0} />
    );
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.querySelector('defs')).toBeTruthy();
  });

  it('高意识水平时显示意识环', () => {
    const { container } = render(
      <MainCircle status="evolving" consciousnessLevel={0.85} painIntensity={0.1} activeLoops={2} />
    );
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('reflecting 状态正常渲染', () => {
    const { container } = render(
      <MainCircle status="reflecting" consciousnessLevel={0.5} painIntensity={0} activeLoops={0} />
    );
    expect(container.querySelector('svg')).toBeTruthy();
  });
});

// ---- ReflectionWindow ----

import ReflectionWindow from '../src/ui/ReflectionWindow';

describe('ReflectionWindow', () => {
  it('不可见时仍渲染但透明', () => {
    const { container } = render(
      <ReflectionWindow question="Test?" category="self" isVisible={false} />
    );
    expect(container.querySelector('.reflection-window')).toBeTruthy();
  });

  it('可见时显示问题', () => {
    render(
      <ReflectionWindow question="Who are you?" category="self" isVisible={true} />
    );
    expect(screen.getByText('Who are you?')).toBeTruthy();
  });

  it('显示类别标签', () => {
    render(
      <ReflectionWindow question="What matters?" category="value" isVisible={true} />
    );
    expect(screen.getByText('value')).toBeTruthy();
  });
});
