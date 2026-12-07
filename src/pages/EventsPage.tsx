import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Radio,
  Users,
  Plus,
  LogIn,
  Timer,
  Send,
  ThumbsUp,
  BarChart3,
  MessageSquare,
  Trophy,
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  Target,
  Play,
  ArrowRight,
  UserPlus,
  Copy,
  Check,
} from 'lucide-react';
import {
  api,
  type CollaborativeGoal,
  type LiveRoomState,
  type LiveRoomSummary,
  type User,
} from '../lib/api';
import { KANA_BY_CHAR } from '../data/kanaData';
import { WritingCanvas } from '../components/WritingCanvas';
import { HankoBadge } from '../components/HankoBadge';
import { speakJapanese } from '../lib/strokeEvaluator';
import { useGender } from '../lib/gender';

interface EventsPageProps {
  user: User | null;
  onGoToLessons: () => void;
  onRefreshUser: () => void;
}

function getOrCreateClientId(): string {
  const key = 'sumi_live_client_id';
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const created = `guest-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(key, created);
  return created;
}

export const EventsPage: React.FC<EventsPageProps> = ({
  user,
  onGoToLessons,
  onRefreshUser,
}) => {
  const { g } = useGender();
  const [tab, setTab] = useState<'live' | 'goals'>(() =>
    new URLSearchParams(window.location.search).get('tab') === 'goals' ? 'goals' : 'live'
  );

  useEffect(() => {
    if (window.location.pathname !== '/events') return;
    const nextUrl = tab === 'goals' ? '/events?tab=goals' : '/events';
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [tab]);
  const [rooms, setRooms] = useState<LiveRoomSummary[]>([]);
  const [recentHistory, setRecentHistory] = useState<
    Array<{
      code: string;
      title: string;
      hostName: string;
      participantsCount: number;
      winnerName: string;
    }>
  >([]);
  const [goals, setGoals] = useState<CollaborativeGoal[]>([]);

  // Active live room state
  const [activeRoom, setActiveRoom] = useState<LiveRoomState | null>(null);
  const [participantId, setParticipantId] = useState<string>('');
  const [pinInput, setPinInput] = useState('');
  const [guestName, setGuestName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Create room modal/panel state
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('جلسة كتابة وتحدي الهيراغانا');
  const [newMode, setNewMode] = useState<'mixed' | 'writing' | 'quiz'>('mixed');
  const [newScope, setNewScope] = useState<'hiragana_basics' | 'hiragana_more' | 'katakana_basics'>(
    'hiragana_basics'
  );
  const [newRounds, setNewRounds] = useState(5);
  const [newDuration, setNewDuration] = useState(25);

  // In-room interactions (Kahoot + Slido)
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [writingSubmitted, setWritingSubmitted] = useState(false);
  const [sideTab, setSideTab] = useState<'poll' | 'qa'>('poll');
  const [qaInput, setQaInput] = useState('');
  const [showNewPoll, setShowNewPoll] = useState(false);
  const [pollQ, setPollQ] = useState('');
  const [pollOpts, setPollOpts] = useState(['', '', '']);

  const wsRef = useRef<WebSocket | null>(null);
  const clientId = useMemo(() => getOrCreateClientId(), []);

  const loadLobbyDirectory = async () => {
    try {
      const [roomsRes, goalsRes] = await Promise.all([api.getLiveRooms(), api.getGoals()]);
      setRooms(roomsRes.rooms);
      setRecentHistory(roomsRes.recentHistory);
      setGoals(goalsRes.goals);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadLobbyDirectory();
    const timer = setInterval(loadLobbyDirectory, 8000);
    return () => clearInterval(timer);
  }, []);

  // Connect WebSocket when inside an active live room
  useEffect(() => {
    if (!activeRoom?.code) return;

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(activeRoom.code)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'room_state' && msg.room) {
          setActiveRoom(msg.room);
          if (msg.room.status === 'finished') {
            onRefreshUser();
          }
        }
      } catch {
        // ignore
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [activeRoom?.code]);

  // Reset local submission flags when round changes
  useEffect(() => {
    setSelectedOption(null);
    setWritingSubmitted(false);
    if (activeRoom?.status === 'question' && activeRoom.currentRound?.targetChar) {
      speakJapanese(activeRoom.currentRound.targetChar);
    }
  }, [activeRoom?.currentRoundIndex, activeRoom?.status]);

  // Countdown clock for active round
  useEffect(() => {
    if (!activeRoom || activeRoom.status !== 'question' || !activeRoom.roundEndsAt) {
      setSecondsLeft(0);
      return;
    }
    const offset = activeRoom.serverNow ? activeRoom.serverNow - Date.now() : 0;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil(((activeRoom.roundEndsAt ?? 0) - (Date.now() + offset)) / 1000)
      );
      setSecondsLeft(remaining);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [activeRoom?.roundEndsAt, activeRoom?.status, activeRoom?.serverNow]);

  const handleJoinRoom = async (codeToJoin: string) => {
    setErrorMsg(null);
    const clean = codeToJoin.trim();
    if (!clean) {
      setErrorMsg(g('أدخلي رمز الغرفة المكون من 4 أرقام.', 'أدخل رمز الغرفة المكون من 4 أرقام.'));
      return;
    }
    try {
      const res = await api.joinLiveRoom(clean, {
        guestName: user?.name || guestName || 'متعلم ضيف',
        clientId,
      });
      setActiveRoom(res.room);
      setParticipantId(res.participantId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر الانضمام للغرفة.');
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await api.createLiveRoom({
        title: newTitle,
        mode: newMode,
        scope: newScope,
        roundCount: newRounds,
        roundDurationSec: newDuration,
        guestName: user?.name || guestName || 'مضيف الجلسة',
        clientId,
      });
      setActiveRoom(res.room);
      setParticipantId(res.participantId);
      setShowCreate(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إنشاء الجلسة.');
    }
  };

  const handleCopyCode = () => {
    if (!activeRoom) return;
    navigator.clipboard?.writeText(activeRoom.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  // ---------------- INSIDE AN ACTIVE LIVE ROOM (KAHOOT + SLIDO) ----------------
  if (activeRoom) {
    const myPid = user ? `user-${user.id}` : participantId;
    const isHost = activeRoom.hostId === myPid;
    const round = activeRoom.currentRound;
    const roundKana = round ? KANA_BY_CHAR.get(round.targetChar) : null;
    const totalPollVotes = activeRoom.activePoll.options.reduce((s, o) => s + o.votes.length, 0);

    return (
      <div className="space-y-5">
        {/* Live Room Top Header */}
        <div className="bg-navy text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveRoom(null);
                loadLobbyDirectory();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
              title="العودة لقائمة الفعاليات"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-vermilion px-2.5 py-0.5 rounded-full">
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>جلسة مباشرة</span>
                </span>
                <span className="text-xs text-washi/75">
                  الجولة {Math.min(activeRoom.currentRoundIndex + 1, activeRoom.totalRounds)} /{' '}
                  {activeRoom.totalRounds}
                </span>
              </div>
              <h2 className="font-bold text-base sm:text-lg mt-0.5">{activeRoom.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-2 bg-white text-navy px-3.5 py-2 rounded-xl font-bold text-sm hover:bg-washi transition"
              title="نسخ رمز الانضمام"
            >
              <span className="text-xs text-ink-muted font-medium">رمز الدخول:</span>
              <span className="tracking-widest text-vermilion">{activeRoom.code}</span>
              {copiedCode ? (
                <Check className="w-3.5 h-3.5 text-navy" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-ink-muted" />
              )}
            </button>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-2 rounded-xl text-xs font-medium">
              <Users className="w-4 h-4 text-washi" />
              <span>{activeRoom.participants.length} مشارك</span>
            </div>
          </div>
        </div>

        {/* 2-Column Live Stage (Left/Main: Kahoot Rounds | Side: Slido Poll & Q&A) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* MAIN STAGE */}
          <div className="lg:col-span-8 space-y-4">
            {/* STATUS: LOBBY */}
            {activeRoom.status === 'lobby' && (
              <div className="bg-white border border-washi-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-washi text-navy text-xs font-semibold border border-washi-border">
                    <span>قاعة الانتظار · ادعُ أصدقاءك برمز الدخول</span>
                  </div>
                  <div className="text-5xl sm:text-6xl font-bold tracking-[0.25em] text-navy font-mono py-2">
                    {activeRoom.code}
                  </div>
                  <p className="text-sm text-ink-muted">
                    يمكن للمشاركين فتح الموقع على الآيباد أو الجوال وإدخال هذا الرمز للانضمام فوراً.
                  </p>
                </div>

                {/* Participants Grid */}
                <div className="bg-washi/60 border border-washi-border rounded-2xl p-4">
                  <div className="text-xs font-bold text-navy mb-3 flex items-center justify-between">
                    <span>المشاركون في الجلسة ({activeRoom.participants.length})</span>
                    {isHost && (
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await api.addLiveBots(activeRoom.code);
                          setActiveRoom(r.room);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-vermilion hover:underline"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>إضافة متنافسين للتجربة</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {activeRoom.participants.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-2 bg-white border border-washi-border px-3 py-2 rounded-xl shadow-2xs"
                      >
                        <HankoBadge text={p.hankoText} color={p.hankoColor} size="sm" />
                        <div>
                          <div className="text-sm font-semibold text-ink flex items-center gap-1.5">
                            <span>{p.name}</span>
                            {p.isHost && (
                              <span className="text-[10px] bg-navy text-white px-1.5 py-0.5 rounded-md">
                                المضيف
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Host Start Controls */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {isHost ? (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await api.startLiveRoom(activeRoom.code);
                        setActiveRoom(r.room);
                      }}
                      className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-vermilion text-white font-bold text-base shadow-sm hover:bg-vermilion-dark transition"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>بدء الجلسة الآن</span>
                    </button>
                  ) : (
                    <div className="text-sm text-navy bg-washi px-5 py-3 rounded-2xl border border-washi-border">
                      بانتظار المضيف لبدء الجلسة... يمكنك التصويت في الاستطلاع الجانبي أثناء الانتظار!
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STATUS: ACTIVE QUESTION / WRITING ROUND */}
            {activeRoom.status === 'question' && round && (
              <div className="bg-white border border-washi-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
                {/* Timer + Progress Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-navy text-white">
                      {round.type === 'writing' ? 'جولة كتابة بالقلم' : 'سؤال سريع'}
                    </span>
                    <span className="text-xs text-ink-muted">
                      أجاب {activeRoom.answeredCount} / {activeRoom.participants.length}
                    </span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-sm ${
                      secondsLeft <= 6
                        ? 'bg-vermilion text-white animate-pulse'
                        : 'bg-washi text-navy border border-washi-border'
                    }`}
                  >
                    <Timer className="w-4 h-4" />
                    <span>{secondsLeft} ث</span>
                  </div>
                </div>

                {/* Countdown bar */}
                <div className="h-2 rounded-full bg-washi-deep overflow-hidden">
                  <div
                    className="h-full bg-vermilion transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((secondsLeft / round.durationSec) * 100))}%`,
                    }}
                  />
                </div>

                {/* Prompt */}
                <div className="text-center space-y-3 py-1">
                  <h3 className="text-lg sm:text-xl font-bold text-navy">{round.promptAr}</h3>

                  {round.type === 'quiz' && !round.promptAr.includes('أي حرف') && (
                    <div className="inline-flex flex-col items-center gap-2 bg-washi border border-washi-border px-10 py-5 rounded-3xl">
                      <span className="font-jp-hand text-7xl text-navy leading-none">
                        {round.targetChar}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakJapanese(round.targetChar)}
                        className="inline-flex items-center gap-1 text-xs text-vermilion font-semibold hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>إعادة الصوت</span>
                      </button>
                    </div>
                  )}

                  {round.type === 'quiz' && round.promptAr.includes('أي حرف') && (
                    <button
                      type="button"
                      onClick={() => speakJapanese(round.targetChar)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-sm font-medium hover:bg-navy-light transition"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>استمع للنطق</span>
                    </button>
                  )}
                </div>

                {/* QUIZ OPTIONS (Refined Kahoot-style 2x2 grid in Navy/Vermilion/Ink/Beige!) */}
                {round.type === 'quiz' && round.options && (
                  <div className="grid grid-cols-2 gap-3">
                    {round.options.map((opt, idx) => {
                      const palettes = [
                        'bg-navy text-white border-navy hover:bg-navy-light',
                        'bg-vermilion text-white border-vermilion hover:bg-vermilion-dark',
                        'bg-ink text-white border-ink hover:bg-neutral-800',
                        'bg-washi-deep text-navy border-navy/25 hover:bg-washi-border',
                      ];
                      const chosen = selectedOption === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(selectedOption)}
                          onClick={async () => {
                            setSelectedOption(opt.id);
                            const r = await api.submitLiveAnswer(activeRoom.code, {
                              participantId: myPid,
                              optionId: opt.id,
                            });
                            setActiveRoom(r.room);
                          }}
                          className={`p-5 sm:p-6 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-1 shadow-xs ${
                            palettes[idx % 4]
                          } ${
                            selectedOption && !chosen ? 'opacity-40 scale-[0.98]' : ''
                          } ${chosen ? 'ring-4 ring-vermilion/40 scale-[1.02]' : ''}`}
                        >
                          <span className="text-2xl sm:text-3xl font-bold font-jp-hand">
                            {opt.label}
                          </span>
                          {opt.sub && (
                            <span className="text-xs opacity-80 uppercase tracking-wider">
                              {opt.sub}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* LIVE APPLE PENCIL WRITING ROUND */}
                {round.type === 'writing' && roundKana && (
                  <div className="flex flex-col items-center">
                    {writingSubmitted ? (
                      <div className="text-center py-8 space-y-2 bg-washi/60 border border-washi-border rounded-2xl w-full">
                        <CheckCircle2 className="w-10 h-10 text-navy mx-auto" />
                        <p className="font-bold text-navy">تم إرسال خطك للجلسة!</p>
                        <p className="text-xs text-ink-muted">
                          بانتظار بقية المشاركين لعرض معرض الخطوط والنتائج...
                        </p>
                      </div>
                    ) : (
                      <WritingCanvas
                        kana={roundKana}
                        mode="live"
                        compact
                        submitLabel="إرسال خطي للجلسة"
                        onComplete={async (res) => {
                          setWritingSubmitted(true);
                          const r = await api.submitLiveAnswer(activeRoom.code, {
                            participantId: myPid,
                            accuracy: res.accuracy,
                            drawingDataUrl: res.dataUrl,
                          });
                          setActiveRoom(r.room);
                        }}
                      />
                    )}
                  </div>
                )}

                {isHost && (
                  <div className="flex justify-end pt-2 border-t border-washi-border">
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await api.nextLiveStep(activeRoom.code);
                        setActiveRoom(r.room);
                      }}
                      className="text-xs font-semibold text-navy bg-washi px-4 py-2 rounded-xl border border-washi-border hover:bg-washi-deep"
                    >
                      إنهاء الجولة وعرض النتائج الآن
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STATUS: REVEAL (SLIDO DISTRIBUTION + LIVE CALLIGRAPHY GALLERY + STANDINGS) */}
            {activeRoom.status === 'reveal' && round && (
              <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-vermilion">نتائج الجولة</span>
                    <h3 className="text-xl font-bold text-navy mt-0.5">
                      الحرف الصحيح:{' '}
                      <span className="font-jp-hand text-3xl mx-1">{round.targetChar}</span> (
                      {round.targetArabic} · {round.targetRomaji})
                    </h3>
                  </div>
                  {isHost && (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await api.nextLiveStep(activeRoom.code);
                        setActiveRoom(r.room);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition"
                    >
                      {activeRoom.currentRoundIndex + 1 >= activeRoom.totalRounds
                        ? 'عرض التتويج النهائي'
                        : 'الجولة التالية ←'}
                    </button>
                  )}
                </div>

                {/* Slido-style Answer Distribution Bar Chart for Quiz */}
                {round.type === 'quiz' && round.options && (
                  <div className="space-y-2.5 bg-washi/55 border border-washi-border rounded-2xl p-4">
                    <div className="text-xs font-bold text-navy mb-2">توزيع إجابات المشاركين</div>
                    {round.options.map((opt) => {
                      const count = activeRoom.optionDistribution[opt.id] ?? 0;
                      const total = Math.max(1, activeRoom.submissions.length);
                      const pct = Math.round((count / total) * 100);
                      const isCorrect = opt.id === round.correctOptionId;
                      return (
                        <div key={opt.id} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-semibold flex items-center gap-1.5 text-ink">
                              {isCorrect ? (
                                <CheckCircle2 className="w-4 h-4 text-navy" />
                              ) : (
                                <XCircle className="w-4 h-4 text-ink-muted/40" />
                              )}
                              <span className="font-jp-hand">{opt.label}</span>
                              {opt.sub && <span className="text-xs text-ink-muted">({opt.sub})</span>}
                            </span>
                            <span className="text-xs font-bold text-navy">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-3 rounded-full bg-washi-deep overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isCorrect ? 'bg-navy' : 'bg-vermilion/45'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Live Calligraphy Submissions Gallery for Writing Round! */}
                {round.type === 'writing' && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-navy">معرض خطوط المشاركين في هذه الجولة</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {activeRoom.submissions.map((sub) => (
                        <div
                          key={sub.participantId}
                          className="bg-washi/40 border border-washi-border rounded-2xl p-3 flex flex-col items-center gap-2"
                        >
                          {sub.drawingDataUrl ? (
                            <img
                              src={sub.drawingDataUrl}
                              alt={`خط ${sub.participantName}`}
                              className="w-28 h-28 rounded-xl border border-washi-border bg-white object-contain"
                            />
                          ) : (
                            <div className="w-28 h-28 rounded-xl bg-washi flex items-center justify-center text-xs text-ink-muted">
                              بدون رسم
                            </div>
                          )}
                          <div className="text-center">
                            <div className="text-xs font-bold text-ink">{sub.participantName}</div>
                            <div className="text-[11px] text-vermilion font-semibold">
                              دقة {sub.accuracy}% · +{sub.points} نقطة
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Round Mini-Leaderboard */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-navy">الترتيب الحالي</div>
                  {activeRoom.participants.slice(0, 5).map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-2xl border ${
                        p.id === myPid
                          ? 'bg-navy text-white border-navy'
                          : 'bg-washi/50 border-washi-border text-ink'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-sm">#{idx + 1}</span>
                        <HankoBadge
                          text={p.hankoText}
                          color={p.id === myPid ? '#F5EFE6' : p.hankoColor}
                          size="sm"
                        />
                        <span className="font-semibold text-sm">{p.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold">
                        {p.lastDelta > 0 && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-vermilion text-white">
                            +{p.lastDelta}
                          </span>
                        )}
                        <span>{p.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STATUS: FINISHED PODIUM */}
            {activeRoom.status === 'finished' && (
              <div className="bg-white border border-washi-border rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vermilion-soft text-vermilion text-xs font-bold">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>انتهت الجلسة المباشرة</span>
                  </div>
                  <h3 className="text-2xl font-bold text-navy">منصة التتويج الهادئة</h3>
                  <p className="text-xs text-ink-muted">
                    تمت إضافة نقاط الإتقان وختم الجلسة الحية (会) لحسابات المشاركين المسجلين!
                  </p>
                </div>

                {/* Top 3 Podium */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
                  {activeRoom.participants.slice(0, 3).map((p, idx) => (
                    <div
                      key={p.id}
                      className={`rounded-2xl p-4 border flex flex-col items-center gap-2 ${
                        idx === 0
                          ? 'bg-navy text-white border-navy sm:order-2 sm:-translate-y-2 shadow-md'
                          : idx === 1
                            ? 'bg-washi border-washi-border text-navy sm:order-1'
                            : 'bg-white border-washi-border text-ink sm:order-3'
                      }`}
                    >
                      <span className="text-xs font-bold opacity-80">المركز {idx + 1}</span>
                      <HankoBadge
                        text={p.hankoText}
                        color={idx === 0 ? '#F5EFE6' : p.hankoColor}
                        size="md"
                      />
                      <div className="font-bold text-sm">{p.name}</div>
                      <div className="text-lg font-bold text-vermilion">{p.score} نقطة</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {isHost && (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await api.startLiveRoom(activeRoom.code);
                        setActiveRoom(r.room);
                      }}
                      className="px-6 py-2.5 rounded-xl bg-vermilion text-white font-bold text-sm hover:bg-vermilion-dark transition"
                    >
                      جولة جديدة بنفس الغرفة
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoom(null);
                      loadLobbyDirectory();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-washi text-navy font-semibold text-sm border border-washi-border hover:bg-washi-deep transition"
                  >
                    العودة للفعاليات
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SIDE PANEL: SLIDO LIVE POLL & Q&A WALL */}
          <div className="lg:col-span-4 bg-white border border-washi-border rounded-3xl p-4 shadow-xs space-y-4">
            <div className="flex bg-washi rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setSideTab('poll')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                  sideTab === 'poll' ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>التصويت المباشر</span>
              </button>
              <button
                type="button"
                onClick={() => setSideTab('qa')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                  sideTab === 'qa' ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>الأسئلة والتفاعل ({activeRoom.qaWall.length})</span>
              </button>
            </div>

            {sideTab === 'poll' ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-sm text-navy leading-snug">
                    {activeRoom.activePoll.question}
                  </h4>
                  <span className="text-[11px] text-ink-muted shrink-0">
                    {totalPollVotes} صوت
                  </span>
                </div>
                <div className="space-y-2">
                  {activeRoom.activePoll.options.map((opt) => {
                    const pct =
                      totalPollVotes > 0 ? Math.round((opt.votes.length / totalPollVotes) * 100) : 0;
                    const voted = opt.votes.includes(myPid);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={async () => {
                          const r = await api.voteLivePoll(activeRoom.code, {
                            participantId: myPid,
                            optionId: opt.id,
                          });
                          setActiveRoom(r.room);
                        }}
                        className={`w-full text-right p-3 rounded-2xl border transition relative overflow-hidden ${
                          voted
                            ? 'border-vermilion bg-vermilion-soft/40'
                            : 'border-washi-border bg-washi/40 hover:border-navy/30'
                        }`}
                      >
                        <div
                          className="absolute inset-y-0 right-0 bg-navy/10 transition-all duration-500 pointer-events-none"
                          style={{ width: `${pct}%` }}
                        />
                        <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-ink">{opt.text}</span>
                          <span className="font-bold text-navy">{pct}%</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {isHost && (
                  <div className="pt-2 border-t border-washi-border">
                    {!showNewPoll ? (
                      <button
                        type="button"
                        onClick={() => setShowNewPoll(true)}
                        className="text-xs font-semibold text-vermilion hover:underline"
                      >
                        + طرح تصويت مباشر جديد
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <input
                          value={pollQ}
                          onChange={(e) => setPollQ(e.target.value)}
                          placeholder="سؤال التصويت..."
                          className="w-full px-3 py-2 text-xs rounded-xl border border-washi-border bg-washi/40 focus:outline-none focus:border-navy"
                        />
                        {pollOpts.map((val, i) => (
                          <input
                            key={i}
                            value={val}
                            onChange={(e) => {
                              const next = [...pollOpts];
                              next[i] = e.target.value;
                              setPollOpts(next);
                            }}
                            placeholder={`الخيار ${i + 1}`}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border border-washi-border focus:outline-none focus:border-navy"
                          />
                        ))}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await api.createLivePoll(activeRoom.code, {
                                question: pollQ,
                                options: pollOpts,
                              });
                              setActiveRoom(r.room);
                              setShowNewPoll(false);
                              setPollQ('');
                              setPollOpts(['', '', '']);
                            }}
                            className="flex-1 py-1.5 rounded-xl bg-navy text-white text-xs font-semibold"
                          >
                            نشر التصويت
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowNewPoll(false)}
                            className="px-3 py-1.5 rounded-xl bg-washi text-xs"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!qaInput.trim()) return;
                    const r = await api.postLiveQA(activeRoom.code, {
                      authorName: user?.name || guestName || 'مشارك',
                      text: qaInput,
                    });
                    setActiveRoom(r.room);
                    setQaInput('');
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                    placeholder={g('اطرحي سؤالاً أو رسالة للجلسة...', 'اطرح سؤالاً أو رسالة للجلسة...')}
                    className="flex-1 px-3 py-2 rounded-xl border border-washi-border bg-washi/40 text-xs focus:outline-none focus:border-navy"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-navy text-white hover:bg-vermilion transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <div className="space-y-2 max-h-[340px] overflow-y-auto pl-1">
                  {activeRoom.qaWall.length === 0 ? (
                    <p className="text-xs text-center text-ink-muted py-6">
                      {g('لا توجد أسئلة بعد — كوني أول من يشارك!', 'لا توجد أسئلة بعد — كن أول من يشارك!')}
                    </p>
                  ) : (
                    activeRoom.qaWall.map((q) => {
                      const upvoted = q.upvotes.includes(myPid);
                      return (
                        <div
                          key={q.id}
                          className="p-3 rounded-2xl bg-washi/50 border border-washi-border space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-navy">{q.authorName}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                const r = await api.upvoteLiveQA(activeRoom.code, q.id, {
                                  participantId: myPid,
                                });
                                setActiveRoom(r.room);
                              }}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition ${
                                upvoted
                                  ? 'bg-vermilion text-white'
                                  : 'bg-white text-ink-muted border border-washi-border hover:text-navy'
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span>{q.upvotes.length}</span>
                            </button>
                          </div>
                          <p className="text-xs text-ink leading-relaxed">{q.text}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- EVENTS HUB DIRECTORY ----------------
  return (
    <div className="space-y-6">
      {/* Events Hero */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-4 -bottom-8 font-jp-serif text-[130px] text-white/5 select-none pointer-events-none">
          集会
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-vermilion px-3 py-1 rounded-full">
              <Radio className="w-3.5 h-3.5" />
              <span>تفاعل حي + تحديات مجتمعية</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">الفعاليات الجماعية</h1>
            <p className="text-sm text-washi/80 leading-relaxed">
              {g(
                'انضمي لجلسات كتابة واختبارات جماعية مباشرة برمز دخول، أو ساهمي معنا في الأهداف التعاونية الأسبوعية.',
                'انضم لجلسات كتابة واختبارات جماعية مباشرة برمز دخول، أو ساهم معنا في الأهداف التعاونية الأسبوعية.'
              )}
            </p>
          </div>

          <div className="flex bg-navy-dark/70 border border-white/15 rounded-2xl p-1.5 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setTab('live')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                tab === 'live' ? 'bg-washi text-navy' : 'text-washi/75 hover:text-white'
              }`}
            >
              الجلسات المباشرة
            </button>
            <button
              type="button"
              onClick={() => setTab('goals')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                tab === 'goals' ? 'bg-washi text-navy' : 'text-washi/75 hover:text-white'
              }`}
            >
              التحديات التعاونية
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-vermilion-soft border border-vermilion/30 text-vermilion-dark px-4 py-3 rounded-2xl text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: KAHOOT / SLIDO LIVE SESSIONS */}
      {tab === 'live' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Join by PIN + Create Session */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                <LogIn className="w-5 h-5 text-vermilion" />
                <span>{g('انضمي برمز الغرفة (PIN)', 'انضم برمز الغرفة (PIN)')}</span>
              </h2>
              {!user && (
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    اسمك في الجلسة
                  </label>
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={g('مثال: ميمونة', 'مثال: عمر')}
                    className="w-full px-4 py-2.5 rounded-xl border border-washi-border bg-washi/40 text-sm focus:outline-none focus:border-navy"
                  />
                </div>
              )}
              <div className="flex gap-2">
                <input
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder={g('أدخلي الرمز مثل 2026', 'أدخل الرمز مثل 2026')}
                  className="flex-1 px-4 py-3 rounded-xl border border-washi-border bg-washi/40 text-base font-bold tracking-widest text-center focus:outline-none focus:border-navy"
                />
                <button
                  type="button"
                  onClick={() => handleJoinRoom(pinInput)}
                  className="px-6 py-3 rounded-xl bg-navy text-white font-bold text-sm hover:bg-vermilion transition"
                >
                  دخول
                </button>
              </div>
            </div>

            {/* Host / Create New Live Session */}
            <div className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                  <Plus className="w-5 h-5 text-vermilion" />
                  <span>{g('أنشئي جلسة تفاعلية جديدة', 'أنشئ جلسة تفاعلية جديدة')}</span>
                </h2>
                {!showCreate && (
                  <button
                    type="button"
                    onClick={() => setShowCreate(true)}
                    className="px-4 py-2 rounded-xl bg-vermilion text-white text-xs font-bold hover:bg-vermilion-dark transition"
                  >
                    إعداد جلسة
                  </button>
                )}
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                {g(
                  'استضيفي تحدياً مباشراً لصديقاتك أو للمجتمع: اختاري نوع الجولات (كتابة بالقلم أو اختبار سريع أو مختلط) وشاركي رمز الغرفة!',
                  'استضف تحدياً مباشراً لأصدقائك أو للمجتمع: اختر نوع الجولات (كتابة بالقلم أو اختبار سريع أو مختلط) وشارك رمز الغرفة!'
                )}
              </p>

              {showCreate && (
                <form onSubmit={handleCreateRoom} className="space-y-3 pt-2 border-t border-washi-border">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">عنوان الجلسة</label>
                    <input
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 rounded-xl border border-washi-border text-sm focus:outline-none focus:border-navy"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1">نوع التحدي</label>
                      <select
                        value={newMode}
                        onChange={(e) => setNewMode(e.target.value as 'mixed' | 'writing' | 'quiz')}
                        className="w-full px-3 py-2 rounded-xl border border-washi-border text-xs bg-white"
                      >
                        <option value="mixed">مختلط (كتابة + اختبار سريع)</option>
                        <option value="writing">تحدي كتابة بالقلم فقط</option>
                        <option value="quiz">اختبار نطق وتعرف سريع</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1">الحروف المشمولة</label>
                      <select
                        value={newScope}
                        onChange={(e) =>
                          setNewScope(
                            e.target.value as 'hiragana_basics' | 'hiragana_more' | 'katakana_basics'
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-washi-border text-xs bg-white"
                      >
                        <option value="hiragana_basics">الهيراغانا الأساسية (あ・か・さ)</option>
                        <option value="hiragana_more">الهيراغانا المتوسعة</option>
                        <option value="katakana_basics">بداية الكاتاكانا (ア・カ)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1">
                        عدد الجولات: {newRounds}
                      </label>
                      <input
                        type="range"
                        min={3}
                        max={8}
                        value={newRounds}
                        onChange={(e) => setNewRounds(Number(e.target.value))}
                        className="w-full accent-vermilion"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1">
                        مدة الجولة: {newDuration} ث
                      </label>
                      <input
                        type="range"
                        min={15}
                        max={45}
                        step={5}
                        value={newDuration}
                        onChange={(e) => setNewDuration(Number(e.target.value))}
                        className="w-full accent-navy"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-vermilion text-white text-sm font-bold hover:bg-vermilion-dark transition"
                    >
                      إنشاء وفتح القاعة
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      className="px-4 py-2.5 rounded-xl bg-washi text-navy text-sm font-medium"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Open Active Live Rooms */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-navy flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-vermilion" />
              <span>الجلسات المفتوحة الآن</span>
            </h2>
            <div className="space-y-3">
              {rooms.map((rm) => (
                <div
                  key={rm.code}
                  className="bg-white border border-washi-border rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-navy/35 transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg bg-vermilion-soft text-vermilion">
                        PIN: {rm.code}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-washi text-navy font-medium">
                        {rm.mode === 'mixed'
                          ? 'كتابة + اختبار'
                          : rm.mode === 'writing'
                            ? 'كتابة بالقلم'
                            : 'اختبار سريع'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {rm.status === 'lobby' ? 'بانتظار البدء' : rm.status === 'finished' ? 'منتهية (قابلة للإعادة)' : 'جارية الآن'}
                      </span>
                    </div>
                    <h3 className="font-bold text-navy text-base">{rm.title}</h3>
                    <div className="text-xs text-ink-muted flex items-center gap-3">
                      <span>المضيف: {rm.hostName}</span>
                      <span>•</span>
                      <span>{rm.participantsCount} مشاركين</span>
                      <span>•</span>
                      <span>{rm.totalRounds} جولات</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleJoinRoom(rm.code)}
                    className="px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-bold hover:bg-vermilion transition shrink-0"
                  >
                    انضمام للجلسة
                  </button>
                </div>
              ))}
            </div>

            {recentHistory.length > 0 && (
              <div className="bg-washi-deep/45 border border-washi-border rounded-3xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy">آخر الجلسات المكتملة</h3>
                <div className="space-y-2">
                  {recentHistory.map((h, i) => (
                    <div
                      key={`${h.code}-${i}`}
                      className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-washi-border text-xs"
                    >
                      <div>
                        <span className="font-bold text-navy">{h.title}</span>
                        <span className="text-ink-muted mx-2">({h.participantsCount} مشارك)</span>
                      </div>
                      {h.winnerName && (
                        <span className="font-semibold text-vermilion">المتصدر: {h.winnerName}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COLLABORATIVE COMMUNITY GOALS */}
      {tab === 'goals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentCount / goal.targetCount) * 100));
            const daysLeft = Math.max(
              1,
              Math.ceil((new Date(goal.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            );
            return (
              <div
                key={goal.id}
                className="bg-white border border-washi-border rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <HankoBadge text={goal.badgeKanji} color="#C83E37" size="md" />
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-washi text-navy border border-washi-border">
                      متبقي {daysLeft} {daysLeft === 1 ? 'يوم' : daysLeft <= 10 ? 'أيام' : 'يوماً'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-navy text-lg leading-snug">{goal.title}</h3>
                    <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                      {goal.description}
                    </p>
                  </div>

                  {/* Shared Community Progress */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-navy">
                        {goal.currentCount.toLocaleString('en-US')} /{' '}
                        {goal.targetCount.toLocaleString('en-US')}
                      </span>
                      <span className="text-vermilion">{pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-washi-deep overflow-hidden">
                      <div
                        className="h-full rounded-full bg-vermilion transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {user && (
                      <div className="text-[11px] text-ink-muted">
                        مساهمتك في هذا التحدي: <strong className="text-navy">{goal.myContribution} حرف</strong>
                      </div>
                    )}
                  </div>

                  {/* Top Contributors */}
                  {goal.topContributors.length > 0 && (
                    <div className="bg-washi/60 border border-washi-border rounded-2xl p-3 space-y-2">
                      <div className="text-[11px] font-bold text-navy">أبرز المساهمين</div>
                      {goal.topContributors.map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <HankoBadge text={c.hankoText} color={c.hankoColor} size="sm" />
                            <span className="font-medium text-ink">{c.name}</span>
                          </div>
                          <span className="font-bold text-navy">{c.total}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onGoToLessons}
                  className="w-full py-2.5 rounded-xl bg-navy text-white text-sm font-bold hover:bg-vermilion transition flex items-center justify-center gap-2"
                >
                  <Target className="w-4 h-4" />
                  <span>{g('ساهمي بالكتابة الآن', 'ساهم بالكتابة الآن')}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
