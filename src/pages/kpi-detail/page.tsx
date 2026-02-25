import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { freeformApi } from '../../services/freeformApi';
import { ProgressReport } from '../../types/freeform';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ComposedChart,
  Bar,
  ReferenceLine
} from 'recharts';

type KPIType = 'balance' | 'rom' | 'tempo' | 'stability' | 'amplitude';

const kpiConfig = {
  balance: {
    title: '좌우 밸런스',
    icon: 'ri-scales-3-line',
    color: '#3B82F6',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-500',
    gradientId: 'colorBalance'
  },
  rom: {
    title: 'ROM 일관성',
    icon: 'ri-ruler-line',
    color: '#10B981',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-500',
    gradientId: 'colorRom'
  },
  tempo: {
    title: '운동 템포',
    icon: 'ri-timer-line',
    color: '#8B5CF6',
    bgColor: 'bg-violet-50',
    textColor: 'text-violet-500',
    gradientId: 'colorTempo'
  },
  stability: {
    title: '안정성',
    icon: 'ri-shield-check-line',
    color: '#F59E0B',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-500',
    gradientId: 'colorStability'
  },
  amplitude: {
    title: '진폭 균일도',
    icon: 'ri-pulse-line',
    color: '#EF4444',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-500',
    gradientId: 'colorAmplitude'
  }
};

