import { create } from 'zustand';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../models';

interface AuthState { user: User | null; profile: UserProfile | null; loading: boolean; initialized: boolean; setUser: (user: User | null) => void; setProfile: (profile: UserProfile | null) => void; setLoading: (loading: boolean) => void }
export const useAuthStore = create<AuthState>((set) => ({ user: null, profile: null, loading: true, initialized: false, setUser: (user) => set({ user, initialized: true }), setProfile: (profile) => set({ profile }), setLoading: (loading) => set({ loading }) }));
