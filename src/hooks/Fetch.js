import { useState, useEffect, useCallback } from 'react';
import { request } from '../api/guest';

export function useFetch(path) {
  const [result, setResult] = useState({ path: null, data: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    request(path, { signal: controller.signal })
      .then((data) => {
        if (!ignore) setResult({ path, data, error: null });
      })
      .catch((e) => {
        if (!ignore && e.name !== 'AbortError') {
          setResult({ path, data: null, error: e.message });
        }
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [path, reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  // поки результат не для поточного path, значить іде завантаження
  const loading = result.path !== path;

  return {
    data: loading ? null : result.data,
    loading,
    error: loading ? null : result.error,
    refetch,
  };
}
