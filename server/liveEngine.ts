import crypto from 'node:crypto';
import type { WebSocket } from 'ws';
import { db, awardSeal } from './db.js';

export type LiveMode = 'mixed' | 'writing' | 'quiz';
export type LiveScope = 'hiragana_basics' | 'hiragana_more' | 'katakana_basics';
export type RoomStatus = 'lobby' | 'question' | 'reveal' | 'finished';

export interface LiveRound {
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
}

export interface LiveParticipant {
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
}

export interface RoundSubmission {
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
}

export interface SlidoPoll {
  id: string;
  question: string;
  options: Array<{ id: string; text: string; votes: string[] }>;
}

export interface SlidoQuestion {
  id: string;
  authorName: string;
  hankoText: string;
  text: string;
  upvotes: string[];
  createdAt: string;
}

export interface LiveRoom {
  id: string;
  code: string;
  title: string;
  hostId: string;
  hostName: string;
  mode: LiveMode;
  scope: LiveScope;
  roundDurationSec: number;
  status: RoomStatus;
  currentRoundIndex: number;
  roundStartedAt: number | null;
  roundEndsAt: number | null;
  rounds: LiveRound[];
  participants: Map<string, LiveParticipant>;
  submissionsByRound: Map<number, Map<string, RoundSubmission>>;
  activePoll: SlidoPoll;
  qaWall: SlidoQuestion[];
  createdAt: string;
  timerHandle?: NodeJS.Timeout;
  botTimers: NodeJS.Timeout[];
}

interface KanaSample {
  char: string;
  romaji: string;
  ar: string;
  script: 'hiragana' | 'katakana';
  scope: LiveScope;
}

const LIVE_KANA_POOL: KanaSample[] = [
  // Hiragana basics (Vowels + K + S)
  { char: 'あ', romaji: 'a', ar: 'آ', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'い', romaji: 'i', ar: 'إي', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'う', romaji: 'u', ar: 'أو', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'え', romaji: 'e', ar: 'إيه', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'お', romaji: 'o', ar: 'أوه', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'か', romaji: 'ka', ar: 'كا', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'き', romaji: 'ki', ar: 'كي', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'く', romaji: 'ku', ar: 'كو', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'け', romaji: 'ke', ar: 'كيه', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'こ', romaji: 'ko', ar: 'كوه', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'さ', romaji: 'sa', ar: 'سا', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'し', romaji: 'shi', ar: 'شي', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'す', romaji: 'su', ar: 'سو', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'せ', romaji: 'se', ar: 'سيه', script: 'hiragana', scope: 'hiragana_basics' },
  { char: 'そ', romaji: 'so', ar: 'سوه', script: 'hiragana', scope: 'hiragana_basics' },
  // Hiragana more (T + N + H)
  { char: 'た', romaji: 'ta', ar: 'تا', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'ち', romaji: 'chi', ar: 'تشي', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'つ', romaji: 'tsu', ar: 'تسو', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'て', romaji: 'te', ar: 'تيه', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'と', romaji: 'to', ar: 'توه', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'な', romaji: 'na', ar: 'نا', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'に', romaji: 'ni', ar: 'ني', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'ぬ', romaji: 'nu', ar: 'نو', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'ね', romaji: 'ne', ar: 'نيه', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'の', romaji: 'no', ar: 'نوه', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'は', romaji: 'ha', ar: 'ها', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'ひ', romaji: 'hi', ar: 'هي', script: 'hiragana', scope: 'hiragana_more' },
  { char: 'ふ', romaji: 'fu', ar: 'فو', script: 'hiragana', scope: 'hiragana_more' },
  // Katakana basics
  { char: 'ア', romaji: 'a', ar: 'آ', script: 'katakana', scope: 'katakana_basics' },
  { char: 'イ', romaji: 'i', ar: 'إي', script: 'katakana', scope: 'katakana_basics' },
  { char: 'ウ', romaji: 'u', ar: 'أو', script: 'katakana', scope: 'katakana_basics' },
  { char: 'エ', romaji: 'e', ar: 'إيه', script: 'katakana', scope: 'katakana_basics' },
  { char: 'オ', romaji: 'o', ar: 'أوه', script: 'katakana', scope: 'katakana_basics' },
  { char: 'カ', romaji: 'ka', ar: 'كا', script: 'katakana', scope: 'katakana_basics' },
  { char: 'キ', romaji: 'ki', ar: 'كي', script: 'katakana', scope: 'katakana_basics' },
  { char: 'ク', romaji: 'ku', ar: 'كو', script: 'katakana', scope: 'katakana_basics' },
  { char: 'ケ', romaji: 'ke', ar: 'كيه', script: 'katakana', scope: 'katakana_basics' },
  { char: 'コ', romaji: 'ko', ar: 'كوه', script: 'katakana', scope: 'katakana_basics' },
];

