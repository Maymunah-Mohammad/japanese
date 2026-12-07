import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookOpen,
  Brain,
  Radio,
  Trophy,
  LogIn,
  LogOut,
} from 'lucide-react';
import {
  api,
  type CharacterProgressItem,
  type PracticeLogItem,
  type User,
  type UserSeal,
} from './lib/api';
import { DashboardPage } from './pages/DashboardPage';
import { LessonsPage } from './pages/LessonsPage';
import { QuizPage } from './pages/QuizPage';
import { EventsPage } from './pages/EventsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AuthPage } from './pages/AuthPage';
import { HankoBadge } from './components/HankoBadge';
import { Footer } from './components/Footer';
import { GenderProvider } from './lib/gender';

type SectionId = 'home' | 'lessons' | 'quiz' | 'events' | 'leaderboard' | 'profile' | 'auth';

const ROUTE_SECTIONS: SectionId[] = ['lessons', 'quiz', 'events', 'leaderboard', 'profile', 'auth'];

function getRouteFromLocation(): { section: SectionId; char: string | null } {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '') as SectionId | '';
  const params = new URLSearchParams(window.location.search);
  const section: SectionId = ROUTE_SECTIONS.includes(path as SectionId)
    ? (path as SectionId)
    : 'home';
  const char = section === 'lessons' ? params.get('char') : null;
  return { section, char };
}

function buildSectionUrl(section: SectionId, char?: string | null): string {
  const base = section === 'home' ? '/' : `/${section}`;
  if (section === 'lessons' && char) {
    return `${base}?char=${encodeURIComponent(char)}`;
  }
  return base;
}

