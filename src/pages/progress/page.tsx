import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { freeformApi } from '../../services/freeformApi';
import { ProgressReport } from '../../types/freeform';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
  Cell,
  ReferenceLine,
  Legend
} from 'recharts';

// 실시간 센서 데이터 시뮬레이션을 위한 초기 데이터 생성
const generateInitialSensorData = () => {
  const data = [];
  for (let i = 0; i < 50; i++) {
    data.push({
      time: i * 0.1,
      left: 85 + Math.sin(i * 0.3) * 10 + Math.random() * 3,
      right: 85 + Math.sin(i * 0.3 + 0.2) * 10 + Math.random() * 3
    });
  }
  return data;
};

// radarData를 컴포넌트 내부에서 생성합니다.

export default function ProgressPage() {
  const [activeTab, setActiveTab] = useState<'score' | 'kpi' | 'history' | 'ai'>('score');
  const [sensorData, setSensorData] = useState(generateInitialSensorData());
  const [isLive, setIsLive] = useState(false);
  const [historyView, setHistoryView] = useState<'recent' | 'all'>('recent');
  const [chartType, setChartType] = useState<'monthly' | 'yearly'>('monthly');
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const data = await freeformApi.getProgressReport();
        setReport(data);
      } catch (err) {
        console.error('Failed to fetch progress report:', err);
        setError('리포트를 불러오는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  // 실시간 센서 데이터 시뮬레이션
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setSensorData(prev => {
        const newData = [...prev.slice(1)];
        const lastTime = prev[prev.length - 1].time;
        const newTime = lastTime + 0.1;
        newData.push({
          time: newTime,
          left: 85 + Math.sin(newTime * 3) * 12 + Math.random() * 4,
          right: 85 + Math.sin(newTime * 3 + 0.3) * 12 + Math.random() * 4
        });
        return newData;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isLive]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs shadow-lg">
          <p className="text-slate-500 mb-1">{typeof label === 'number' ? `${label.toFixed(1)}s` : label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="font-medium">
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-teal-500';
    if (score >= 80) return 'text-emerald-500';
    if (score >= 70) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-teal-500';
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getBarColor = (score: number) => {
    if (score >= 85) return '#10B981';
    if (score >= 75) return '#F59E0B';
    return '#EF4444';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 animate-pulse">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div>
          <i className="ri-error-warning-line text-5xl text-rose-500 mb-4 block"></i>
          <h2 className="text-xl font-bold text-slate-800 mb-2">문제가 발생했습니다</h2>
          <p className="text-slate-500 mb-6">{error || '데이터를 찾을 수 없습니다.'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-teal-500 text-white rounded-xl font-semibold shadow-lg shadow-teal-500/20 active:scale-95 transition-transform"
          >
            다시 시도하기
          </button>
        </div>
      </div>
    );
  }

  // 레이더 차트용 데이터 변환
  const radarData = [
    { subject: '밸런스', score: report?.radarMetrics?.balance || 0, fullMark: 100 },
    { subject: 'ROM', score: report?.radarMetrics?.rom || 0, fullMark: 100 },
    { subject: '안정성', score: report?.radarMetrics?.stability || 0, fullMark: 100 },
    { subject: '템포', score: report?.radarMetrics?.tempo || 0, fullMark: 100 },
    { subject: '일관성', score: report?.radarMetrics?.consistency || 0, fullMark: 100 },
  ];

  return (
    <>
      {/* Tab Switcher - 4 Tabs */}
      <div className="px-6 py-4 bg-white border-b border-slate-100">
        <div className="bg-slate-100 rounded-full p-1 flex">
          <button
            onClick={() => setActiveTab('score')}
            className={`flex-1 py-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeTab === 'score'
                ? 'bg-teal-500 text-white shadow-md'
                : 'text-slate-500'
              }`}
          >
            종합 점수
          </button>
          <button
            onClick={() => setActiveTab('kpi')}
            className={`flex-1 py-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeTab === 'kpi'
                ? 'bg-teal-500 text-white shadow-md'
                : 'text-slate-500'
              }`}
          >
            KPI
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeTab === 'history'
                ? 'bg-teal-500 text-white shadow-md'
                : 'text-slate-500'
              }`}
          >
            히스토리
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeTab === 'ai'
                ? 'bg-teal-500 text-white shadow-md'
                : 'text-slate-500'
              }`}
          >
            AI 분석
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-6 pt-6">
        {activeTab === 'score' && (
          <>
            {/* Overall Score Card - InBody Style */}
            <section className="mb-6">
              <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-3xl p-6 shadow-lg text-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm opacity-80 mb-1">운동 종합 점수</div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-6xl font-bold">{report?.overallScore || 0}</span>
                      <span className="text-3xl font-semibold opacity-90">{report?.grade || '-'}</span>
                    </div>
                  </div>
                  <div className="w-20 h-20 flex items-center justify-center bg-white/20 rounded-full backdrop-blur-sm">
                    <i className="ri-trophy-line text-4xl"></i>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-all"
                    style={{ width: `${report?.overallScore || 0}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2 text-xs opacity-70">
                  <span>0</span>
                  <span>100</span>
                </div>
              </div>
            </section>

            {/* Score Breakdown - Radar Chart */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">점수 구성 요소</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="80%">
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tick={{ fill: '#94A3B8', fontSize: 11 }}
                        tickCount={6}
                      />
                      <Radar
                        name="점수"
                        dataKey="score"
                        stroke="#14B8A6"
                        fill="#14B8A6"
                        fillOpacity={0.4}
                        strokeWidth={3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Score Breakdown Cards */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">세부 점수</h3>
              <div className="space-y-3">
                {[
                  { key: 'balance', label: '밸런스', score: report?.radarMetrics?.balance || 0, weight: 25, icon: 'ri-scales-3-line', color: 'blue' },
                  { key: 'rom', label: 'ROM', score: report?.radarMetrics?.rom || 0, weight: 25, icon: 'ri-ruler-line', color: 'emerald' },
                  { key: 'stability', label: '안정성', score: report?.radarMetrics?.stability || 0, weight: 20, icon: 'ri-shield-check-line', color: 'amber' },
                  { key: 'tempo', label: '템포', score: report?.radarMetrics?.tempo || 0, weight: 15, icon: 'ri-timer-line', color: 'violet' },
                  { key: 'consistency', label: '일관성', score: report?.radarMetrics?.consistency || 0, weight: 15, icon: 'ri-pulse-line', color: 'rose' },
                ].map((item) => (
                  <div key={item.key} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl bg-${item.color}-50`}>
                          <i className={`text-lg ${item.icon} text-${item.color}-500`}></i>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">{item.label}</div>
                          <div className="text-xs text-slate-400">가중치 {item.weight}%</div>
                        </div>
                      </div>
                      <div className={`text-2xl font-bold ${getScoreColor(item.score)}`}>
                        {item.score}
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${getScoreBgColor(item.score)}`}
                        style={{ width: `${item.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Rep Analysis Chart */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">Rep별 종합 점수</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report?.repAnalysis || []} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="rep"
                        stroke="#94A3B8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `R${v}`}
                      />
                      <YAxis
                        stroke="#94A3B8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        domain={[65, 95]}
                        ticks={[65, 70, 75, 80, 85, 90, 95]}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine y={85} stroke="#10B981" strokeDasharray="5 5" strokeWidth={2} label={{ value: '목표', position: 'right', fill: '#10B981', fontSize: 11 }} />
                      <Bar dataKey="score" name="점수" radius={[6, 6, 0, 0]} barSize={32}>
                        {(report?.repAnalysis || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-emerald-500"></div>
                    <span className="text-xs text-slate-500">우수 (85+)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-amber-500"></div>
                    <span className="text-xs text-slate-500">보통 (75-84)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-rose-500"></div>
                    <span className="text-xs text-slate-500">주의 (&lt;75)</span>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'kpi' && (
          <>
            {/* Amplitude (진폭) Section */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">진폭 (Amplitude)</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-center p-12 text-slate-400 flex-col gap-3">
                  <i className="ri-donut-chart-line text-4xl"></i>
                  <p className="text-sm font-medium">상세 KPI 분석은 모바일 센서 데이터 동기화 후 활성화됩니다.</p>
                </div>
              </div>
            </section>

            {/* Frequency/Tempo (진동수/템포) Section */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">운동 템포 (Frequency)</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-center p-12 text-slate-400 flex-col gap-3">
                  <i className="ri-pulse-line text-4xl"></i>
                  <p className="text-sm font-medium">실시간 템포 분석 및 최적화 가이드는 다음 업데이트에서 제공됩니다.</p>
                </div>
              </div>
            </section>

            {/* Balance Section */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">좌우 밸런스</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-center p-12 text-slate-400 flex-col gap-3">
                  <i className="ri-scales-3-line text-4xl"></i>
                  <p className="text-sm font-medium">정밀 밸런스 측정 및 보정 운동 처방은 시범 서비스 종료 후 공개됩니다.</p>
                </div>
              </div>
            </section>

            {/* Frequency (빈도) Section */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">빈도 및 일관성</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-center p-12 text-slate-400 flex-col gap-3">
                  <i className="ri-calendar-check-line text-4xl"></i>
                  <p className="text-sm font-medium">운동 빈도 분석은 주간 리포트에서 확인 가능합니다.</p>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'history' && (
          <>
            {/* View Toggle - InBody Style */}
            <section className="mb-6">
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <h3 className="text-sm font-semibold text-slate-500 mb-4">추이 분석</h3>

                {/* Recent / All Toggle */}
                <div className="bg-slate-100 rounded-full p-1 flex mb-4">
                  <button
                    onClick={() => setHistoryView('recent')}
                    className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${historyView === 'recent'
                        ? 'bg-white text-teal-600 shadow-md'
                        : 'text-slate-500'
                      }`}
                  >
                    <i className="ri-time-line mr-1"></i>
                    최근 추이
                  </button>
                  <button
                    onClick={() => setHistoryView('all')}
                    className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${historyView === 'all'
                        ? 'bg-white text-teal-600 shadow-md'
                        : 'text-slate-500'
                      }`}
                  >
                    <i className="ri-calendar-line mr-1"></i>
                    전체 추이
                  </button>
                </div>

                {/* Period Info */}
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${historyView === 'recent' ? 'bg-teal-500' : 'bg-slate-400'}`}></div>
                    <span className="text-xs text-slate-500">
                      {historyView === 'recent' ? '최근 3개월 데이터' : '2022년 1월 ~ 현재'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {historyView === 'recent' ? '12개 데이터 포인트' : '36개 데이터 포인트'}
                  </span>
                </div>
              </div>
            </section>

            {/* Score Summary Cards */}
            <section className="mb-6">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-4 text-white">
                  <div className="text-xs opacity-80 mb-1">현재 점수</div>
                  <div className="text-3xl font-bold">{report?.overallScore || 0}</div>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <div className="text-xs text-slate-400 mb-1">
                    이전 점수
                  </div>
                  <div className="text-3xl font-bold text-slate-700">
                    {report?.previousScore || 0}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <div className="text-xs text-slate-400 mb-1">변화량</div>
                  <div className="text-3xl font-bold text-teal-500">
                    +{report?.change || 0}
                  </div>
                </div>
              </div>
            </section>

            {/* Main Trend Chart */}
            <section className="mb-6">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-semibold text-slate-500">
                  {historyView === 'recent' ? '최근 3개월 점수 추이' : '전체 기간 점수 추이'}
                </h3>
                {historyView === 'all' && (
                  <div className="flex bg-slate-100 rounded-lg p-0.5">
                    <button
                      onClick={() => setChartType('monthly')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${chartType === 'monthly' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500'
                        }`}
                    >
                      월별
                    </button>
                    <button
                      onClick={() => setChartType('yearly')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${chartType === 'yearly' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500'
                        }`}
                    >
                      연도별
                    </button>
                  </div>
                )}
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={report?.history || []} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                        <defs>
                          <linearGradient id="colorRecent" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.5} />
                            <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} domain={[75, 90]} ticks={[75, 78, 81, 84, 87, 90]} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="score"
                          name="종합 점수"
                          stroke="#14B8A6"
                          strokeWidth={4}
                          fill="url(#colorRecent)"
                          dot={{ r: 6, fill: '#14B8A6', strokeWidth: 3, stroke: '#fff' }}
                          activeDot={{ r: 8, fill: '#14B8A6', strokeWidth: 3, stroke: '#fff' }}
                        />
                      </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Chart Legend & Stats */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                      <span className="text-xs text-slate-500">종합 점수</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <div className="text-xs text-slate-400">최고</div>
                      <div className="text-sm font-bold text-teal-600">
                        {historyView === 'recent' ? '85' : '86'}
                      </div>
                    </div>
                    <div className="w-px h-6 bg-slate-200"></div>
                    <div className="text-center">
                      <div className="text-xs text-slate-400">최저</div>
                      <div className="text-sm font-bold text-slate-500">
                        {historyView === 'recent' ? '79' : '62'}
                      </div>
                    </div>
                    <div className="w-px h-6 bg-slate-200"></div>
                    <div className="text-center">
                      <div className="text-xs text-slate-400">평균</div>
                      <div className="text-sm font-bold text-slate-700">
                        {historyView === 'recent' ? '82' : '75'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* KPI Summary Cards - Clickable */}
            <section className="mb-6">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-semibold text-slate-500">지표 성취도</h3>
                <span className="text-xs text-slate-400">데이터 기반 분석</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: '밸런스', score: report?.radarMetrics?.balance || 0, color: 'blue', icon: 'ri-scales-3-line' },
                  { label: 'ROM', score: report?.radarMetrics?.rom || 0, color: 'emerald', icon: 'ri-ruler-line' },
                  { label: '템포', score: report?.radarMetrics?.tempo || 0, color: 'violet', icon: 'ri-timer-line' },
                  { label: '안정성', score: report?.radarMetrics?.stability || 0, color: 'amber', icon: 'ri-shield-check-line' },
                ].map((item) => (
                  <div key={item.label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 flex items-center justify-center rounded-lg bg-${item.color}-50`}>
                        <i className={`${item.icon} text-${item.color}-500 text-sm`}></i>
                      </div>
                      <span className="text-xs text-slate-500">{item.label}</span>
                    </div>
                    <div className="text-xl font-bold text-slate-800">{item.score}점</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Period Stats Grid */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">활동 통계</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
                  <div className="text-xs text-slate-400 mb-2">성장률</div>
                  <div className="text-2xl font-bold text-teal-600">+{report?.change || 0}%</div>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
                  <div className="text-xs text-slate-400 mb-2">현재 등급</div>
                  <div className="text-2xl font-bold text-slate-800">{report?.grade || '-'}</div>
                </div>
              </div>
            </section>

            {/* Growth Analysis */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">성장 분석</h3>
              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-3xl p-5 border border-teal-100">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-teal-500/20 rounded-xl flex-shrink-0">
                    <i className="ri-line-chart-line text-xl text-teal-400"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 mb-1">장기 성장 분석</div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      지난 한 달간 꾸준한 상승세를 유지하고 있습니다. 특히 좌우 밸런스와 ROM 지표에서 눈에 띄는 개선이 있었습니다. 현재 추세를 유지하면 다음 달 성장이 기대됩니다.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'ai' && (
          <>
            {/* AI Overall Assessment */}
            <section className="mb-6">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 shadow-lg text-white">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 flex items-center justify-center bg-teal-500/20 rounded-xl">
                    <i className="ri-robot-2-line text-2xl text-teal-400"></i>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">AI 종합 평가</div>
                    <div className="text-lg font-bold">전반적인 성장세 우수</div>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {report?.aiAnalysis?.summary || ''}
                </p>
              </div>
            </section>

            {/* Period Comparison */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">기간별 비교 분석</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
                  <div className="text-xs text-slate-400 mb-2">이전 점수</div>
                  <div className="text-2xl font-bold text-slate-700">{report?.previousScore || 0}</div>
                  <div className="text-xs text-slate-400 mt-1">/{report?.overallScore || 0}</div>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
                  <div className="text-xs text-slate-400 mb-2">변화량</div>
                  <div className="text-2xl font-bold text-teal-500">+{report?.change || 0}</div>
                  <div className="text-xs text-emerald-500 mt-1">상승</div>
                </div>
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 text-center">
                  <div className="text-xs text-slate-400 mb-2">등급</div>
                  <div className="text-2xl font-bold text-teal-500">{report?.grade || '-'}</div>
                  <div className="text-xs text-emerald-500 mt-1">우수</div>
                </div>
              </div>
            </section>

            {/* Strengths */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                <i className="ri-thumb-up-line mr-1"></i>
                강점 분석
              </h3>
              <div className="space-y-4">
                {(report.aiAnalysis?.strengths || []).map((strength, index) => (
                  <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 bg-${strength.color}-50`}>
                        <i className={`text-lg ${strength.icon} text-${strength.color}-500`}></i>
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 mb-1">{strength.title}</div>
                        <p className="text-xs text-slate-500 leading-relaxed">{strength.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Weaknesses */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                <i className="ri-focus-3-line mr-1"></i>
                개선 필요 영역
              </h3>
              <div className="space-y-4">
                {(report.aiAnalysis?.weaknesses || []).map((weakness, index) => (
                  <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 bg-${weakness.color}-50`}>
                        <i className={`text-lg ${weakness.icon} text-${weakness.color}-500`}></i>
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 mb-1">{weakness.title}</div>
                        <p className="text-xs text-slate-500 leading-relaxed">{weakness.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* AI Recommendations */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                <i className="ri-lightbulb-line mr-1"></i>
                AI 맞춤 추천
              </h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="space-y-4">
                  {[
                    "스쿼트 최하단 지점에서 1초간 정지하여 근육의 긴장도를 높여보세요.",
                    "좌우 밸런스를 조절하기 위해 한 발 스쿼트(피스톨 스쿼트) 보조 운동을 추천합니다.",
                    "운동 중 일정한 호흡 템포를 유지하면 안정성에 큰 도움이 됩니다."
                  ].map((rec, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 flex items-center justify-center bg-teal-100 rounded-full flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-teal-600">{index + 1}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Future Projection */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                <i className="ri-rocket-line mr-1"></i>
                목표 달성 예측
              </h3>
              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-3xl p-5 border border-teal-100">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">목표 점수</div>
                    <div className="text-4xl font-bold text-teal-600">92점</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 mb-1">예상 소요 기간</div>
                    <div className="text-lg font-bold text-slate-800">3주</div>
                  </div>
                </div>
                <div className="bg-white/60 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <i className="ri-focus-2-line text-teal-500"></i>
                    <p className="text-sm text-slate-600">안정성 지표 10% 개선 시 조기 달성 가능</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Trend Analysis Summary */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
                <i className="ri-line-chart-line mr-1"></i>
                장기 추이 요약
              </h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-56 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={report.history || []} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorScoreAI" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} domain={[75, 90]} ticks={[75, 78, 81, 84, 87, 90]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="score"
                        name="종합 점수"
                        stroke="#14B8A6"
                        strokeWidth={3}
                        fill="url(#colorScoreAI)"
                        dot={{ r: 3, fill: '#14B8A6' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-800">📊 분석 결과:</span> 지난 {report?.period || '전체 기간'} 동안 <span className="text-teal-600 font-semibold">{report?.change || 0}점 상승</span>하며 꾸준한 성장세를 보이고 있습니다.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

    </>
  );
}