const DEMO_BOTS = [
  { id: 'bot-sara', name: 'سارة العتيبي', hankoText: '桜', hankoColor: '#C83E37' },
  { id: 'bot-omar', name: 'عمر الغامدي', hankoText: '海', hankoColor: '#162447' },
  { id: 'bot-noura', name: 'نورة الحربي', hankoText: '月', hankoColor: '#141414' },
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateRounds(mode: LiveMode, scope: LiveScope, count: number, durationSec: number): LiveRound[] {
  const pool =
    scope === 'hiragana_more'
      ? LIVE_KANA_POOL.filter((k) => k.script === 'hiragana')
      : LIVE_KANA_POOL.filter((k) => k.scope === scope);

  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));
  return selected.map((target, index) => {
    let type: 'quiz' | 'writing';
    if (mode === 'writing') type = 'writing';
    else if (mode === 'quiz') type = 'quiz';
    else type = index % 2 === 1 ? 'writing' : 'quiz';

    if (type === 'writing') {
      return {
        index,
        type: 'writing',
        promptAr: `اكتب الحرف "${target.ar}" (${target.romaji}) بقلمك الآن`,
        targetChar: target.char,
        targetRomaji: target.romaji,
        targetArabic: target.ar,
        script: target.script,
        durationSec: Math.max(durationSec, 25),
      };
    }

    const distractors = shuffle(pool.filter((k) => k.char !== target.char)).slice(0, 3);
    const askForChar = index % 4 === 2;
    const rawOptions = shuffle([target, ...distractors]);

    if (askForChar) {
      return {
        index,
        type: 'quiz',
        promptAr: `أي حرف ياباني يُنطق "${target.ar}" (${target.romaji})؟`,
        targetChar: target.char,
        targetRomaji: target.romaji,
        targetArabic: target.ar,
        script: target.script,
        options: rawOptions.map((o) => ({ id: o.char, label: o.char })),
        correctOptionId: target.char,
        durationSec,
      };
    }

    return {
      index,
      type: 'quiz',
      promptAr: 'ما هو النطق الصحيح لهذا الحرف الياباني؟',
      targetChar: target.char,
      targetRomaji: target.romaji,
      targetArabic: target.ar,
      script: target.script,
      options: rawOptions.map((o) => ({ id: o.char, label: o.ar, sub: o.romaji })),
      correctOptionId: target.char,
      durationSec,
    };
  });
}

class LiveEngine {
  private rooms = new Map<string, LiveRoom>();
  private roomSockets = new Map<string, Set<WebSocket>>();

  constructor() {
    this.seedOpenRoom();
  }

  private seedOpenRoom(): void {
    const code = '2026';
    if (this.rooms.has(code)) return;
    const room = this.createRoomInternal({
      code,
      title: 'جلسة المبتدئين التفاعلية — حروف الهيراغانا الأولى',
      hostId: 'bot-sara',
      hostName: 'سارة العتيبي',
      hostHankoText: '桜',
      hostHankoColor: '#C83E37',
      hostUserId: null,
      mode: 'mixed',
      scope: 'hiragana_basics',
      roundCount: 6,
      roundDurationSec: 25,
      hostIsBot: true,
    });
    // Add two friendly classmates already waiting in lobby
    for (const bot of DEMO_BOTS.slice(1)) {
      room.participants.set(bot.id, {
        id: bot.id,
        userId: null,
        name: bot.name,
        hankoText: bot.hankoText,
        hankoColor: bot.hankoColor,
        score: 0,
        streak: 0,
        lastDelta: 0,
        isBot: true,
        isHost: false,
        answeredCurrent: false,
      });
    }
    room.activePoll.options[0].votes.push('bot-sara', 'bot-omar');
    room.activePoll.options[1].votes.push('bot-noura');
    room.qaWall.push({
      id: 'qa-welcome',
      authorName: 'سارة العتيبي',
      hankoText: '桜',
      text: 'أهلاً بالجميع! جهّزوا قلم الآيباد — الجولات تجمع بين سرعة التعرف ودقة كتابة الحروف.',
      upvotes: ['bot-omar', 'bot-noura'],
      createdAt: new Date().toISOString(),
    });
  }

