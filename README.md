# Judgment Scorekeeper

Judgment Scorekeeper is a production-oriented React Native/Expo scorekeeper for people playing the physical card game Judgment. It is not a digital card game and contains no dealing, virtual hands, betting, chips, currency, or gambling features.

The application supports separate Firebase-authenticated accounts, private multi-user games, guest players, live internal scoreboards, offline host drafts, rated-result confirmation, and a server-controlled universal Judgment Rating.

## Architecture

- Expo 57, React Native, Expo Router, and strict TypeScript power the mobile client.
- Firebase Authentication provides email/password sessions, password reset, verification, and AsyncStorage-backed React Native persistence.
- Cloud Firestore stores private users, sanitized public profiles, games, memberships, players, rounds, drafts, confirmations, codes, reports, and leaderboard data.
- Second-generation callable Cloud Functions in `asia-south1` own every sensitive mutation.
- Zustand persists only theme/settings and the current host draft; Firestore remains authoritative.
- Firestore listeners are limited to the signed-in profile, the current game, current players, and the user's recent game list. Old rounds and leaderboards use one-time paginated reads.

Key paths:

```text
app/                         Expo Router screens
src/domain/                  Pure rules, scoring, ranking, and rating
src/firebase/                Single client initialization and callable wrapper
src/services/                Auth, game, and leaderboard data access
src/stores/                  Auth, network, theme, and persisted draft state
functions/src/               Admin SDK authoritative functions
tests/rules/                 Firestore Emulator security tests
assets/suits/                Original suit SVG artwork
```

## Game rules implemented

For a game starting with `N` cards, the rounds are `N, N-1, …, 1`. Hukum cycles Spade, Diamond, Flower, Heart. The Ace of Spades holder starts round one, then the starter moves one seat clockwise every round.

Judgments are entered in starter order. The final player cannot choose the number that would make total judgments equal the cards in that round:

```ts
forbidden = cardsInRound - sumOfPreviousJudgments;
```

The restriction is validated in both the UI and `commitRound`. A made non-zero judgment scores `judgment × 10`; a made zero scores 10; a busted judgment scores 0. Stable operation IDs and game versions make commits retry-safe and prevent double scoring.

## Casual and rated games

Casual games allow registered users and guests, do not change universal rating, and support a clearly labeled offline draft. A draft is never presented as committed.

Rated games require a verified host, at least two joined registered players, at least five rounds, linked player slots, and final confirmation from every rated participant. Guests may play but are excluded from rating. A dispute blocks processing. `leaderboardEvents/{gameId}` and the game processing flag prevent duplicate rating updates.

## Leaderboards and rating

Every game ranks all registered and guest players by actual game points with competition ranking for ties. The universal board includes only eligible registered users.

Judgment Rating begins at 1000 and uses pairwise Elo expectations against every other registered rated participant. All deltas use the same pre-game rating snapshot, are averaged across opponents, and are rounded. The K-factor is 40 for the first 10 rated games and 24 afterward; rating cannot fall below 100. The server also maintains games, wins, podiums, points, exact judgments, busted rounds, zero successes, accuracy, best score, streak, highest rating, and provisional status.

## Firebase project and environment

Configured project: `judgement-game-dc0a9`.

```powershell
Copy-Item .env.example .env.local
npm install
npm --prefix functions install
```

The Firebase web values are identifiers used by the client and are stored in `EXPO_PUBLIC_FIREBASE_*` variables. Do not put any private server credential in an `EXPO_PUBLIC_` variable.

### Admin-key security

The local Admin SDK JSON is sensitive. Its exact filename and broad service-account patterns are in `.gitignore`, and Firebase Functions deployment also ignores those patterns. The app never imports or bundles it. Deployed Functions call `initializeApp()` and use Firebase's default runtime credentials.

