export type UserGender = 'male' | 'female';

export interface User {
  id: number;
  name: string;
  email: string;
  gender: UserGender;
  hankoText: string;
  hankoColor: string;
  bio: string;
  totalPoints: number;
  weeklyPoints: number;
  totalStrokes: number;
  avgAccuracy: number;
  rankTitle: string;
  rankJp: string;
  nextRankPoints: number | null;
  masteredCount: number;
  weeklyReminderOptIn?: boolean;
  createdAt: string;
}

export type PracticeScript =
  | 'hiragana'
  | 'katakana'
  | 'hangul_consonants'
  | 'hangul_vowels'
  | 'hanzi';

export interface CharacterProgressItem {
  charId: string;
  script: PracticeScript;
  mastery: number;
  attempts: number;
  bestAccuracy: number;
  mastered: number;
  lastPracticedAt: string;
}

export interface PracticeLogItem {
  id: number;
  charId: string;
  script: string;
  mode: string;
  accuracy: number;
  strokesCount: number;
  pointsEarned: number;
  createdAt: string;
}

export interface UserSeal {
  sealKey: string;
  title: string;
  kanji: string;
  color: string;
  earnedAt: string;
}

export interface LeaderboardEntry extends User {
  rank: number;
  isCurrentUser: boolean;
}

export interface CollaborativeGoal {
  id: number;
  title: string;
  description: string;
  scriptFilter: string;
  targetCount: number;
  currentCount: number;
  badgeName: string;
  badgeKanji: string;
  endsAt: string;
  myContribution: number;
  topContributors: Array<{
    name: string;
    hankoText: string;
    hankoColor: string;
    total: number;
  }>;
}

export interface LiveRoomSummary {
  code: string;
  title: string;
  hostName: string;
  mode: 'mixed' | 'writing' | 'quiz';
  scope: 'hiragana_basics' | 'hiragana_more' | 'katakana_basics';
  status: 'lobby' | 'question' | 'reveal' | 'finished';
  participantsCount: number;
  totalRounds: number;
  currentRoundIndex: number;
}

export interface LiveRoomState {
  id: string;
  code: string;
  title: string;
  hostId: string;
  hostName: string;
  mode: 'mixed' | 'writing' | 'quiz';
  scope: 'hiragana_basics' | 'hiragana_more' | 'katakana_basics';
  roundDurationSec: number;
  status: 'lobby' | 'question' | 'reveal' | 'finished';
  currentRoundIndex: number;
  totalRounds: number;
  roundEndsAt: number | null;
  serverNow: number;
  currentRound: {
    index: number;
    type: 'quiz' | 'writing';
    promptAr: string;
    targetChar: string;
    targetRomaji: string;
    targetArabic: string;
    script: 'hiragana' | 'katakana';
    options?: Array<{ id: string; label: string; sub?: string }>;
    correctOptionId?: string;
    durationSec: number;
  } | null;
  participants: Array<{
    id: string;
    userId: number | null;
    name: string;
    hankoText: string;
    hankoColor: string;
    score: number;
    streak: number;
    lastDelta: number;
    isBot: boolean;
    isHost: boolean;
    answeredCurrent: boolean;
  }>;
  answeredCount: number;
  submissions: Array<{
    participantId: string;
    participantName: string;
    hankoText: string;
    hankoColor: string;
    type: 'quiz' | 'writing';
    optionId?: string;
    drawingDataUrl?: string;
    accuracy: number;
    isCorrect: boolean;
    points: number;
    responseMs: number;
  }>;
  optionDistribution: Record<string, number>;
  activePoll: {
    id: string;
    question: string;
    options: Array<{ id: string; text: string; votes: string[] }>;
  };
  qaWall: Array<{
    id: string;
    authorName: string;
    hankoText: string;
    text: string;
    upvotes: string[];
    createdAt: string;
  }>;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.');
  }
  return data as T;
}

