import type { Timestamp } from 'firebase/firestore';

export type ThemePreference = 'light' | 'dark' | 'system';
export type AvatarType = 'initials' | 'preset' | 'uploaded';
export type GameMode = 'casual' | 'rated';
export type Suit = 'spade' | 'diamond' | 'flower' | 'heart';
export type RoundResult = 'made' | 'busted';
export type GameStatus = 'lobby' | 'active' | 'awaiting_confirmation' | 'confirmed' | 'disputed' | 'completed_casual' | 'cancelled';
export type GamePhase = 'setup' | 'lobby' | 'ace_selection' | 'judgment_entry' | 'judgment_review' | 'result_entry' | 'round_summary' | 'final_summary' | 'confirmation' | 'complete';
export type GameMemberRole = 'owner' | 'host' | 'participant' | 'viewer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  usernameNormalized: string;
  avatarType: AvatarType;
  avatarValue: string;
  themePreference: ThemePreference;
  emailVerified: boolean;
  leaderboardEligible: boolean;
  accountStatus: 'active' | 'suspended' | 'deleted';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type PublicProfile = Pick<UserProfile, 'uid' | 'displayName' | 'username' | 'avatarType' | 'avatarValue' | 'leaderboardEligible' | 'createdAt' | 'updatedAt'>;

export interface GamePlayerInput {
  id: string;
  type: 'registered' | 'guest';
  linkedUid: string | null;
  displayName: string;
  usernameSnapshot: string | null;
  avatarType: AvatarType;
  avatarValue: string;
  seatIndex: number;
  joined: boolean;
  ratedParticipant: boolean;
}

export interface GamePlayer extends GamePlayerInput {
  gameId: string;
  score: number;
  exactJudgments: number;
  bustedRounds: number;
  successfulZeroJudgments: number;
  finalRank: number | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface JudgmentGame {
  id: string;
  name: string;
  mode: GameMode;
  ownerUid: string;
  hostUid: string;
  memberUids: string[];
  status: GameStatus;
  phase: GamePhase;
  joinCode: string | null;
  startingCards: number;
  totalRounds: number;
  currentRoundIndex: number;
  currentStarterPlayerId: string | null;
  firstStarterPlayerId: string | null;
  aceOfSpadesPlayerId: string | null;
  seatOrder: string[];
  playerCount: number;
  registeredPlayerCount: number;
  guestPlayerCount: number;
  currentHukum: Suit | null;
  ratedEligible: boolean;
  ratedEligibilityIssues: string[];
  version: number;
  leaderboardProcessed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  startedAt: Timestamp | null;
  completedAt: Timestamp | null;
}

export interface RoundEntry {
  playerId: string;
  judgment: number;
  result: RoundResult;
  pointsEarned: number;
  totalScoreAfterRound: number;
}

export interface GameRound {
  id: string;
  gameId: string;
  roundIndex: number;
  cardsPerPlayer: number;
  hukum: Suit;
  starterPlayerId: string;
  judgmentOrder: string[];
  entries: Record<string, RoundEntry>;
  totalJudgments: number;
  operationId: string;
  status: 'completed' | 'undone';
  createdByUid: string;
  completedAt: Timestamp;
  undoneAt: Timestamp | null;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  username: string;
  avatarType: AvatarType;
  avatarValue: string;
  rating: number;
  highestRating: number;
  gamesPlayed: number;
  ratedGames: number;
  wins: number;
  podiums: number;
  totalPoints: number;
  exactJudgments: number;
  bustedRounds: number;
  zeroSuccesses: number;
  totalJudgments: number;
  accuracy: number;
  bestGameScore: number;
  currentWinStreak: number;
  eligible: boolean;
  provisional: boolean;
  ratingChange?: number;
}

export interface GameDraft {
  gameId: string | null;
  phase: GamePhase | null;
  judgments: Record<string, number>;
  results: Record<string, RoundResult>;
  operationId: string | null;
  gameVersion: number | null;
  updatedAt: number;
  queued: boolean;
}
