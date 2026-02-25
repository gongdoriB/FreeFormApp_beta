import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { freeformApi } from '../../services/freeformApi';
import { SquatReport } from '../../types/freeform';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  ComposedChart,
  Area
} from 'recharts';

// 심장 박동 스타일 시계열 데이터 생성
const generateHeartbeatData = () => {
  const data = [];
  for (let i = 0; i < 100; i++) {
    const t = i * 0.1;
    data.push({
      time: t,
      left: 85 + Math.sin(t * 2) * 12 + Math.sin(t * 5) * 3,
      right: 85 + Math.sin(t * 2 + 0.2) * 12 + Math.sin(t * 5 + 0.1) * 3
    });
  }
  return data;
};

const heartbeatData = generateHeartbeatData();

export default function WorkoutSummaryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<SquatReport | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'graphs'>('overview');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await freeformApi.getSquatSessionSummary('latest');
        setReport(data);
      } catch (error) {
        console.error('Failed to fetch summary:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  const getStatusColor = (score: number) => {
    if (score >= 90) return 'text-teal-500';
    if (score >= 80) return 'text-blue-500';
    return 'text-amber-500';
  };

  const getStatusBg = (score: number) => {
    if (score >= 90) return 'bg-teal-50';
    if (score >= 80) return 'bg-blue-50';
    return 'bg-amber-50';
  };

  const getStatusBorder = (score: number) => {
    if (score >= 90) return 'border-teal-100';
    if (score >= 80) return 'border-blue-100';
    return 'border-amber-100';
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs shadow-lg">
          <p className="text-slate-500 mb-1">{typeof label === 'number' ? `${label.toFixed(1)}s` : `Rep ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="font-medium">
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
              {entry.name.includes('각도') ? '°' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-teal-500 rounded-2xl animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500">분석 리포트를 생성하고 있습니다...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-rose-400">리포트를 불러올 수 없습니다.</p>
      </div>
    );
  }

  // 첫 번째 세트 데이터를 기준으로 상세 분석 렌더링
  const mainSet = report.sets && report.sets.length > 0 ? report.sets[0] : { repDetails: [] };
  const repDetails = mainSet.repDetails && mainSet.repDetails.length > 0 ? mainSet.repDetails : (report.overallScore > 0 ? [] : []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* Header - InBody Style */}
      <header className="bg-white px-6 py-6 border-b border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/home')} className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full">
            <i className="ri-close-line text-xl text-slate-600"></i>
          </button>
          <h1 className="text-lg font-bold text-slate-800">운동 요약</h1>
          <div className="w-10"></div>
        </div>

        {/* Main Score - InBody Style */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-teal-50 rounded-full mb-3 border-4 border-teal-100 shadow-inner">
            <div className="text-4xl font-bold text-teal-600">{report.overallScore}</div>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-1">안전 점수</h2>
          <p className="text-slate-400 text-sm">총 {report.sets.length}세트 • {report.sets.reduce((acc, s) => acc + s.repsDetected, 0)}회</p>
        </div>

        {/* Tab Switcher - InBody Style */}
        <div className="bg-slate-100 rounded-full p-1 flex">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all ${activeTab === 'overview' ? 'bg-teal-500 text-white shadow-md' : 'text-slate-500'}`}
          >
            AI 분석
          </button>
          <button
            onClick={() => setActiveTab('graphs')}
            className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all ${activeTab === 'graphs' ? 'bg-teal-500 text-white shadow-md' : 'text-slate-500'}`}
          >
            상세 데이터
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 pt-6 pb-6">
        {activeTab === 'overview' ? (
          <>
            {/* AI Summary - InBody Style */}
            <section className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 flex items-center justify-center bg-teal-50 rounded-xl">
                  <i className="ri-openai-line text-xl text-teal-500"></i>
                </div>
                <h3 className="font-bold text-slate-800">AI 종합 평가</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {report.aiAnalysis.summary}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-teal-600 uppercase tracking-wider">강점</p>
                  {report.aiAnalysis.strengths.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                      <div className="w-1 h-1 bg-teal-500 rounded-full"></div>
                      {s}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">개선점</p>
                  {report.aiAnalysis.improvements.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                      <div className="w-1 h-1 bg-amber-500 rounded-full"></div>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Metrics - InBody Style */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">항목별 점수</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(report.metricsSummary).map(([key, score]) => (
                  <div key={key} className={`bg-white ${getStatusBorder(score)} border rounded-2xl p-4 shadow-sm`}>
                    <p className="text-xs text-slate-400 mb-1">
                      {key === 'balance' && '좌우 밸런스'}
                      {key === 'stability' && '안정성'}
                      {key === 'rom' && '가동 범위'}
                      {key === 'tempoConsistency' && '템포 일관성'}
                    </p>
                    <div className="flex items-end gap-1">
                      <span className={`text-2xl font-bold ${getStatusColor(score)}`}>{score}</span>
                      <span className="text-[10px] text-slate-300 mb-1.5">/ 100</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Detected Issues */}
            {report.detectedIssues.length > 0 && (
              <section className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">기술적 정밀 분석</h3>
                <div className="space-y-3">
                  {report.detectedIssues.map((issue, index) => (
                    <div key={index} className={`rounded-2xl p-4 border ${issue.severity === 'high' ? 'bg-rose-50 border-rose-100' : 'bg-amber-50 border-amber-100'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl flex-shrink-0 ${issue.severity === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                          <i className="ri-information-line text-xl"></i>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-slate-800 mb-1">{issue.message}</p>
                          <span className="text-[10px] font-bold uppercase tracking-tighter opacity-60">
                            {issue.type} • {issue.severity} severity
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            {/* Real-time Angle History */}
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">무릎 각도 변화 (시계열)</h3>
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={heartbeatData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="time" hide />
                      <YAxis hide domain={[60, 110]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="left" stroke="#10B981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="right" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Rep-by-Rep Stability */}
            {repDetails.length > 0 && (
              <section className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">Rep별 안정성 변화</h3>
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={repDetails}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="repIndex" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="stabilityScore" radius={[4, 4, 0, 0]}>
                          {repDetails.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.stabilityScore >= 90 ? '#10B981' : '#F59E0B'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            )}

            {/* Left/Right Imbalance Detail */}
            {repDetails.length > 0 && (
              <section className="mb-6">
                <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">Rep별 좌우 불균형 (도)</h3>
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={repDetails}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="repIndex" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="leftRightDiff" fill="#8B5CF6" fillOpacity={0.1} stroke="#8B5CF6" strokeWidth={2} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* Actions - InBody Style */}
        <div className="space-y-3 mt-8">
          <button
            onClick={() => navigate('/workout-camera?type=squat')}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-5 rounded-2xl transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98]"
          >
            다음 세트 계속하기
          </button>
          <Link
            to="/home"
            className="block w-full bg-white hover:bg-slate-100 text-slate-600 font-bold py-5 rounded-2xl text-center border border-slate-200 transition-all active:scale-[0.98]"
          >
            운동 종료 및 저장
          </Link>
        </div>
      </main>

      {/* Simplified Bottom Navigation for Summary */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-4">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <Link to="/home" className="flex flex-col items-center gap-1 opacity-40">
            <i className="ri-home-5-line text-2xl"></i>
          </Link>
          <Link to="/workout-select" className="flex flex-col items-center gap-1">
            <div className="w-10 h-10 flex items-center justify-center bg-teal-50 rounded-xl">
              <i className="ri-award-fill text-2xl text-teal-500"></i>
            </div>
          </Link>
          <Link to="/progress" className="flex flex-col items-center gap-1 opacity-40">
            <i className="ri-line-chart-line text-2xl"></i>
          </Link>
        </div>
      </nav>
    </div>
  );
}