  private generateCode(): string {
    let code = '';
    do {
      code = String(Math.floor(1000 + Math.random() * 9000));
    } while (this.rooms.has(code));
    return code;
  }

  private createRoomInternal(opts: {
    code?: string;
    title: string;
    hostId: string;
    hostName: string;
    hostHankoText: string;
    hostHankoColor: string;
    hostUserId: number | null;
    mode: LiveMode;
    scope: LiveScope;
    roundCount: number;
    roundDurationSec: number;
    hostIsBot?: boolean;
  }): LiveRoom {
    const code = opts.code ?? this.generateCode();
    const rounds = generateRounds(opts.mode, opts.scope, opts.roundCount, opts.roundDurationSec);
    const room: LiveRoom = {
      id: crypto.randomUUID(),
      code,
      title: opts.title,
      hostId: opts.hostId,
      hostName: opts.hostName,
      mode: opts.mode,
      scope: opts.scope,
      roundDurationSec: opts.roundDurationSec,
      status: 'lobby',
      currentRoundIndex: 0,
      roundStartedAt: null,
      roundEndsAt: null,
      rounds,
      participants: new Map(),
      submissionsByRound: new Map(),
      activePoll: {
        id: crypto.randomUUID(),
        question: 'أي مجموعة حروف تفضلون نركز عليها في الجلسة القادمة؟',
        options: [
          { id: 'opt1', text: 'حروف العلة وصف الكاف (あ・か)', votes: [] },
          { id: 'opt2', text: 'صف السين والتاء (さ・た)', votes: [] },
          { id: 'opt3', text: 'بداية الكاتاكانا (ア・カ)', votes: [] },
        ],
      },
      qaWall: [],
      createdAt: new Date().toISOString(),
      botTimers: [],
    };

    room.participants.set(opts.hostId, {
      id: opts.hostId,
      userId: opts.hostUserId,
      name: opts.hostName,
      hankoText: opts.hostHankoText,
      hankoColor: opts.hostHankoColor,
      score: 0,
      streak: 0,
      lastDelta: 0,
      isBot: Boolean(opts.hostIsBot),
      isHost: true,
      answeredCurrent: false,
    });

    this.rooms.set(code, room);
    return room;
  }

  createRoom(opts: {
    title: string;
    hostId: string;
    hostName: string;
    hostHankoText: string;
    hostHankoColor: string;
    hostUserId: number | null;
    mode: LiveMode;
    scope: LiveScope;
    roundCount: number;
    roundDurationSec: number;
  }): LiveRoom {
    return this.createRoomInternal(opts);
  }

  listRooms() {
    return Array.from(this.rooms.values()).map((r) => ({
      code: r.code,
      title: r.title,
      hostName: r.hostName,
      mode: r.mode,
      scope: r.scope,
      status: r.status,
      participantsCount: r.participants.size,
      totalRounds: r.rounds.length,
      currentRoundIndex: r.currentRoundIndex,
    }));
  }

  getRoom(code: string): LiveRoom | undefined {
    return this.rooms.get(code.trim());
  }

