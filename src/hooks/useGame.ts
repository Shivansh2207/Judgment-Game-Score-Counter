import { useEffect, useState } from 'react';
import type { GamePlayer, JudgmentGame } from '../models';
import { observeGame, observePlayers } from '../services/gameService';

export function useGame(gameId: string) { const [game, setGame] = useState<JudgmentGame | null>(null); const [players, setPlayers] = useState<GamePlayer[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); useEffect(() => { setLoading(true); const stopGame = observeGame(gameId, (value) => { setGame(value); setLoading(false); }); const stopPlayers = observePlayers(gameId, setPlayers); return () => { stopGame(); stopPlayers(); }; }, [gameId]); return { game, players, loading, error, setError }; }
