import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { awardExam, resetExamScore, useExamScore } from './useExamScore.js';

it('awards each correct task once a day, including after reload and retry', () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
    resetExamScore();
    const view = renderHook(useExamScore);
    const first = [{ id: 'a', passed: true }, { id: 'b', passed: false }];
    act(() => { awardExam(first); awardExam(first); });
    expect(view.result.current).toBe(1);
    view.unmount();
    const next = renderHook(useExamScore);
    expect(next.result.current).toBe(1);
    act(() => awardExam([{ id: 'b', passed: true }]));
    expect(next.result.current).toBe(2);
    act(() => vi.advanceTimersByTime(1100));
    expect(next.result.current).toBe(0);
    act(() => awardExam(first));
    expect(next.result.current).toBe(1);
    act(resetExamScore);
    expect(next.result.current).toBe(0);
    next.unmount();
  } finally { vi.useRealTimers(); }
});
