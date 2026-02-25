import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { freeformApi } from '../../services/freeformApi';
import { LeaderboardEntry } from '../../types/freeform';

type PeriodType = 'weekly' | 'monthly' | 'allTime';

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<PeriodType>('weekly');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const data = await freeformApi.getLeaderboard();
        setLeaderboard(data);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
        setError('리더보드를 불러오는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [period]);

  const getCurrentData = () => {
    return leaderboard;
  };

  const getMyStats = () => {
    return leaderboard.find(entry => entry.isMe) || null;
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'weekly':
        return '이번 주';
      case 'monthly':
        return '이번 달';
      case 'allTime':
        return '전체 기간';
    }
  };

  const getBadgeIcon = (badge?: string) => {
    switch (badge) {
      case 'gold':
        return '🥇';
      case 'silver':
        return '🥈';
      case 'bronze':
        return '🥉';
      default:
        return null;
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 animate-pulse">리더보드 로딩 중...</p>
        </div>
      </div>
    );
  }

  const myStats = getMyStats();

  return (
    <>
      <main className="px-6 pt-6">
        {myStats && (
          <section className="mb-6">
            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-3xl p-5 shadow-lg text-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-3 border-white/30">
                    <img
                      src={myStats.profileImage}
                      alt="My Avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm opacity-80">내 순위</div>
                    <div className="text-2xl font-bold">{myStats.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold">#{myStats.rank}</div>
                  <div className="text-xs opacity-80">순위</div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/20">
                <div className="text-center">
                  <div className="text-2xl font-bold">{myStats.score}</div>
                  <div className="text-xs opacity-80">점수</div>
                </div>
                <div className="w-px h-8 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{myStats.workouts}</div>
                  <div className="text-xs opacity-80">운동 횟수</div>
                </div>
                <div className="w-px h-8 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-200">+12%</div>
                  <div className="text-xs opacity-80">개선도</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Top 3 Podium */}
        <section className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 mb-4 px-1">🏆 Top 3</h3>
          <div className="flex items-end justify-center gap-3 mb-6">
            {/* 2nd Place */}
            {getCurrentData()[1] && (
              <div className="flex-1 text-center">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-2">
                  <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-2 border-3 border-slate-300">
                    <img
                      src={getCurrentData()[1].profileImage}
                      alt={getCurrentData()[1].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-3xl mb-1">🥈</div>
                  <div className="font-semibold text-slate-800 text-sm mb-1">{getCurrentData()[1].name}</div>
                  <div className="text-2xl font-bold text-slate-600">{getCurrentData()[1].score}</div>
                </div>
                <div className="h-20 bg-gradient-to-t from-slate-300 to-slate-400 rounded-t-xl flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">2</span>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {getCurrentData()[0] && (
              <div className="flex-1 text-center">
                <div className="bg-white rounded-2xl p-4 shadow-md border-2 border-amber-300 mb-2">
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-2 border-3 border-amber-400">
                    <img
                      src={getCurrentData()[0].profileImage}
                      alt={getCurrentData()[0].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-4xl mb-1">🥇</div>
                  <div className="font-bold text-slate-800 mb-1">{getCurrentData()[0].name}</div>
                  <div className="text-3xl font-bold text-amber-500">{getCurrentData()[0].score}</div>
                </div>
                <div className="h-28 bg-gradient-to-t from-amber-400 to-amber-500 rounded-t-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-3xl">1</span>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {getCurrentData()[2] && (
              <div className="flex-1 text-center">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-2">
                  <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-2 border-3 border-amber-700">
                    <img
                      src={getCurrentData()[2].profileImage}
                      alt={getCurrentData()[2].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-3xl mb-1">🥉</div>
                  <div className="font-semibold text-slate-800 text-sm mb-1">{getCurrentData()[2].name}</div>
                  <div className="text-2xl font-bold text-slate-600">{getCurrentData()[2].score}</div>
                </div>
                <div className="h-16 bg-gradient-to-t from-amber-700 to-amber-800 rounded-t-xl flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">3</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Full Ranking List */}
        <section className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">전체 순위</h3>
          <div className="space-y-2">
            {getCurrentData().map((user, index) => (
              <div
                key={index}
                className={`rounded-2xl p-4 shadow-sm border transition-all ${user.isMe
                    ? 'bg-gradient-to-r from-teal-50 to-emerald-50 border-teal-200 shadow-md'
                    : 'bg-white border-slate-100'
                  }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="w-10 text-center flex-shrink-0">
                    {user.badge ? (
                      <span className="text-3xl">{getBadgeIcon(user.badge)}</span>
                    ) : (
                      <span className={`text-2xl font-bold ${user.isMe ? 'text-teal-600' : 'text-slate-400'
                        }`}>
                        {user.rank}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full overflow-hidden flex-shrink-0 ${user.isMe ? 'ring-2 ring-teal-400' : ''
                    }`}>
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-semibold truncate ${user.isMe ? 'text-teal-700' : 'text-slate-800'
                        }`}>
                        {user.name}
                      </span>
                      {user.isMe && (
                        <span className="bg-teal-500 text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                          나
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>{user.workouts}회 운동</span>
                      <span className="text-emerald-500 font-medium">+5%</span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right flex-shrink-0">
                    <div className={`text-2xl font-bold ${user.isMe ? 'text-teal-600' : 'text-slate-700'
                      }`}>
                      {user.score}
                    </div>
                    <div className="text-xs text-slate-400">점수</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Info Card */}
        <section className="mb-6">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-3xl p-5 border border-slate-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 flex items-center justify-center bg-slate-200 rounded-xl flex-shrink-0">
                <i className="ri-information-line text-xl text-slate-600"></i>
              </div>
              <div>
                <div className="font-semibold text-slate-800 mb-2">랭킹 산정 방식</div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  리더보드는 운동 종합 점수를 기준으로 산정됩니다.
                  좌우 밸런스, ROM, 템포, 안정성, 진폭 균일도 등 모든 지표가 종합적으로 반영됩니다.
                  꾸준한 운동과 올바른 자세로 더 높은 순위에 도전하세요!
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

    </>
  );
}
