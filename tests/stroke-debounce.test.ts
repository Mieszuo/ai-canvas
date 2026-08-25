import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createDebounceHandler } from '@/hooks/use-stroke-debounce';

describe('useStrokeDebounce Handler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debounces rapid stroke events and invokes callback after specified delay (1200ms)', () => {
    const callback = vi.fn();
    const debounced = createDebounceHandler(callback, 1200);

    debounced('stroke-1');
    debounced('stroke-2');
    debounced('stroke-3');

    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1199);
    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('stroke-3');
  });

  it('cancels pending timer when cancel() is invoked', () => {
    const callback = vi.fn();
    const debounced = createDebounceHandler(callback, 1200);

    debounced('stroke-1');
    debounced.cancel();

    vi.advanceTimersByTime(2000);
    expect(callback).not.toHaveBeenCalled();
  });
});
