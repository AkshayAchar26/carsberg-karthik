import { useCallback, useEffect, useState } from 'react';

export type DataStatus = 'loading' | 'populated' | 'empty' | 'error';

interface UseMockDataResult<T> {
  data: T[];
  status: DataStatus;
  errorMessage: string | null;
  retry: () => void;
}

/**
 * Simulated async data loader for Phase 1 mock JSON datasets.
 * Provides consistent loading (skeleton), empty, error, and populated states.
 * // TODO: connect API — replace static JSON loader with real REST/GraphQL fetch in backend phase.
 */
export function useMockData<T>(source: T[], delayMs = 180): UseMockDataResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [status, setStatus] = useState<DataStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setErrorMessage(null);
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        if (!Array.isArray(source)) {
          throw new Error('Unable to read studio catalog data.');
        }
        setData(source);
        setStatus(source.length === 0 ? 'empty' : 'populated');
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Something went wrong while loading data.'
        );
        setStatus('error');
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, delayMs, attempt]);

  return { data, status, errorMessage, retry };
}
