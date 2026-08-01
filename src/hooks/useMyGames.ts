import { useEffect, useState } from 'react';
import type { JudgmentGame } from '../models';
import { observeLocalGames } from '../services/localGameStore';

export function useMyGames(uid: string | undefined) {
  const [games, setGames] = useState<JudgmentGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!uid) { setGames([]); setLoading(false); return; }
    const stopLocal = observeLocalGames(uid, (items) => { setGames(items); setLoading(false); });
    return stopLocal;
  }, [uid]);
  return { games, loading, error };
}
