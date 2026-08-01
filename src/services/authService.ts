import { createUserWithEmailAndPassword, deleteUser, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, firestore } from '../firebase/client';
import { callFunction } from '../firebase/calls';
import type { UserProfile } from '../models';
import { normalizeUsername } from '../validation';

export async function registerAccount(input: { displayName: string; username: string; email: string; password: string }): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  const displayName = input.displayName.trim();
  const username = normalizeUsername(input.username);
  try {
    // Keep the Firebase Auth profile useful even when the optional profile
    // callable has not been deployed yet. The app can still run casual games
    // locally while the server-side profile is provisioned later.
    await updateProfile(credential.user, { displayName });
    await callFunction('claimUsername', { displayName, username });
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
    if (!['functions/not-found', 'functions/unavailable'].includes(code)) {
      await deleteUser(credential.user).catch(() => undefined);
      throw error;
    }
    // Functions are optional for the offline/local-first experience. Do not
    // delete a valid Auth account just because the callable is unavailable.
  }
  try {
    await sendEmailVerification(credential.user);
    return credential.user;
  } catch (error) {
    await deleteUser(credential.user).catch(() => undefined);
    throw error;
  }
}

export const login = (email: string, password: string) => signInWithEmailAndPassword(auth, email.trim(), password);
export const logout = () => signOut(auth);
export const sendReset = (email: string) => sendPasswordResetEmail(auth, email.trim());
export const resendVerification = () => auth.currentUser ? sendEmailVerification(auth.currentUser) : Promise.reject(new Error('No signed-in user.'));
export async function refreshVerification(): Promise<boolean> { await auth.currentUser?.reload(); return auth.currentUser?.emailVerified ?? false; }

export function observeAuth(callback: (user: User | null) => void): () => void { return onAuthStateChanged(auth, callback); }
export function observeProfile(uid: string, callback: (profile: UserProfile | null) => void): () => void {
  return onSnapshot(doc(firestore, 'users', uid), (snapshot) => callback(snapshot.exists() ? snapshot.data() as UserProfile : null));
}