export const App: React.FC = () => {
  const initialRoute = useMemo(() => getRouteFromLocation(), []);
  const [section, setSection] = useState<SectionId>(initialRoute.section);
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [progress, setProgress] = useState<CharacterProgressItem[]>([]);
  const [recentLogs, setRecentLogs] = useState<PracticeLogItem[]>([]);
  const [seals, setSeals] = useState<UserSeal[]>([]);
  const [selectedLessonChar, setSelectedLessonChar] = useState<string | null>(initialRoute.char);
  const [lessonsResetKey, setLessonsResetKey] = useState(0);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [accountNotice, setAccountNotice] = useState<string | null>(null);

  const navigate = useCallback(
    (
      nextSection: SectionId,
      opts?: { char?: string | null; replace?: boolean; resetLessons?: boolean }
    ) => {
      const nextChar = nextSection === 'lessons' ? (opts?.char ?? null) : null;
      setSection(nextSection);
      setSelectedLessonChar(nextChar);
      if (opts?.resetLessons) {
        setLessonsResetKey((k) => k + 1);
      }
      const nextUrl = buildSectionUrl(nextSection, nextChar);
      const currentUrl = window.location.pathname + window.location.search;
      if (currentUrl !== nextUrl) {
        if (opts?.replace) {
          window.history.replaceState({}, '', nextUrl);
        } else {
          window.history.pushState({}, '', nextUrl);
        }
      }
    },
    []
  );

  const loadAccountData = useCallback(async () => {
    try {
      const me = await api.getMe();
      setUser(me.user);
      if (me.user) {
        const prog = await api.getProgress();
        setProgress(prog.progress);
        setRecentLogs(prog.recentLogs);
        setSeals(prog.seals);
      } else {
        setProgress([]);
        setRecentLogs([]);
        setSeals([]);
      }
    } catch {
      // ignore initial offline error
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authErr = params.get('authError');
    const loginProvider = params.get('login');
    if (authErr) {
      setOauthError(authErr);
      navigate('auth', { replace: true });
    } else if (loginProvider) {
      setOauthError(null);
      navigate('lessons', { replace: true, resetLessons: true });
    }
    loadAccountData();
  }, [loadAccountData, navigate]);

  useEffect(() => {
    const onPopState = () => {
      const next = getRouteFromLocation();
      setSection(next.section);
      setSelectedLessonChar(next.char);
      if (next.section === 'lessons') {
        setLessonsResetKey((k) => k + 1);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const progressMap = useMemo(
    () => new Map(progress.map((p) => [p.charId, p])),
    [progress]
  );

  const handlePracticeSaved = async (updatedUser?: User) => {
    if (updatedUser) setUser(updatedUser);
    try {
      const prog = await api.getProgress();
      setProgress(prog.progress);
      setRecentLogs(prog.recentLogs);
      setSeals(prog.seals);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setProgress([]);
    setRecentLogs([]);
    setSeals([]);
    navigate('home');
  };

  const handleAccountDeleted = () => {
    setUser(null);
    setProgress([]);
    setRecentLogs([]);
    setSeals([]);
    setAccountNotice('تم حذف حسابك وجميع بياناتك نهائياً بنجاح.');
    navigate('home', { replace: true });
  };

  const navItems: Array<{ id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'lessons', label: 'الدروس', icon: BookOpen },
    { id: 'quiz', label: 'اختبر نفسك', icon: Brain },
    { id: 'events', label: 'الفعاليات', icon: Radio },
    { id: 'leaderboard', label: 'الصدارة', icon: Trophy },
  ];

  return (
    <GenderProvider userGender={user?.gender ?? null}>
    <div className="min-h-screen flex flex-col bg-washi text-ink">
      {/* Top Desktop / iPad Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-washi-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 group"
          >
            <img
              src="/logo.png"
              alt="شعار سُومي"
              className="w-11 h-11 object-contain transition group-hover:scale-105"
            />
            <div className="text-right">
              <div className="font-bold text-navy text-base leading-none">سُومي</div>
              <div className="text-[11px] text-ink-muted mt-0.5">تعلم الكتابة اليابانية</div>
            </div>
          </button>

          {/* Main Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-washi/80 border border-washi-border rounded-2xl p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigate(item.id, item.id === 'lessons' ? { char: null, resetLessons: true } : undefined)
                  }
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-navy text-white shadow-xs'
                      : 'text-ink-muted hover:text-navy hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Auth / User Pill */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  title="الملف التعريفي ولوحتي"
                  className={`flex items-center gap-2 rounded-2xl pl-3 pr-1.5 py-1 border transition ${
                    section === 'profile'
                      ? 'bg-navy/10 border-navy ring-2 ring-navy/15'
                      : 'bg-washi border-washi-border hover:border-navy/35'
                  }`}
                >
                  <HankoBadge text={user.hankoText} color={user.hankoColor} size="sm" />
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-bold text-navy leading-tight">{user.name}</div>
                    <div className="text-[10px] text-vermilion font-semibold">
                      لوحتي · {user.totalPoints} نقطة
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="تسجيل الخروج"
                  className="p-2 rounded-xl text-ink-muted hover:text-vermilion hover:bg-vermilion-soft transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  section === 'auth'
                    ? 'bg-vermilion text-white'
                    : 'bg-navy text-white hover:bg-vermilion'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>الدخول / التسجيل</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {accountNotice && (
          <div className="mb-5 flex items-center justify-between gap-3 bg-white border border-navy/20 text-navy rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold shadow-xs">
            <span>{accountNotice}</span>
            <button
              type="button"
              onClick={() => setAccountNotice(null)}
              className="px-2.5 py-1 rounded-lg bg-washi text-ink-muted hover:text-navy text-xs font-bold transition"
            >
              إغلاق
            </button>
          </div>
        )}

        {section === 'profile' && !authChecked ? (
          <div className="py-16 text-center text-sm text-ink-muted">جاري تحميل ملفك التعريفي...</div>
        ) : (section === 'home' || section === 'profile') && (
          <DashboardPage
            view={section}
            user={user}
            progressMap={progressMap}
            recentLogs={recentLogs}
            seals={seals}
            onPracticeChar={(ch) => navigate('lessons', { char: ch, resetLessons: true })}
            onGoToLessons={() => navigate('lessons', { char: null, resetLessons: true })}
            onGoToQuiz={() => navigate('quiz')}
            onGoToProfile={() => navigate('profile')}
            onGoToEvents={() => navigate('events')}
            onGoToAuth={() => navigate('auth')}
            onUserUpdated={(u) => setUser(u)}
            onAccountDeleted={handleAccountDeleted}
          />
        )}

        {section === 'lessons' && (
          <LessonsPage
            key={`${lessonsResetKey}-${selectedLessonChar ?? 'overview'}`}
            user={user}
            progressMap={progressMap}
            initialChar={selectedLessonChar}
            onPracticeSaved={handlePracticeSaved}
            onGoToAuth={() => navigate('auth')}
          />
        )}

        {section === 'quiz' && (
          <QuizPage
            user={user}
            progressMap={progressMap}
            onPracticeSaved={handlePracticeSaved}
          />
        )}

        {section === 'events' && (
          <EventsPage
            user={user}
            onGoToLessons={() => navigate('lessons', { char: null, resetLessons: true })}
            onRefreshUser={loadAccountData}
          />
        )}

        {section === 'leaderboard' && <LeaderboardPage />}

        {section === 'auth' && (
          <AuthPage
            initialError={oauthError}
            onSuccess={async (loggedUser) => {
              setOauthError(null);
              setAccountNotice(null);
              setUser(loggedUser);
              await loadAccountData();
              navigate('lessons', { char: null, resetLessons: true });
            }}
          />
        )}
      </main>

      <Footer />

      {/* Bottom Tab Bar for Mobile / iPad Portrait */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-washi-border px-2 py-1.5">
        <div className="flex items-center justify-around">
          {[
            ...navItems,
            ...(!user ? [{ id: 'auth' as SectionId, label: 'الدخول', icon: LogIn }] : []),
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  navigate(item.id, item.id === 'lessons' ? { char: null, resetLessons: true } : undefined)
                }
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'text-vermilion bg-vermilion-soft/60' : 'text-ink-muted'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </GenderProvider>
  );
};

export default App;
