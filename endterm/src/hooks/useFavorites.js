import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  listFavorites,
  removeFavorite,
  toggleFavorite as toggleFavoriteRecord,
} from '../services/favoritesService.js';

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError('');
    try {
      const records = await listFavorites(user?.uid);
      if (requestSequence.current === requestId) setFavorites(records);
    } catch (loadError) {
      if (requestSequence.current === requestId)
        setError(loadError.message || 'Could not load favorites');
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

  const favoriteIds = useMemo(() => new Set(favorites.map((plant) => plant.id)), [favorites]);

  const toggleFavorite = useCallback(
    async (plant) => {
      setError('');
      try {
        const isFavorite = await toggleFavoriteRecord(user?.uid, plant);
        await refresh();
        return isFavorite;
      } catch (toggleError) {
        setError(toggleError.message || 'Could not update favorites');
        return null;
      }
    },
    [refresh, user],
  );

  const remove = useCallback(
    async (plantId) => {
      setError('');
      try {
        await removeFavorite(user?.uid, plantId);
        await refresh();
      } catch (removeError) {
        setError(removeError.message || 'Could not remove favorite');
      }
    },
    [refresh, user],
  );

  return { favorites, favoriteIds, loading, error, refresh, toggleFavorite, remove };
}
