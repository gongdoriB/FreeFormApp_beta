import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { freeformApi } from '../../services/freeformApi';
import { Session, ProgressReport } from '../../types/freeform';

export default function HomePage() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ session: Session; progress: ProgressReport } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await freeformApi.getHomeSummary();
        setData(result);
      } catch (error) {
        console.error('Failed to fetch home summary:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    try {
      if (logout) await logout();
    } catch (error) {
      console.error('로그아웃 오류:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-teal-500 rounded-xl mb-4"></div>
          <p className="text-slate-400">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-red-400">오류가 발생했습니다. 다시 시도해주세요.</p>
      </div>
    );
  }

  const { session, progress } = data;

  return (
    <>
      {/* Main Content */}
      <main className="px-6 py-6">
        {/* Today's Status */}
        <section className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">오늘의 운동</h1>
          <p className="text-slate-400 text-sm mb-6">{new Date(session.startedAt).toLocaleDateString('ko-KR')}</p>

          {/* Safety Score Card - InBody Style */}
          <div className="bg-white rounded-3xl p-6 mb-4 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-500 text-sm font-medium">안전 점수</span>
              <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-full">
                <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                <span className="text-xs font-semibold text-teal-600">안정</span>
              </div>
            </div>
            <div className="flex items-end gap-2 mb-5">
              <span className="text-6xl font-bold text-teal-500">{progress.overallScore}</span>
              <span className="text-2xl text-slate-300 mb-2">/100</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-teal-500 rounded-full transition-all"
                style={{ width: `${progress.overallScore}%` }}
              ></div>
            </div>
          </div>

          {/* Quick Stats - InBody Style */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
              <div className="text-3xl font-bold text-slate-800 mb-1">{session.totalSets}</div>
              <div className="text-xs text-slate-400">완료 세트</div>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
              <div className="text-3xl font-bold text-slate-800 mb-1">{Math.floor(session.durationSec / 60)}</div>
              <div className="text-xs text-slate-400">분</div>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
              <div className="text-3xl font-bold text-teal-500 mb-1">{progress.change > 0 ? `+${progress.change}` : progress.change}%</div>
              <div className="text-xs text-slate-400">개선도</div>
            </div>
          </div>
        </section>

        {/* Start Workout Button - InBody Style */}
        <Link
          to="/workout-select"
          className="block w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-5 rounded-2xl text-center transition-colors shadow-lg shadow-teal-500/20 whitespace-nowrap mb-6"
        >
          운동 시작하기
        </Link>

        {/* Recent Performance History */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">최근 히스토리</h2>
            <Link to="/progress" className="text-sm text-teal-500 font-medium hover:text-teal-600 whitespace-nowrap">
              상세 보기
            </Link>
          </div>
          <div className="space-y-3">
            {(progress.history || []).slice(-3).reverse().map((item, index) => (
              <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center bg-teal-50 rounded-xl">
                    <i className="ri-calendar-line text-xl text-teal-500"></i>
                  </div>
                  <span className="text-sm font-medium text-slate-700">{item.date} 운동 기록</span>
                </div>
                <div className="text-right">
                  <span className="text-teal-500 font-bold text-lg">{item.score}점</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

