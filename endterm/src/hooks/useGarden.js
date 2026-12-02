import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listBeds, listPlantings } from '../services/gardenApi';
export function useGarden() {
  const { user } = useAuth();
  const [beds, setBeds] = useState([]);
  const [plantings, setPlantings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);
  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    if (!user) {
      setBeds([]);
      setPlantings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [b, p] = await Promise.all([listBeds(user.uid), listPlantings(user.uid)]);
      if (requestSequence.current === requestId) {
        setBeds(b);
        setPlantings(p);
      }
    } catch (e) {
      if (requestSequence.current === requestId)
        setError(e.message || 'Could not load your garden');
    } finally {
      if (requestSequence.current === requestId) setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    refresh();
    return () => {
      requestSequence.current += 1;
    };
  }, [refresh]);
  return { beds, setBeds, plantings, setPlantings, loading, error, refresh };
}
