import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemePreference } from '../models';

interface ThemeState { preference: ThemePreference; haptics: boolean; sounds: boolean; confirmRound: boolean; reduceMotion: boolean; setPreference: (value: ThemePreference) => void; toggle: (key: 'haptics' | 'sounds' | 'confirmRound' | 'reduceMotion') => void }
export const useThemeStore = create<ThemeState>()(persist((set) => ({ preference: 'system', haptics: true, sounds: false, confirmRound: true, reduceMotion: false, setPreference: (preference) => set({ preference }), toggle: (key) => set((state) => ({ [key]: !state[key] })) }), { name: 'judgment-settings', storage: createJSONStorage(() => AsyncStorage) }));
