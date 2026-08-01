import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';

interface NetworkState { online: boolean; initialized: boolean }
export const useNetworkStore = create<NetworkState>(() => ({ online: true, initialized: false }));
let stop: (() => void) | null = null;
export function startNetworkMonitor(): () => void {
  if (stop) return stop;
  stop = NetInfo.addEventListener((state) => useNetworkStore.setState({ online: Boolean(state.isConnected && state.isInternetReachable !== false), initialized: true }));
  return () => { stop?.(); stop = null; };
}
