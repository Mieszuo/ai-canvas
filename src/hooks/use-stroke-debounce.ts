import { useRef, useCallback, useEffect } from 'react';

export function createDebounceHandler<T extends (...args: unknown[]) => void>(
  callback: T,
  delayMs: number = 1200
) {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      callback(...args);
      timer = null;
    }, delayMs);
  };

  debounced.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return debounced;
}

export function useStrokeDebounce<T extends (...args: unknown[]) => void>(
  callback: T,
  delayMs: number = 1200
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const debouncedRef = useRef<ReturnType<typeof createDebounceHandler> | null>(null);

  if (!debouncedRef.current) {
    debouncedRef.current = createDebounceHandler((...args: unknown[]) => {
      callbackRef.current(...args);
    }, delayMs);
  }

  useEffect(() => {
    return () => {
      debouncedRef.current?.cancel();
    };
  }, []);

  const trigger = useCallback((...args: Parameters<T>) => {
    debouncedRef.current?.(...args);
  }, []);

  return { trigger, cancel: () => debouncedRef.current?.cancel() };
}
