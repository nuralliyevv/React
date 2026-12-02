import { useCallback, useEffect, useRef, useState } from 'react';
export function useAsync(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const sequence = useRef(0);
  const reload = useCallback(async () => {
    const current = ++sequence.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const data = await loader();
      if (sequence.current === current) setState({ data, loading: false, error: '' });
    } catch (error) {
      if (sequence.current === current)
        setState({ data: null, loading: false, error: error.message || 'Could not load data' });
    }
  }, dependencies);
  useEffect(() => {
    reload();
    return () => {
      sequence.current += 1;
    };
  }, [reload]);
  return { ...state, reload };
}