  subscribeSocket(code: string, ws: WebSocket): void {
    const clean = code.trim();
    if (!this.roomSockets.has(clean)) {
      this.roomSockets.set(clean, new Set());
    }
    this.roomSockets.get(clean)!.add(ws);
    const room = this.rooms.get(clean);
    if (room && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'room_state', room: this.serializeRoom(room) }));
    }
  }

  unsubscribeSocket(code: string, ws: WebSocket): void {
    const set = this.roomSockets.get(code.trim());
    if (set) {
      set.delete(ws);
      if (set.size === 0) this.roomSockets.delete(code.trim());
    }
  }

  broadcastRoom(room: LiveRoom): void {
    const set = this.roomSockets.get(room.code);
    if (!set || set.size === 0) return;
    const payload = JSON.stringify({ type: 'room_state', room: this.serializeRoom(room) });
    for (const ws of set) {
      if (ws.readyState === 1) {
        ws.send(payload);
      }
    }
  }

  joinRoom(
    code: string,
    participant: {
      id: string;
      userId: number | null;
      name: string;
      hankoText: string;
      hankoColor: string;
    }
  ): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;

    if (!room.participants.has(participant.id)) {
      // Remove any demo bot that shares the same display name to avoid duplicate chips
      for (const [pid, existing] of room.participants.entries()) {
        if (existing.isBot && existing.name === participant.name) {
          room.participants.delete(pid);
          if (room.hostId === pid) {
            room.hostId = participant.id;
          }
        }
      }

      // If the seeded room only has bots as host, promote first real participant so they can control start/next!
      const currentHost = room.participants.get(room.hostId);
      const shouldTakeHost = !currentHost || Boolean(currentHost.isBot);
      if (shouldTakeHost && currentHost) {
        currentHost.isHost = false;
        room.hostId = participant.id;
      }

      room.participants.set(participant.id, {
        id: participant.id,
        userId: participant.userId,
        name: participant.name,
        hankoText: participant.hankoText,
        hankoColor: participant.hankoColor,
        score: 0,
        streak: 0,
        lastDelta: 0,
        isBot: false,
        isHost: shouldTakeHost,
        answeredCurrent: false,
      });
      this.broadcastRoom(room);
    }
    return room;
  }

  addDemoClassmates(code: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;
    for (const bot of DEMO_BOTS) {
      if (!room.participants.has(bot.id)) {
        room.participants.set(bot.id, {
          id: bot.id,
          userId: null,
          name: bot.name,
          hankoText: bot.hankoText,
          hankoColor: bot.hankoColor,
          score: 0,
          streak: 0,
          lastDelta: 0,
          isBot: true,
          isHost: false,
          answeredCurrent: false,
        });
      }
    }
    this.broadcastRoom(room);
    return room;
  }

  startSession(code: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;
    this.clearTimers(room);
    // Reset scores for replay
    for (const p of room.participants.values()) {
      p.score = 0;
      p.streak = 0;
      p.lastDelta = 0;
      p.answeredCurrent = false;
    }
    room.submissionsByRound.clear();
    room.rounds = generateRounds(room.mode, room.scope, room.rounds.length, room.roundDurationSec);
    this.beginRound(room, 0);
    return room;
  }

  nextStep(code: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;

    if (room.status === 'question') {
      this.revealCurrentRound(room);
      return room;
    }

    if (room.status === 'reveal') {
      const nextIdx = room.currentRoundIndex + 1;
      if (nextIdx >= room.rounds.length) {
        this.finishRoom(room);
      } else {
        this.beginRound(room, nextIdx);
      }
      return room;
    }

    if (room.status === 'finished') {
      return this.startSession(code);
    }

    return room;
  }

  private clearTimers(room: LiveRoom): void {
    if (room.timerHandle) {
      clearTimeout(room.timerHandle);
      room.timerHandle = undefined;
    }
    for (const t of room.botTimers) clearTimeout(t);
    room.botTimers = [];
  }

  private beginRound(room: LiveRoom, roundIndex: number): void {
    this.clearTimers(room);
    room.currentRoundIndex = roundIndex;
    room.status = 'question';
    const round = room.rounds[roundIndex];
    const now = Date.now();
    room.roundStartedAt = now;
    room.roundEndsAt = now + round.durationSec * 1000;
    room.submissionsByRound.set(roundIndex, new Map());
    for (const p of room.participants.values()) {
      p.answeredCurrent = false;
      p.lastDelta = 0;
    }

    // Schedule auto-reveal when timer ends
    room.timerHandle = setTimeout(() => {
      if (room.status === 'question' && room.currentRoundIndex === roundIndex) {
        this.revealCurrentRound(room);
      }
    }, round.durationSec * 1000);

    // Schedule bot responses for lively demo experience
    for (const p of room.participants.values()) {
      if (!p.isBot) continue;
      const delayMs = 2500 + Math.floor(Math.random() * Math.min(round.durationSec * 650, 9500));
      const t = setTimeout(() => {
        if (room.status !== 'question' || room.currentRoundIndex !== roundIndex) return;
        if (round.type === 'quiz' && round.options) {
          const isCorrect = Math.random() < 0.78;
          const choice = isCorrect
            ? round.correctOptionId!
            : (round.options.find((o) => o.id !== round.correctOptionId)?.id ?? round.correctOptionId!);
          this.submitAnswer(room.code, p.id, { optionId: choice });
        } else {
          const acc = 74 + Math.floor(Math.random() * 23);
          this.submitAnswer(room.code, p.id, {
            accuracy: acc,
            drawingDataUrl: this.makeBotCalligraphySvg(round.targetChar, p.hankoColor),
          });
        }
      }, delayMs);
      room.botTimers.push(t);
    }

    this.broadcastRoom(room);
  }

  private makeBotCalligraphySvg(char: string, color: string): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
      <rect width="180" height="180" fill="#FFFFFF"/>
      <line x1="90" y1="0" x2="90" y2="180" stroke="#E8DFD1" stroke-dasharray="4 4"/>
      <line x1="0" y1="90" x2="180" y2="90" stroke="#E8DFD1" stroke-dasharray="4 4"/>
      <text x="90" y="124" text-anchor="middle" font-family="serif" font-size="108" fill="${color}" opacity="0.88">${char}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  submitAnswer(
    code: string,
    participantId: string,
    payload: { optionId?: string; accuracy?: number; drawingDataUrl?: string }
  ): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room || room.status !== 'question') return null;

    const participant = room.participants.get(participantId);
    if (!participant) return null;

    const round = room.rounds[room.currentRoundIndex];
    const submissions = room.submissionsByRound.get(room.currentRoundIndex)!;
    if (submissions.has(participantId)) return room;

    const now = Date.now();
    const responseMs = Math.max(400, now - (room.roundStartedAt ?? now));
    const speedRatio = Math.max(0.2, 1 - responseMs / (round.durationSec * 1000));

    let isCorrect = false;
    let accuracy = 0;
    let points = 0;

    if (round.type === 'quiz') {
      isCorrect = payload.optionId === round.correctOptionId;
      accuracy = isCorrect ? 100 : 0;
      if (isCorrect) {
        points = Math.round(550 + 450 * speedRatio);
      }
    } else {
      accuracy = Math.max(0, Math.min(100, Math.round(Number(payload.accuracy ?? 0))));
      isCorrect = accuracy >= 55;
      if (isCorrect) {
        points = Math.round(accuracy * 8 + 200 * speedRatio);
      } else {
        points = Math.round(accuracy * 3);
      }
    }

    participant.score += points;
    participant.lastDelta = points;
    participant.streak = isCorrect ? participant.streak + 1 : 0;
    participant.answeredCurrent = true;

    submissions.set(participantId, {
      participantId: participant.id,
      participantName: participant.name,
      hankoText: participant.hankoText,
      hankoColor: participant.hankoColor,
      type: round.type,
      optionId: payload.optionId,
      drawingDataUrl: payload.drawingDataUrl,
      accuracy,
      isCorrect,
      points,
      responseMs,
    });

    // If everyone answered, reveal immediately!
    const allAnswered = Array.from(room.participants.values()).every((p) => p.answeredCurrent);
    if (allAnswered) {
      this.revealCurrentRound(room);
    } else {
      this.broadcastRoom(room);
    }

    return room;
  }

  private revealCurrentRound(room: LiveRoom): void {
    this.clearTimers(room);
    room.status = 'reveal';
    room.roundEndsAt = null;
    this.broadcastRoom(room);
  }

  private finishRoom(room: LiveRoom): void {
    this.clearTimers(room);
    room.status = 'finished';
    room.roundEndsAt = null;

    const ranked = Array.from(room.participants.values()).sort((a, b) => b.score - a.score);
    const winner = ranked[0];

    // Credit real logged-in users in SQLite + award Live Dojo Hanko Seal!
    const updateUser = db.prepare(`
      UPDATE users
      SET total_points = total_points + ?,
          weekly_points = weekly_points + ?
      WHERE id = ?
    `);

    for (const p of ranked) {
      if (p.userId && !p.isBot && p.score > 0) {
        const earned = Math.max(25, Math.round(p.score / 12));
        updateUser.run(earned, earned, p.userId);
        awardSeal(p.userId, 'live_dojo', 'مشارك الجلسة الحية', '会', '#C83E37');
        if (winner && winner.id === p.id) {
          awardSeal(p.userId, 'live_champion', 'متصدر الجلسة الحية', '勝', '#162447');
        }
      }
    }

    db.prepare(
      `INSERT INTO live_rooms_history (code, title, host_name, participants_count, winner_name)
       VALUES (?, ?, ?, ?, ?)`
    ).run(room.code, room.title, room.hostName, room.participants.size, winner?.name ?? '');

    this.broadcastRoom(room);
  }

  votePoll(code: string, participantId: string, optionId: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;
    for (const opt of room.activePoll.options) {
      opt.votes = opt.votes.filter((v) => v !== participantId);
      if (opt.id === optionId) {
        opt.votes.push(participantId);
      }
    }
    this.broadcastRoom(room);
    return room;
  }

  createPoll(code: string, question: string, optionTexts: string[]): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;
    const cleanOptions = optionTexts.map((t) => t.trim()).filter(Boolean).slice(0, 4);
    if (!question.trim() || cleanOptions.length < 2) return null;
    room.activePoll = {
      id: crypto.randomUUID(),
      question: question.trim(),
      options: cleanOptions.map((text, idx) => ({ id: `opt-${idx}`, text, votes: [] })),
    };
    this.broadcastRoom(room);
    return room;
  }

  postQuestion(code: string, authorName: string, hankoText: string, text: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room || !text.trim()) return null;
    room.qaWall.unshift({
      id: crypto.randomUUID(),
      authorName,
      hankoText,
      text: text.trim().slice(0, 240),
      upvotes: [],
      createdAt: new Date().toISOString(),
    });
    if (room.qaWall.length > 30) room.qaWall.pop();
    this.broadcastRoom(room);
    return room;
  }

  upvoteQuestion(code: string, questionId: string, voterId: string): LiveRoom | null {
    const room = this.rooms.get(code.trim());
    if (!room) return null;
    const item = room.qaWall.find((q) => q.id === questionId);
    if (!item) return null;
    if (item.upvotes.includes(voterId)) {
      item.upvotes = item.upvotes.filter((id) => id !== voterId);
    } else {
      item.upvotes.push(voterId);
    }
    room.qaWall.sort((a, b) => b.upvotes.length - a.upvotes.length);
    this.broadcastRoom(room);
    return room;
  }

  serializeRoom(room: LiveRoom) {
    const currentRound = room.rounds[room.currentRoundIndex] ?? null;
    const roundSubs = room.submissionsByRound.get(room.currentRoundIndex);
    const submissions = roundSubs ? Array.from(roundSubs.values()) : [];

    // Hide correct answer during 'question' status
    const safeRound = currentRound
      ? {
          ...currentRound,
          correctOptionId: room.status === 'question' ? undefined : currentRound.correctOptionId,
        }
      : null;

    const optionDistribution: Record<string, number> = {};
    if (currentRound?.options) {
      for (const opt of currentRound.options) optionDistribution[opt.id] = 0;
      for (const sub of submissions) {
        if (sub.optionId && optionDistribution[sub.optionId] !== undefined) {
          optionDistribution[sub.optionId] += 1;
        }
      }
    }

    const leaderboard = Array.from(room.participants.values()).sort((a, b) => b.score - a.score);

    return {
      id: room.id,
      code: room.code,
      title: room.title,
      hostId: room.hostId,
      hostName: room.hostName,
      mode: room.mode,
      scope: room.scope,
      roundDurationSec: room.roundDurationSec,
      status: room.status,
      currentRoundIndex: room.currentRoundIndex,
      totalRounds: room.rounds.length,
      roundEndsAt: room.roundEndsAt,
      serverNow: Date.now(),
      currentRound: safeRound,
      participants: leaderboard,
      answeredCount: submissions.length,
      submissions: room.status === 'question' ? [] : submissions,
      optionDistribution: room.status === 'question' ? {} : optionDistribution,
      activePoll: room.activePoll,
      qaWall: room.qaWall,
    };
  }
}

export const liveEngine = new LiveEngine();
