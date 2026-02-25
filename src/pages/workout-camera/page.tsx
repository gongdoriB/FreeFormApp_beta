import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer
} from 'recharts';
import { freeformApi } from '../../services/freeformApi';
import { LiveSquatState } from '../../types/freeform';
import { auth } from '../../lib/firebase';
import { saveWorkoutRecord } from '../../lib/supabase';

// 실시간 센서 시각화용 데이터 (심장 박동 느낌)
const generateInitialData = () => {
  const data = [];
  for (let i = 0; i < 30; i++) {
    data.push({
      time: i * 0.1,
      left: 85 + Math.sin(i * 0.4) * 8 + Math.random() * 2,
      right: 85 + Math.sin(i * 0.4 + 0.15) * 8 + Math.random() * 2
    });
  }
  return data;
};

export default function WorkoutCameraPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const workoutType = searchParams.get('type') || 'squat';

  const [isRecording, setIsRecording] = useState(false);
  const [liveState, setLiveState] = useState<LiveSquatState | null>(null);
  const [sensorConnected] = useState({ left: true, right: true });
  const [realtimeData, setRealtimeData] = useState(generateInitialData());

  // 현재 센서 시각화 값
  const [currentValues, setCurrentValues] = useState({
    left: 85,
    right: 85,
    symmetry: 95,
    phaseDiff: 0.05,
    syncRate: 98
  });

  const workoutNames: { [key: string]: string } = {
    'squat': '스쿼트'
  };

  const handleStart = () => {
    setIsRecording(true);
  };

  const handleStop = () => {
    setIsRecording(false);
  };

  const handleEndSet = async () => {
    const user = (auth as any).currentUser;
    if (user && isRecording) {
      try {
        await saveWorkoutRecord({
          user_id: user.uid,
          workout_type: workoutType,
          exercise_name: workoutNames[workoutType] || '스쿼트',
          sets: liveState?.currentSet || 1,
          reps: liveState?.currentReps || 0,
          duration_seconds: 0, // TODO: 실제 타이머 적용
          safety_score: Math.round(currentValues.symmetry),
          metrics: {
            knee_stability: 92,
            spine_alignment: 88,
            balance: Math.round(currentValues.symmetry),
            range_of_motion: 85
          },
          warnings: liveState?.warnings || []
        });
      } catch (error) {
        console.error('Failed to save workout record:', error);
      }
    }
    setIsRecording(false);
    navigate('/workout-summary');
  };

  // 실시간 상태 폴링 시뮬레이션
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording) {
      interval = setInterval(async () => {
        try {
          const state = await freeformApi.getLiveSquatState();
          setLiveState(state);
        } catch (error) {
          console.error('Failed to fetch live state:', error);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // 그래프 애니메이션 시뮬레이션
  useEffect(() => {
    if (isRecording) {
      const dataInterval = setInterval(() => {
        setRealtimeData(prev => {
          const newData = [...prev.slice(1)];
          const lastTime = prev[prev.length - 1].time;
          const newTime = lastTime + 0.1;

          const leftVal = 85 + Math.sin(newTime * 4) * 10 + Math.random() * 3;
          const rightVal = 85 + Math.sin(newTime * 4 + 0.2) * 10 + Math.random() * 3;

          newData.push({
            time: newTime,
            left: leftVal,
            right: rightVal
          });

          // 시각적 보조 지표 업데이트
          const diff = Math.abs(leftVal - rightVal);
          setCurrentValues({
            left: leftVal,
            right: rightVal,
            symmetry: Math.max(70, 100 - diff * 2),
            phaseDiff: Math.random() * 0.15,
            syncRate: Math.max(85, 100 - Math.random() * 10)
          });

          return newData;
        });
      }, 80);

      return () => clearInterval(dataInterval);
    }
  }, [isRecording]);

  const getSymmetryColor = (value: number) => {
    if (value >= 95) return 'text-teal-500';
    if (value >= 85) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-hidden pb-24">
      {/* Top Bar - InBody Style */}
      <div className="relative z-10 bg-white px-6 py-4 flex items-center justify-between border-b border-slate-100">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full"
        >
          <i className="ri-close-line text-xl text-slate-600"></i>
        </button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-slate-800">{workoutNames[workoutType] || '운동'}</h1>
        </div>
        <div className="w-10"></div>
      </div>

      {/* IMU Sensor Status - InBody Style */}
      <div className="relative z-10 px-6 py-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center bg-teal-50 rounded-lg">
                <i className="ri-sensor-line text-lg text-teal-500"></i>
              </div>
              <span className="text-sm font-semibold text-slate-700">IMU 센서 상태</span>
            </div>
            <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-full">
              <div className={`w-2 h-2 rounded-full ${sensorConnected.left && sensorConnected.right ? 'bg-teal-500' : 'bg-rose-500'} animate-pulse`}></div>
              <span className={`text-xs font-semibold ${sensorConnected.left && sensorConnected.right ? 'text-teal-600' : 'text-rose-600'}`}>
                {sensorConnected.left && sensorConnected.right ? '연결됨' : '연결 확인'}
              </span>
            </div>
          </div>

          {/* Sensor Indicators */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-xs font-medium text-slate-600">왼쪽 무릎</span>
              </div>
              <div className="text-2xl font-bold text-emerald-600">{Math.round(currentValues.left)}°</div>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span className="text-xs font-medium text-slate-600">오른쪽 무릎</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">{Math.round(currentValues.right)}°</div>
            </div>
          </div>
        </div>
      </div>

      {/* Rep Counter - InBody Style */}
      {isRecording && liveState && (
        <div className="relative z-10 px-6 mb-4">
          <div className="bg-white rounded-2xl px-8 py-6 text-center shadow-sm border border-slate-100">
            <div className="text-6xl font-bold text-teal-500 mb-1">{liveState.currentReps}</div>
            <div className="text-sm text-slate-400">회 (세트 {liveState.currentSet}/{liveState.totalSets})</div>
          </div>
        </div>
      )}

      {/* Real-time Graph & Symmetry */}
      {isRecording && (
        <div className="relative z-10 px-6 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={realtimeData}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={[60, 110]} />
                  <Line type="monotone" dataKey="left" stroke="#10B981" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="right" stroke="#3B82F6" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="text-center mb-4">
              <div className="text-xs text-slate-400 mb-2">좌우 대칭도</div>
              <div className={`text-5xl font-bold ${getSymmetryColor(currentValues.symmetry)}`}>
                {Math.round(currentValues.symmetry)}
              </div>
            </div>
            <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`absolute left-0 top-0 h-full transition-all duration-300 ${currentValues.symmetry >= 90 ? 'bg-teal-400' : 'bg-rose-400'}`}
                style={{ width: `${currentValues.symmetry}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Warning Overlay */}
      {isRecording && liveState && liveState.warnings.length > 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full px-10">
          <div className="bg-rose-500 rounded-3xl p-6 shadow-2xl animate-bounce">
            <div className="flex items-center gap-4 text-white">
              <i className="ri-alert-fill text-4xl"></i>
              <div>
                <p className="font-bold text-lg">자세 주의</p>
                <p className="text-sm opacity-90">{liveState.warnings[0]}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Controls - InBody Style */}
      <div className="fixed bottom-24 left-0 right-0 z-10 px-6">
        <div className="flex items-center justify-center gap-4">
          {!isRecording ? (
            <button
              onClick={handleStart}
              className="w-20 h-20 flex items-center justify-center bg-teal-500 hover:bg-teal-600 rounded-full shadow-xl shadow-teal-500/30 transition-all active:scale-95"
            >
              <i className="ri-play-fill text-4xl text-white"></i>
            </button>
          ) : (
            <>
              <button
                onClick={handleStop}
                className="w-16 h-16 flex items-center justify-center bg-slate-200 hover:bg-slate-300 rounded-full transition-colors"
              >
                <i className="ri-pause-fill text-3xl text-slate-600"></i>
              </button>
              <button
                onClick={handleEndSet}
                className="px-8 py-4 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-full transition-colors shadow-lg shadow-teal-500/30"
              >
                세트 종료
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

