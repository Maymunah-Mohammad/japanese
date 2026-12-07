import React, { useEffect, useState } from 'react';
import { Trophy, Sparkles, CheckCircle2, Feather } from 'lucide-react';
import { api, type LeaderboardEntry } from '../lib/api';
import { HankoBadge } from '../components/HankoBadge';
import { BotanicalDecor } from '../components/BotanicalDecor';
import { useGender } from '../lib/gender';
import { useLang, localizeRankTitle, localizeBio } from '../lib/i18n';
import { useLearningLang } from '../lib/learningLang';

export const LeaderboardPage: React.FC = () => {
  const { g } = useGender();
  const { lang, L } = useLang();
  const { learningLang } = useLearningLang();
  const [period, setPeriod] = useState<'weekly' | 'all'>(() =>
    new URLSearchParams(window.location.search).get('period') === 'all' ? 'all' : 'weekly'
  );

  useEffect(() => {
    if (window.location.pathname !== '/leaderboard') return;
    const nextUrl = period === 'all' ? '/leaderboard?period=all' : '/leaderboard';
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [period]);

  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getLeaderboard(period)
      .then((res) => setEntries(res.entries))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  const topThree = entries.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-navy text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-8 font-jp-serif text-[140px] text-white/5 select-none pointer-events-none">
          番付
        </div>
        <BotanicalDecor lang={learningLang} placement="hero" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-washi/85 bg-white/10 px-3 py-1 rounded-full">
              <Trophy className="w-3.5 h-3.5 text-vermilion" />
              <span>{L('تصنيف هادئ مبني على الإتقان والدقة', 'Calm rankings built on mastery & precision')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">{L('لوحة الصدارة', 'Leaderboard')}</h1>
            <p className="text-sm text-washi/80">
              {L(
                'النقاط تعكس جمال الخط ودقة المسارات والمشاركة في الجلسات التفاعلية.',
                'Points reflect stroke accuracy, personal-best mastery, and live dojo participation.'
              )}
            </p>
          </div>

          <div className="flex bg-navy-dark/80 backdrop-blur-sm border border-white/20 shadow-sm rounded-2xl p-1.5 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setPeriod('weekly')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                period === 'weekly' ? 'bg-washi text-navy' : 'text-washi/75 hover:text-white'
              }`}
            >
              {L('هذا الأسبوع', 'This Week')}
            </button>
            <button
              type="button"
              onClick={() => setPeriod('all')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                period === 'all' ? 'bg-washi text-navy' : 'text-washi/75 hover:text-white'
              }`}
            >
              {L('الترتيب العام', 'All-Time')}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-sm text-ink-muted">
          {L('جاري تحميل لوحة الصدارة...', 'Loading leaderboard...')}
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-washi-border rounded-3xl p-10 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-washi mx-auto flex items-center justify-center text-vermilion">
            <Trophy className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-navy">
            {L('لا توجد حسابات في لوحة الصدارة بعد', 'No learners on the leaderboard yet')}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
            {L(
              g(
                'سجّلي دخولكِ وابدئي التمرّن على الحروف لتكوني أول من يظهر في لوحة الصدارة الحقيقية.',
                'سجّل دخولك وابدأ التمرّن على الحروف لتكون أول من يظهر في لوحة الصدارة الحقيقية.'
              ),
              'Sign in and start practicing characters to be the first learner on the leaderboard.'
            )}
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Editorial Podium */}
          {topThree.length > 0 && (
            <div
              className={`grid grid-cols-1 gap-4 items-end ${
                topThree.length === 1
                  ? 'max-w-sm mx-auto'
                  : topThree.length === 2
                    ? 'md:grid-cols-2 max-w-2xl mx-auto'
                    : 'md:grid-cols-3'
              }`}
            >
              {topThree.map((entry, idx) => {
                const points = period === 'weekly' ? entry.weeklyPoints : entry.totalPoints;
                const isFirst = idx === 0;
                const orderClass =
                  topThree.length === 3
                    ? isFirst
                      ? 'md:order-2 md:-translate-y-2'
                      : idx === 1
                        ? 'md:order-1'
                        : 'md:order-3'
                    : '';
                return (
                  <div
                    key={entry.id}
                    className={`rounded-3xl p-6 border transition flex flex-col items-center text-center gap-3 ${orderClass} ${
                      isFirst
                        ? 'bg-navy text-white border-navy shadow-md'
                        : idx === 1
                          ? 'bg-white border-washi-border text-navy shadow-xs'
                          : 'bg-washi-deep/55 border-washi-border text-ink'
                    }`}
                  >
                    <div
                      className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                        isFirst
                          ? 'bg-vermilion text-white'
                          : 'bg-washi text-navy border border-washi-border'
                      }`}
                    >
                      {L(`المركز #${entry.rank}`, `Rank #${entry.rank}`)}
                    </div>
                    <HankoBadge
                      text={entry.hankoText}
                      color={isFirst ? '#F5EFE6' : entry.hankoColor}
                      size="lg"
                    />
                    <div>
                      <h3 className="font-bold text-lg">{entry.name}</h3>
                      <div
                        className={`text-xs mt-0.5 ${
                          isFirst ? 'text-washi/75' : 'text-ink-muted'
                        }`}
                      >
                        {localizeRankTitle(entry.rankTitle, lang)} ·{' '}
                        <span className="font-jp-serif">{entry.rankJp}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-2xl font-bold text-vermilion">
                      <Sparkles className="w-5 h-5" />
                      <span>{points.toLocaleString('en-US')}</span>
                    </div>
                    <div
                      className={`w-full pt-3 border-t flex items-center justify-around text-xs ${
                        isFirst ? 'border-white/15 text-washi/85' : 'border-washi-border text-ink-muted'
                      }`}
                    >
                      <span>{L(`${entry.masteredCount} حرف متقن`, `${entry.masteredCount} mastered`)}</span>
                      <span>{L(`دقة ${entry.avgAccuracy || 0}%`, `${entry.avgAccuracy || 0}% accuracy`)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Rankings Table */}
          <div className="bg-white border border-washi-border rounded-3xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-washi/80 border-b border-washi-border text-xs text-navy font-bold">
                    <th className="py-3.5 px-4 w-16 text-start">{L('الترتيب', 'Rank')}</th>
                    <th className="py-3.5 px-4 text-start">{L('المتعلم', 'Learner')}</th>
                    <th className="py-3.5 px-4 text-start">{L('الدرجة', 'Title')}</th>
                    <th className="py-3.5 px-4 text-center">{L('الحروف المتقنة', 'Mastered')}</th>
                    <th className="py-3.5 px-4 text-center">{L('متوسط الدقة', 'Avg Accuracy')}</th>
                    <th className="py-3.5 px-4 text-end">{L('نقاط الإتقان', 'Points')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-washi-border/70 text-sm">
                  {entries.map((entry) => {
                    const points = period === 'weekly' ? entry.weeklyPoints : entry.totalPoints;
                    return (
                      <tr
                        key={entry.id}
                        className={`transition ${
                          entry.isCurrentUser
                            ? 'bg-vermilion-soft/55 font-semibold'
                            : 'hover:bg-washi/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-bold text-navy">#{entry.rank}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <HankoBadge text={entry.hankoText} color={entry.hankoColor} size="sm" />
                            <div>
                              <div className="font-bold text-ink flex items-center gap-1.5">
                                <span>{entry.name}</span>
                                {entry.isCurrentUser && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-vermilion text-white">
                                    {L(g('أنتِ', 'أنت'), 'You')}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-ink-muted line-clamp-1">
                                {localizeBio(entry.bio, lang)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-navy whitespace-nowrap">
                          {localizeRankTitle(entry.rankTitle, lang)}{' '}
                          <span className="font-jp-serif text-vermilion">({entry.rankJp})</span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy">
                            <CheckCircle2 className="w-3.5 h-3.5 text-vermilion" />
                            {entry.masteredCount}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                            <Feather className="w-3.5 h-3.5 text-navy" />
                            {entry.avgAccuracy || 0}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-end font-bold text-navy">
                          {points.toLocaleString('en-US')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