export const api = {
  getMe: () => request<{ user: User | null }>('/api/auth/me'),
  getAuthProviders: () => request<{ linkedin: boolean; google: boolean }>('/api/auth/providers'),
  register: (body: {
    name: string;
    email: string;
    password: string;
    hankoText: string;
    hankoColor: string;
    gender: UserGender;
  }) => request<{ user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (body: {
    name?: string;
    bio?: string;
    hankoText?: string;
    hankoColor?: string;
    gender?: UserGender;
    weeklyReminderOptIn?: boolean;
  }) => request<{ user: User }>('/api/profile', { method: 'PATCH', body: JSON.stringify(body) }),
  sendTestReminderEmail: () =>
    request<{ ok: boolean; messageId?: string }>('/api/reminders/test', { method: 'POST' }),
  deleteAccount: (confirm: string) =>
    request<{ ok: boolean }>('/api/account', {
      method: 'DELETE',
      body: JSON.stringify({ confirm }),
    }),

  getProgress: () =>
    request<{
      progress: CharacterProgressItem[];
      recentLogs: PracticeLogItem[];
      seals: UserSeal[];
    }>('/api/progress'),

  submitPractice: (body: {
    charId: string;
    script: PracticeScript;
    mode: 'trace' | 'memory' | 'free';
    accuracy: number;
    strokesCount: number;
  }) =>
    request<{
      saved: boolean;
      pointsEarned: number;
      mastery?: number;
      mastered?: boolean;
      accuracy: number;
      previousBest: number;
      bestAccuracy: number;
      improved: boolean;
      isFirstAttempt: boolean;
      newSeals: Array<{ title: string; kanji: string }>;
      user?: User;
      guestNote?: string;
    }>('/api/practice', { method: 'POST', body: JSON.stringify(body) }),

  getLeaderboard: (period: 'all' | 'weekly') =>
    request<{ period: string; entries: LeaderboardEntry[] }>(`/api/leaderboard?period=${period}`),

  getGoals: () => request<{ goals: CollaborativeGoal[] }>('/api/goals'),

  // Live Kahoot + Slido Sessions
  getLiveRooms: () =>
    request<{
      rooms: LiveRoomSummary[];
      recentHistory: Array<{
        code: string;
        title: string;
        hostName: string;
        participantsCount: number;
        winnerName: string;
        createdAt: string;
      }>;
    }>('/api/live/rooms'),

  createLiveRoom: (body: {
    title: string;
    mode: 'mixed' | 'writing' | 'quiz';
    scope: 'hiragana_basics' | 'hiragana_more' | 'katakana_basics';
    roundCount: number;
    roundDurationSec: number;
    guestName?: string;
    clientId?: string;
  }) =>
    request<{ room: LiveRoomState; participantId: string }>('/api/live/rooms', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  joinLiveRoom: (code: string, body: { guestName?: string; clientId?: string }) =>
    request<{ room: LiveRoomState; participantId: string }>(
      `/api/live/rooms/${encodeURIComponent(code)}/join`,
      { method: 'POST', body: JSON.stringify(body) }
    ),

  addLiveBots: (code: string) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/bots`, {
      method: 'POST',
    }),

  startLiveRoom: (code: string) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/start`, {
      method: 'POST',
    }),

  nextLiveStep: (code: string) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/next`, {
      method: 'POST',
    }),

  submitLiveAnswer: (
    code: string,
    body: {
      participantId: string;
      optionId?: string;
      accuracy?: number;
      drawingDataUrl?: string;
    }
  ) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/answer`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  voteLivePoll: (code: string, body: { participantId: string; optionId: string }) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/poll/vote`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  createLivePoll: (code: string, body: { question: string; options: string[] }) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/poll`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  postLiveQA: (code: string, body: { authorName?: string; text: string }) =>
    request<{ room: LiveRoomState }>(`/api/live/rooms/${encodeURIComponent(code)}/qa`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  upvoteLiveQA: (code: string, questionId: string, body: { participantId: string }) =>
    request<{ room: LiveRoomState }>(
      `/api/live/rooms/${encodeURIComponent(code)}/qa/${encodeURIComponent(questionId)}/upvote`,
      { method: 'POST', body: JSON.stringify(body) }
    ),
};
