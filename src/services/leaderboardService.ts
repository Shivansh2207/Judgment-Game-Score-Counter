import { collection, getDocs, limit, orderBy, query, startAfter, where, type DocumentSnapshot } from 'firebase/firestore';
import { firestore } from '../firebase/client';
import { callFunction } from '../firebase/calls';
import type { LeaderboardEntry } from '../models';

export type LeaderboardMetric = 'rating' | 'wins' | 'accuracy' | 'totalPoints' | 'gamesPlayed';
export async function loadLeaderboard(boardId: string, metric: LeaderboardMetric, after?: DocumentSnapshot): Promise<{ entries: LeaderboardEntry[]; cursor: DocumentSnapshot | null }> {
  const constraints = [where('eligible', '==', true), orderBy(metric, 'desc'), ...(after ? [startAfter(after)] : []), limit(25)];
  const snapshot = await getDocs(query(collection(firestore, 'leaderboards', boardId, 'entries'), ...constraints));
  return { entries: snapshot.docs.map((item) => item.data() as LeaderboardEntry), cursor: snapshot.docs.at(-1) ?? null };
}
export const getCurrentRank = (boardId = 'all-time') => callFunction<{ boardId: string }, { entry: LeaderboardEntry | null; rank: number | null }>('getCurrentLeaderboardRank', { boardId });
