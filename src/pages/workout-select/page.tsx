import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { workoutTypes } from '../../mocks/workouts';

export default function WorkoutSelectPage() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<typeof workoutTypes[0] | null>(null);

  const handleWorkoutClick = (e: React.MouseEvent, workout: typeof workoutTypes[0]) => {
    if (workout.id !== 'squat') {
      e.preventDefault();
      setSelectedWorkout(workout);
      setShowModal(true);
    }
  };

  const handleGoToSquat = () => {
    setShowModal(false);
    navigate('/workout-camera?type=squat');
  };

  return (
    <>
      {/* Main Content */}
      <main className="px-6 py-6">
        <p className="text-slate-500 text-sm mb-6">분석할 운동을 선택하세요</p>

        {/* Workout Grid - InBody Style */}
        <div className="grid grid-cols-2 gap-4">
          {workoutTypes.map((workout) => (
            <Link
              key={workout.id}
              to={`/workout-camera?type=${workout.id}`}
              onClick={(e) => handleWorkoutClick(e, workout)}
              className={`relative bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:border-teal-200 hover:shadow-md transition-all group ${
                workout.id !== 'squat' ? 'opacity-80' : ''
              }`}
            >
              {workout.id !== 'squat' && (
                <div className="absolute top-3 right-3 z-10">
                  <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    준비중
                  </span>
                </div>
              )}
              <div
                className="w-12 h-12 flex items-center justify-center rounded-xl mb-4 transition-colors"
                style={{ backgroundColor: `${workout.color}15` }}
              >
                <i className={`${workout.icon} text-2xl`} style={{ color: workout.color }}></i>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1 group-hover:text-teal-600 transition-colors">
                {workout.name}
              </h3>
              <p className="text-xs text-slate-400 mb-3">{workout.nameEn}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 bg-slate-50 px-2 py-1 rounded-full">
                  {workout.totalSets} 세트
                </span>
                <span className="text-teal-500 font-semibold">{workout.avgScore}점</span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      {/* Redirection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl transition-all duration-300 transform">
            <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <i className="ri-information-line text-3xl text-teal-600"></i>
            </div>
            <h2 className="text-xl font-bold text-center text-slate-800 mb-3">
              현재는 스쿼트만 가능해요
            </h2>
            <p className="text-slate-500 text-center text-sm mb-8 leading-relaxed">
              MVP 실험 기간 동안은 <span className="font-bold text-slate-700">스쿼트 분석</span>만
              제공하고 있습니다. 다른 운동은 곧 찾아뵐게요!
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleGoToSquat}
                className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-teal-500/20 active:scale-[0.98]"
              >
                스쿼트 분석하러 가기
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium py-4 rounded-2xl transition-all active:scale-[0.98]"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

