import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { GameDraft, RoundResult } from '../models';

const emptyDraft: GameDraft = { gameId: null, phase: null, judgments: {}, results: {}, operationId: null, gameVersion: null, updatedAt: 0, queued: false };
interface DraftState extends GameDraft { begin: (gameId: string, version: number, phase: GameDraft['phase']) => void; setJudgment: (playerId: string, value: number) => void; setResult: (playerId: string, value: RoundResult) => void; queue: (operationId: string) => void; clear: () => void }
export const useGameDraftStore = create<DraftState>()(persist((set) => ({ ...emptyDraft, begin: (gameId, gameVersion, phase) => set({ ...emptyDraft, gameId, gameVersion, phase, updatedAt: Date.now() }), setJudgment: (playerId, value) => set((state) => ({ judgments: { ...state.judgments, [playerId]: value }, updatedAt: Date.now() })), setResult: (playerId, value) => set((state) => ({ results: { ...state.results, [playerId]: value }, updatedAt: Date.now() })), queue: (operationId) => set({ queued: true, operationId, updatedAt: Date.now() }), clear: () => set(emptyDraft) }), { name: 'judgment-game-draft', storage: createJSONStorage(() => AsyncStorage) }));