export default function KPIDetailPage() {
  const [searchParams] = useSearchParams();
  const kpiType = (searchParams.get('type') as KPIType) || 'balance';
  const [viewMode, setViewMode] = useState<'recent' | 'all'>('recent');
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await freeformApi.getProgressReport();
        setReport(data);
      } catch (err) {
        setError('데이터를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);
  
  const config = kpiConfig[kpiType];
  
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <i className="ri-error-warning-line text-4xl text-rose-500 mb-4"></i>
        <p className="text-slate-600 mb-6">{error || '데이터를 찾을 수 없습니다.'}</p>
        <Link to="/progress" className="bg-teal-500 text-white px-6 py-3 rounded-xl font-bold">
          돌아가기
        </Link>
      </div>
    );
  }

  const getKPIData = () => {
    const recentData = report.longTermHistory.recentKPI;
    const allData = report.longTermHistory.allTimeKPI;
    const data = viewMode === 'recent' ? recentData : allData;
    
    return data.map(item => ({
      date: item.date,
      value: item[kpiType as keyof typeof item] as number
    }));
  };

  const getCurrentScore = () => {
    const data = report.longTermHistory.recentKPI;
    return data[data.length - 1][kpiType as keyof typeof data[0]] as number;
  };

  const getStartScore = () => {
    const data = viewMode === 'recent' 
      ? report.longTermHistory.recentKPI 
      : report.longTermHistory.allTimeKPI;
    return data[0][kpiType as keyof typeof data[0]] as number;
  };

  const getChange = () => {
    return getCurrentScore() - getStartScore();
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs shadow-lg">
          <p className="text-slate-500 mb-1">{label}</p>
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

  const getYAxisDomain = () => {
    const data = getKPIData();
    const values = data.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.2;
    return [Math.floor(min - padding), Math.ceil(max + padding)];
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-8">
      {/* Header */}
      <header className="bg-white px-6 py-5 border-b border-slate-100 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link to="/progress" className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full cursor-pointer">
            <i className="ri-arrow-left-line text-xl text-slate-600"></i>
          </Link>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 flex items-center justify-center ${config.bgColor} rounded-xl`}>
              <i className={`text-xl ${config.icon} ${config.textColor}`}></i>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">{config.title}</h1>
              <p className="text-xs text-slate-400">상세 분석</p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-6 pt-6">
        {/* Score Summary */}
        <section className="mb-6">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-slate-500 mb-1">현재 점수</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-bold ${config.textColor}`}>{getCurrentScore()}</span>
                  <span className="text-lg text-slate-400">/ 100</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400 mb-1">
                  {viewMode === 'recent' ? '3개월 전 대비' : '시작 대비'}
                </div>
                <div className={`text-2xl font-bold ${getChange() >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {getChange() >= 0 ? '+' : ''}{getChange()}
                </div>
              </div>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all"
                style={{ width: `${getCurrentScore()}%`, backgroundColor: config.color }}
              ></div>
            </div>
          </div>
        </section>

        {/* View Toggle */}
        <section className="mb-6">
          <div className="bg-slate-100 rounded-full p-1 flex">
            <button
              onClick={() => setViewMode('recent')}
              className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                viewMode === 'recent' 
                  ? 'bg-white text-slate-700 shadow-md' 
                  : 'text-slate-500'
              }`}
            >
              <i className="ri-time-line mr-1"></i>
              최근 3개월
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                viewMode === 'all' 
                  ? 'bg-white text-slate-700 shadow-md' 
                  : 'text-slate-500'
              }`}
            >
              <i className="ri-calendar-line mr-1"></i>
              전체 기간
            </button>
          </div>
        </section>

        {/* Main Trend Chart */}
        <section className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">
            {viewMode === 'recent' ? '최근 3개월' : '전체 기간'} 추이
          </h3>
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getKPIData()} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id={config.gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={config.color} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#94A3B8" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    interval={viewMode === 'recent' ? 1 : 1}
                  />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    domain={getYAxisDomain()}
                    tickCount={6}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine 
                    y={getCurrentScore()} 
                    stroke={config.color} 
                    strokeDasharray="5 5" 
                    strokeWidth={2}
                    label={{ value: '현재', position: 'right', fill: config.color, fontSize: 11, fontWeight: 600 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    name={config.title}
                    stroke={config.color} 
                    strokeWidth={3}
                    fill={`url(#${config.gradientId})`}
                    dot={{ r: 5, fill: config.color, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <div className="text-center">
                <div className="text-xs text-slate-400">최고</div>
                <div className="text-sm font-bold" style={{ color: config.color }}>
                  {Math.max(...getKPIData().map(d => d.value))}
                </div>
              </div>
              <div className="w-px h-6 bg-slate-200"></div>
              <div className="text-center">
                <div className="text-xs text-slate-400">최저</div>
                <div className="text-sm font-bold text-slate-500">
                  {Math.min(...getKPIData().map(d => d.value))}
                </div>
              </div>
              <div className="w-px h-6 bg-slate-200"></div>
              <div className="text-center">
                <div className="text-xs text-slate-400">평균</div>
                <div className="text-sm font-bold text-slate-700">
                  {Math.round(getKPIData().reduce((a, b) => a + b.value, 0) / getKPIData().length)}
                </div>
              </div>
              <div className="w-px h-6 bg-slate-200"></div>
              <div className="text-center">
                <div className="text-xs text-slate-400">성장률</div>
                <div className="text-sm font-bold text-emerald-500">
                  +{((getChange() / getStartScore()) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KPI Specific Details */}
        {kpiType === 'balance' && (
          <>
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">좌우 부하 분배</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-slate-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-slate-800">{report.balanceData.current.phaseDiff}s</div>
                    <div className="text-xs text-slate-400">위상차</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-slate-800">{report.balanceData.current.syncRate}%</div>
                    <div className="text-xs text-slate-400">동기화율</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-slate-800">
                      {report.balanceData.current.loadDistribution.left}:{report.balanceData.current.loadDistribution.right}
                    </div>
                    <div className="text-xs text-slate-400">부하 분배</div>
                  </div>
                </div>
                <div className="flex h-10 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-400 flex items-center justify-center text-white text-sm font-bold"
                    style={{ width: `${report.balanceData.current.loadDistribution.left}%` }}
                  >
                    L {report.balanceData.current.loadDistribution.left}%
                  </div>
                  <div 
                    className="bg-blue-400 flex items-center justify-center text-white text-sm font-bold"
                    style={{ width: `${report.balanceData.current.loadDistribution.right}%` }}
                  >
                    R {report.balanceData.current.loadDistribution.right}%
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">대칭도 & 위상차 추이</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={report.balanceData.trend} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="left" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[75, 100]} />
                      <YAxis yAxisId="right" orientation="right" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[0, 0.2]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="top" height={30} iconType="circle" iconSize={10} />
                      <Area yAxisId="left" type="monotone" dataKey="symmetry" name="대칭도" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={3} />
                      <Line yAxisId="right" type="monotone" dataKey="phaseDiff" name="위상차" stroke="#EF4444" strokeWidth={3} dot={{ r: 4, fill: '#EF4444' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {kpiType === 'rom' && (
          <>
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">관절별 ROM</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="space-y-4">
                  {Object.entries(report.romData.current).map(([joint, data]) => (
                    <div key={joint} className="bg-slate-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700">
                          {joint === 'knee' ? '무릎' : joint === 'hip' ? '엉덩이' : '발목'}
                        </span>
                        <span className="text-lg font-bold text-slate-800">{data.avg}°</span>
                      </div>
                      <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className="absolute h-full bg-emerald-400 rounded-full"
                          style={{ width: `${(data.avg / 120) * 100}%` }}
                        ></div>
                        <div 
                          className="absolute h-full w-1 bg-teal-600"
                          style={{ left: `${(data.target / 120) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-slate-400">
                        <span>범위: {data.min}° ~ {data.max}°</span>
                        <span>목표: {data.target}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">관절별 ROM 추이</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.romData.trend} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[60, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="top" height={30} iconType="circle" iconSize={10} />
                      <Line type="monotone" dataKey="knee" name="무릎" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} />
                      <Line type="monotone" dataKey="hip" name="엉덩이" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6' }} />
                      <Line type="monotone" dataKey="ankle" name="발목" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, fill: '#F59E0B' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {kpiType === 'tempo' && (
          <>
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">템포 상세</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-violet-50 rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-violet-600">{report.frequencyData.current.avgBPM}</div>
                    <div className="text-xs text-slate-500 mt-1">BPM (분당 반복)</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-slate-700">{report.frequencyData.current.avgRepDuration}s</div>
                    <div className="text-xs text-slate-500 mt-1">평균 Rep 시간</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-xs text-slate-500 mb-2">수축/이완 비율</div>
                  <div className="flex h-10 rounded-full overflow-hidden">
                    <div 
                      className="bg-violet-400 flex items-center justify-center text-white text-sm font-medium"
                      style={{ width: `${(report.frequencyData.current.concentricTime / report.frequencyData.current.avgRepDuration) * 100}%` }}
                    >
                      수축 {report.frequencyData.current.concentricTime}s
                    </div>
                    <div 
                      className="bg-violet-600 flex items-center justify-center text-white text-sm font-medium"
                      style={{ width: `${(report.frequencyData.current.eccentricTime / report.frequencyData.current.avgRepDuration) * 100}%` }}
                    >
                      이완 {report.frequencyData.current.eccentricTime}s
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">권장 BPM 범위</div>
                  <div className="text-lg font-bold text-slate-700">
                    {report.frequencyData.optimalRange.min} - {report.frequencyData.optimalRange.max}
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">BPM 추이</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={report.frequencyData.trend} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="left" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[20, 30]} />
                      <YAxis yAxisId="right" orientation="right" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[2, 3]} />
                      <Tooltip content={<CustomTooltip />} />
                      <ReferenceLine yAxisId="left" y={report.frequencyData.optimalRange.min} stroke="#10B981" strokeDasharray="5 5" />
                      <ReferenceLine yAxisId="left" y={report.frequencyData.optimalRange.max} stroke="#10B981" strokeDasharray="5 5" />
                      <Bar yAxisId="left" dataKey="bpm" name="BPM" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={20} />
                      <Line yAxisId="right" type="monotone" dataKey="repDuration" name="Rep 시간" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, fill: '#F59E0B' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {kpiType === 'amplitude' && (
          <>
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">좌우 진폭 비교</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-emerald-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-medium text-slate-600">왼쪽</span>
                    </div>
                    <div className="text-2xl font-bold text-emerald-600">{report.amplitudeData.current.left.avg}°</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {report.amplitudeData.current.left.min}° ~ {report.amplitudeData.current.left.max}°
                    </div>
                    <div className="text-xs text-slate-400">표준편차: ±{report.amplitudeData.current.left.std}°</div>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-xs font-medium text-slate-600">오른쪽</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{report.amplitudeData.current.right.avg}°</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {report.amplitudeData.current.right.min}° ~ {report.amplitudeData.current.right.max}°
                    </div>
                    <div className="text-xs text-slate-400">표준편차: ±{report.amplitudeData.current.right.std}°</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">좌우 진폭 추이</h3>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.amplitudeData.trend} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} domain={[35, 50]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="top" height={30} iconType="circle" iconSize={10} />
                      <Line type="monotone" dataKey="left" name="왼쪽" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} />
                      <Line type="monotone" dataKey="right" name="오른쪽" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Analysis Summary */}
        <section className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">분석 요약</h3>
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-3xl p-5 border border-slate-200">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 flex items-center justify-center ${config.bgColor} rounded-xl flex-shrink-0`}>
                <i className={`text-xl ${config.icon} ${config.textColor}`}></i>
              </div>
              <div>
                <div className="font-semibold text-slate-800 mb-2">{config.title} 분석</div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {kpiType === 'balance' && '좌우 밸런스가 꾸준히 개선되고 있습니다. 위상차가 줄어들고 동기화율이 높아지면서 더 효율적인 운동이 가능해졌습니다. 부상 위험도 감소했습니다.'}
                  {kpiType === 'rom' && 'ROM 일관성이 향상되었습니다. 특히 무릎과 엉덩이 관절의 가동 범위가 목표치에 근접했습니다. 발목 가동성은 추가 개선이 필요합니다.'}
                  {kpiType === 'tempo' && '운동 템포가 권장 범위 내에서 안정적으로 유지되고 있습니다. 수축/이완 비율이 적절하며, 일관된 리듬으로 운동하고 있습니다.'}
                  {kpiType === 'stability' && '안정성이 크게 향상되었습니다. 코어 근력과 자세 제어 능력이 발전하면서 운동 중 흔들림이 줄어들었습니다.'}
                  {kpiType === 'amplitude' && '진폭 균일도가 개선되고 있지만, 다른 지표 대비 낮은 편입니다. 각 반복의 움직임 범위를 더 일정하게 유지하는 연습이 필요합니다.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
