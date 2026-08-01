import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';

let env: RulesTestEnvironment;
const projectId = 'judgement-game-dc0a9-test';
beforeAll(async () => { env = await initializeTestEnvironment({ projectId, firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } }); });
afterAll(async () => env.cleanup());
beforeEach(async () => { await env.clearFirestore(); await env.withSecurityRulesDisabled(async (context) => { const db = context.firestore(); await setDoc(doc(db, 'users/u1'), { uid: 'u1', email: 'one@example.com', themePreference: 'system' }); await setDoc(doc(db, 'users/u2'), { uid: 'u2', email: 'two@example.com' }); await setDoc(doc(db, 'games/g1'), { hostUid: 'u1' }); await setDoc(doc(db, 'games/g1/members/u1'), { uid: 'u1' }); await setDoc(doc(db, 'games/g1/members/u2'), { uid: 'u2' }); await setDoc(doc(db, 'gameCodes/ABC234'), { gameId: 'g1' }); await setDoc(doc(db, 'leaderboards/all-time/entries/u1'), { uid: 'u1', rating: 1000 }); }); });
test('unauthenticated access is denied', async () => assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'publicProfiles/u1'))));
test('private profiles are owner-only', async () => { await assertSucceeds(getDoc(doc(env.authenticatedContext('u1').firestore(), 'users/u1'))); await assertFails(getDoc(doc(env.authenticatedContext('u2').firestore(), 'users/u1'))); });
test('non-member cannot read a private game', async () => assertFails(getDoc(doc(env.authenticatedContext('u3').firestore(), 'games/g1'))));
test('participant cannot write another confirmation', async () => assertFails(setDoc(doc(env.authenticatedContext('u2').firestore(), 'games/g1/confirmations/u1'), { uid: 'u1', decision: 'confirmed' })));
test('client cannot change rating or write completed round', async () => { await assertFails(updateDoc(doc(env.authenticatedContext('u1').firestore(), 'leaderboards/all-time/entries/u1'), { rating: 9999 })); await assertFails(setDoc(doc(env.authenticatedContext('u1').firestore(), 'games/g1/rounds/r1'), { entries: {} })); });
test('host can write only their own draft', async () => assertSucceeds(setDoc(doc(env.authenticatedContext('u1').firestore(), 'games/g1/drafts/u1'), { gameId: 'g1', phase: 'judgment_entry', judgments: {}, results: {}, operationId: 'op1', gameVersion: 1, updatedAt: Date.now(), queued: false })));
test('exact game-code get succeeds while listing fails', async () => { const db = env.authenticatedContext('u1').firestore(); await assertSucceeds(getDoc(doc(db, 'gameCodes/ABC234'))); await assertFails(getDocs(collection(db, 'gameCodes'))); });