For trusted local administration only, set the credential path for one shell session:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS='C:\absolute\path\to\service-account.json'
```

Never commit that environment variable. If the JSON was ever committed, pasted, logged, or shared, rotate it in Google Cloud IAM immediately.

## Firebase console setup

1. In Authentication > Sign-in method, enable Email/Password.
2. Create the default Cloud Firestore database for `judgement-game-dc0a9` in an appropriate region.
3. Ensure the project is on the Blaze plan before deploying Cloud Functions.
4. Optionally initialize Storage; initials and preset avatars work without uploads.
5. Deploy rules/indexes, then Functions:

```powershell
npx firebase-tools login
npx firebase-tools use judgement-game-dc0a9
npx firebase-tools deploy --only firestore:rules,firestore:indexes
npx firebase-tools deploy --only functions
```

Do not deploy the Admin JSON. Deployment has not succeeded unless these commands finish successfully in your environment.

### Current remote provisioning status

On 1 August 2026 the local Admin credential successfully identified the active project, but Firebase rejected service provisioning because that service account lacks `serviceusage.services.enable`; Identity Platform initialization also reported that billing is not enabled. No Auth, Firestore, Storage, or Functions deployment is claimed. Sign in as a project owner, enable Email/Password Auth and initialize Firestore in the console, grant the deployment identity the required service-usage/deployment roles, and upgrade to Blaze before deploying Functions.

## Run the app

```powershell
npm install
npx expo start
```

- Scan the QR code with Expo Go when all used native modules are supported.
- Press `a` for an Android emulator/device.
- Press `w` for web.
- iOS simulator builds require macOS; a physical iOS device can use Expo Go.
- For a development build, run `npx expo run:android` or `npx expo run:ios` after generating native projects. Native folders are intentionally ignored.

## Emulator Suite

Set `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=true` in `.env.local`, then run:

```powershell
npx firebase-tools emulators:start
```

The configured ports are Auth 9099, Firestore 8080, Functions 5001, Storage 9199, and UI 4000. Android emulators may need `10.0.2.2` instead of `127.0.0.1`; update `src/firebase/client.ts` for that development environment only.

Current Firebase CLI releases require JDK 21 or newer. Run the rules suite with:

```powershell
npx firebase-tools emulators:exec --project judgement-game-dc0a9-test --only firestore "npx jest --config jest.rules.config.js --runInBand"
```

The rules tests cover unauthenticated access, private-profile isolation, non-member game reads, confirmation ownership, client rating/round manipulation, host drafts, exact game-code retrieval, and game-code listing denial.

## Quality checks

```powershell
npx tsc --noEmit
npm test
npm run functions:build
npx expo install --check
```

Unit coverage includes the last-player restriction, scoring, Hukum, rotation, judgment order, deck limits, tied ranks, pre-game rating snapshots, provisional K-factor, averaging, and rating floor.

## Firestore security model

- Users can read only their private user document and subcollections.
- Signed-in users can read sanitized public profiles and leaderboard entries.
- Only game members can read a private game and its players/rounds.
- The host may write only their own draft from a client.
- A participant may write only their own confirmation.
- Clients cannot write games, players, completed rounds, operations, final totals, ranks, rating history, or leaderboard data.
- Game codes permit an exact authenticated `get` and deny collection listing.
- Reports require membership and are owner-readable only.

## Troubleshooting

- **Firebase environment variables are missing:** copy `.env.example` to `.env.local` and restart Expo.
- **Auth persistence warning:** use the provided `src/firebase/client.ts`; do not initialize Auth elsewhere.
- **Game changed on another device:** return to the game and resubmit from the latest version. Local drafts never overwrite newer server state silently.
- **Index required:** deploy `firestore.indexes.json` and use the console link only after reviewing the query.
- **Functions deployment blocked:** verify billing, IAM, Node 22 support, and region quotas.
- **Emulator refuses Java:** install JDK 21+ and make that Java first on `PATH` for the emulator command.
- **A rated game is disputed:** it intentionally remains unprocessed until the dispute is resolved outside the automated flow.

## Known limitations and trust boundary

This scorekeeper can validate digital consistency but cannot observe the physical cards or prove that a host marked a real-world result honestly. Confirmation and dispute provide accountability, not cryptographic proof of physical play. Google Sign-In, uploaded avatars, viewer mode, push notifications, and automated dispute resolution are intentionally outside the first release. Offline rated rounds cannot cross an authoritative commit point until the server confirms them.

## Deployment checklist

- [ ] Rotate the Admin key if it was ever exposed.
- [ ] Enable Email/Password Authentication and configure email templates.
- [ ] Create Firestore and review its region.
- [ ] Confirm Blaze billing for Functions.
- [ ] Run app type-check, unit tests, Functions build, and JDK 21 emulator rule tests.
- [ ] Deploy Firestore rules and indexes.
- [ ] Deploy Functions and verify callable region configuration.
- [ ] Create two real test accounts and complete a casual game.
- [ ] Complete and confirm a rated game with two verified accounts; verify one leaderboard event and one rating-history item per participant.
- [ ] Test a duplicate `commitRound` operation ID and confirm scores apply once.
- [ ] Test a disputed result and confirm rating remains unchanged.
- [ ] Build Android/iOS release artifacts with private credentials absent from the bundle.
