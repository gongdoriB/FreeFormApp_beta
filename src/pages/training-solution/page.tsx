
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 약점 분석 데이터
const weaknessAnalysis = [
  {
    id: 'hip-mobility',
    area: '고관절 가동성',
    icon: 'ri-body-scan-line',
    score: 68,
    severity: 'high',
    description: '스쿼트 시 고관절 굴곡 범위가 제한적입니다',
    relatedMetric: 'ROM'
  },
  {
    id: 'core-stability',
    area: '코어 안정성',
    icon: 'ri-shield-line',
    score: 75,
    severity: 'medium',
    description: '하강 시 허리 아치가 과도하게 발생합니다',
    relatedMetric: '안정성'
  },
  {
    id: 'ankle-mobility',
    area: '발목 가동성',
    icon: 'ri-footprint-line',
    score: 72,
    severity: 'medium',
    description: '발목 배굴 각도가 목표치에 미달합니다',
    relatedMetric: 'ROM'
  }
];

// 보조운동 추천 데이터
const accessoryExercises = [
  {
    id: 1,
    name: '고블릿 스쿼트',
    nameEn: 'Goblet Squat',
    targetArea: '고관절 가동성',
    sets: '3세트',
    reps: '12회',
    difficulty: '초급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20performing%20goblet%20squat%20exercise%20with%20kettlebell%20in%20modern%20gym%20setting%20clean%20white%20background%20professional%20fitness%20photography%20athletic%20form%20demonstration&width=400&height=300&seq=1&orientation=landscape',
    youtubeId: 'MeIiIdhvXT4',
    youtubeTitle: '고블릿 스쿼트 완벽 가이드',
    duration: '8:24'
  },
  {
    id: 2,
    name: '힙 플렉서 스트레칭',
    nameEn: 'Hip Flexor Stretch',
    targetArea: '고관절 가동성',
    sets: '3세트',
    reps: '30초 유지',
    difficulty: '초급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20doing%20hip%20flexor%20stretch%20lunge%20position%20in%20bright%20fitness%20studio%20clean%20minimal%20background%20professional%20stretching%20demonstration%20athletic%20wear&width=400&height=300&seq=2&orientation=landscape',
    youtubeId: 'YQmpO9VT2X4',
    youtubeTitle: '고관절 유연성 향상 스트레칭',
    duration: '6:15'
  },
  {
    id: 3,
    name: '데드버그',
    nameEn: 'Dead Bug',
    targetArea: '코어 안정성',
    sets: '3세트',
    reps: '10회 (양쪽)',
    difficulty: '초급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20performing%20dead%20bug%20core%20exercise%20lying%20on%20yoga%20mat%20in%20modern%20gym%20clean%20white%20background%20professional%20fitness%20photography%20core%20stability%20training&width=400&height=300&seq=3&orientation=landscape',
    youtubeId: 'I5xbsA71v1A',
    youtubeTitle: '데드버그 - 코어 안정화 운동',
    duration: '5:42'
  },
  {
    id: 4,
    name: '버드독',
    nameEn: 'Bird Dog',
    targetArea: '코어 안정성',
    sets: '3세트',
    reps: '8회 (양쪽)',
    difficulty: '초급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20doing%20bird%20dog%20exercise%20on%20hands%20and%20knees%20in%20fitness%20studio%20clean%20minimal%20background%20professional%20core%20exercise%20demonstration%20athletic%20form&width=400&height=300&seq=4&orientation=landscape',
    youtubeId: 'wiFNA3sqjCA',
    youtubeTitle: '버드독 운동 올바른 자세',
    duration: '4:58'
  },
  {
    id: 5,
    name: '월 앵클 스트레칭',
    nameEn: 'Wall Ankle Stretch',
    targetArea: '발목 가동성',
    sets: '3세트',
    reps: '30초 유지',
    difficulty: '초급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20performing%20wall%20ankle%20stretch%20calf%20stretch%20against%20wall%20in%20gym%20clean%20white%20background%20professional%20stretching%20photography%20athletic%20flexibility%20training&width=400&height=300&seq=5&orientation=landscape',
    youtubeId: 'XISJxwXbVnw',
    youtubeTitle: '발목 가동성 향상 스트레칭',
    duration: '7:33'
  },
  {
    id: 6,
    name: '밴디드 앵클 모빌리티',
    nameEn: 'Banded Ankle Mobility',
    targetArea: '발목 가동성',
    sets: '2세트',
    reps: '15회 (양쪽)',
    difficulty: '중급',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20using%20resistance%20band%20for%20ankle%20mobility%20exercise%20in%20modern%20gym%20clean%20minimal%20background%20professional%20fitness%20photography%20mobility%20training%20demonstration&width=400&height=300&seq=6&orientation=landscape',
    youtubeId: 'IikP_teeLkI',
    youtubeTitle: '밴드를 이용한 발목 가동성 운동',
    duration: '9:12'
  }
];

// 스트레칭 추천 데이터
const stretchingRecommendations = [
  {
    id: 1,
    name: '90/90 힙 스트레칭',
    duration: '60초 × 2세트',
    targetArea: '고관절',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20doing%2090%2090%20hip%20stretch%20seated%20position%20on%20yoga%20mat%20clean%20white%20studio%20background%20professional%20stretching%20photography%20hip%20mobility%20exercise&width=300&height=300&seq=7&orientation=squarish',
    youtubeId: 'wfKYBVVCqps',
    youtubeTitle: '90/90 힙 스트레칭 완벽 가이드'
  },
  {
    id: 2,
    name: '피전 스트레칭',
    duration: '45초 × 2세트',
    targetArea: '고관절/둔근',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20performing%20pigeon%20pose%20stretch%20yoga%20position%20on%20mat%20in%20bright%20studio%20clean%20minimal%20background%20professional%20flexibility%20training%20photography&width=300&height=300&seq=8&orientation=squarish',
    youtubeId: 'FVmMCesyJVQ',
    youtubeTitle: '피전 포즈 스트레칭'
  },
  {
    id: 3,
    name: '캣카우 스트레칭',
    duration: '10회 × 3세트',
    targetArea: '척추/코어',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20doing%20cat%20cow%20stretch%20yoga%20pose%20on%20hands%20and%20knees%20clean%20white%20studio%20background%20professional%20spine%20mobility%20exercise%20photography&width=300&height=300&seq=9&orientation=squarish',
    youtubeId: 'kqnua4rHVVA',
    youtubeTitle: '캣카우 스트레칭 - 척추 건강'
  },
  {
    id: 4,
    name: '종아리 스트레칭',
    duration: '30초 × 3세트',
    targetArea: '발목/종아리',
    thumbnail: 'https://readdy.ai/api/search-image?query=Person%20performing%20standing%20calf%20stretch%20against%20wall%20in%20gym%20clean%20minimal%20background%20professional%20stretching%20demonstration%20athletic%20flexibility%20training&width=300&height=300&seq=10&orientation=squarish',
    youtubeId: 'u1sfPfsESDQ',
    youtubeTitle: '종아리 스트레칭 완벽 가이드'
  }
];

// 추천 유튜브 영상 데이터
const recommendedVideos = [
  {
    id: 1,
    title: '스쿼트 자세 교정 - 고관절 가동성 향상법',
    channel: '피지컬갤러리',
    views: '245만회',
    duration: '12:34',
    thumbnail: 'https://readdy.ai/api/search-image?query=Professional%20fitness%20trainer%20demonstrating%20squat%20form%20correction%20in%20modern%20gym%20studio%20clean%20background%20youtube%20thumbnail%20style%20high%20quality%20fitness%20education%20content&width=480&height=270&seq=11&orientation=landscape',
    youtubeId: 'Dy28eq2PjcM',
    category: '고관절'
  },
  {
    id: 2,
    title: '코어 안정화 운동 루틴 - 허리 통증 예방',
    channel: '운동하는 의사',
    views: '189만회',
    duration: '15:22',
    thumbnail: 'https://readdy.ai/api/search-image?query=Fitness%20instructor%20showing%20core%20stability%20exercises%20plank%20variations%20in%20bright%20gym%20studio%20clean%20background%20youtube%20fitness%20video%20thumbnail%20professional%20quality&width=480&height=270&seq=12&orientation=landscape',
    youtubeId: 'DHvSGdCIZyQ',
    category: '코어'
  },
  {
    id: 3,
    title: '발목 가동성 테스트 & 개선 운동',
    channel: '모빌리티 랩',
    views: '98만회',
    duration: '10:45',
    thumbnail: 'https://readdy.ai/api/search-image?query=Physical%20therapist%20demonstrating%20ankle%20mobility%20exercises%20and%20tests%20in%20clinical%20setting%20clean%20white%20background%20youtube%20educational%20fitness%20content%20professional%20quality&width=480&height=270&seq=13&orientation=landscape',
    youtubeId: 'XISJxwXbVnw',
    category: '발목'
  },
  {
    id: 4,
    title: '운동 전 필수 워밍업 루틴 10분',
    channel: '홈트레이닝',
    views: '312만회',
    duration: '10:00',
    thumbnail: 'https://readdy.ai/api/search-image?query=Athletic%20person%20doing%20dynamic%20warmup%20exercises%20stretching%20in%20modern%20home%20gym%20clean%20minimal%20background%20youtube%20fitness%20video%20thumbnail%20energetic%20movement&width=480&height=270&seq=14&orientation=landscape',
    youtubeId: 'R0mMyV5OtcM',
    category: '워밍업'
  }
];

export default function TrainingSolutionPage() {
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState<string>('전체');
  const [selectedVideo, setSelectedVideo] = useState<{youtubeId: string; title: string} | null>(null);

  const filters = ['전체', '고관절 가동성', '코어 안정성', '발목 가동성'];

  const filteredExercises = selectedFilter === '전체' 
    ? accessoryExercises 
    : accessoryExercises.filter(ex => ex.targetArea === selectedFilter);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return { bg: 'bg-rose-50', text: 'text-rose-500', border: 'border-rose-100', bar: 'bg-rose-400' };
      case 'medium': return { bg: 'bg-amber-50', text: 'text-amber-500', border: 'border-amber-100', bar: 'bg-amber-400' };
      case 'low': return { bg: 'bg-teal-50', text: 'text-teal-500', border: 'border-teal-100', bar: 'bg-teal-400' };
      default: return { bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-100', bar: 'bg-slate-400' };
    }
  };

  const openYoutubeVideo = (youtubeId: string, title: string) => {
    setSelectedVideo({ youtubeId, title });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* Header */}
      <header className="bg-white px-6 py-6 border-b border-slate-100 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate('/workout-summary')} className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full cursor-pointer">
            <i className="ri-arrow-left-line text-xl text-slate-600"></i>
          </button>
          <h1 className="text-lg font-bold text-slate-800">트레이닝 솔루션</h1>
          <button className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full cursor-pointer">
            <i className="ri-bookmark-line text-xl text-slate-600"></i>
          </button>
        </div>
      </header>

      <main className="px-6 pt-6">
        {/* 약점 분석 결과 섹션 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">감지된 약점 영역</h2>
            <span className="px-3 py-1 bg-rose-100 text-rose-600 text-xs font-semibold rounded-full">
              {weaknessAnalysis.length}개 영역
            </span>
          </div>

          <div className="space-y-3">
            {weaknessAnalysis.map((weakness) => {
              const colors = getSeverityColor(weakness.severity);
              return (
                <div 
                  key={weakness.id} 
                  className={`bg-white ${colors.border} border rounded-2xl p-4 shadow-sm`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 flex items-center justify-center ${colors.bg} rounded-xl flex-shrink-0`}>
                      <i className={`${weakness.icon} text-2xl ${colors.text}`}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-slate-800">{weakness.area}</h3>
                        <span className={`text-lg font-bold ${colors.text}`}>{weakness.score}점</span>
                      </div>
                      <p className="text-xs text-slate-500 mb-3">{weakness.description}</p>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${colors.bar} rounded-full transition-all`}
                          style={{ width: `${weakness.score}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 맞춤형 보조운동 추천 섹션 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">맞춤 보조운동</h2>
            <span className="text-xs text-slate-400">{filteredExercises.length}개 운동</span>
          </div>

          {/* 필터 */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedFilter === filter
                    ? 'bg-teal-500 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* 운동 카드 그리드 */}
          <div className="grid grid-cols-2 gap-3">
            {filteredExercises.map((exercise) => (
              <div 
                key={exercise.id} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100"
              >
                <div className="relative">
                  <img 
                    src={exercise.thumbnail} 
                    alt={exercise.name}
                    className="w-full h-32 object-cover object-top"
                  />
                  <span className="absolute top-2 right-2 px-2 py-1 bg-teal-500 text-white text-xs font-medium rounded-full">
                    {exercise.difficulty}
                  </span>
                  <button 
                    onClick={() => openYoutubeVideo(exercise.youtubeId, exercise.youtubeTitle)}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-white/90 rounded-full">
                      <i className="ri-play-fill text-2xl text-teal-500"></i>
                    </div>
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm text-slate-800 mb-1">{exercise.name}</h3>
                  <p className="text-xs text-slate-400 mb-2">{exercise.targetArea}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{exercise.sets} • {exercise.reps}</span>
                    <button 
                      onClick={() => openYoutubeVideo(exercise.youtubeId, exercise.youtubeTitle)}
                      className="text-xs text-teal-500 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <i className="ri-youtube-line"></i>
                      영상
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 스트레칭 추천 섹션 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">운동 후 스트레칭</h2>
              <p className="text-xs text-slate-400 mt-0.5">부상 예방과 회복을 위한 필수 스트레칭</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {stretchingRecommendations.map((stretch) => (
              <div 
                key={stretch.id}
                onClick={() => openYoutubeVideo(stretch.youtubeId, stretch.youtubeTitle)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="relative">
                  <img 
                    src={stretch.thumbnail} 
                    alt={stretch.name}
                    className="w-full h-28 object-cover object-top"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <div className="w-10 h-10 flex items-center justify-center bg-white/90 rounded-full">
                      <i className="ri-play-fill text-xl text-teal-500"></i>
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm text-slate-800 mb-1">{stretch.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{stretch.targetArea}</span>
                    <span className="text-xs text-teal-500 font-medium">{stretch.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 추천 유튜브 영상 섹션 */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">추천 영상</h2>
              <p className="text-xs text-slate-400 mt-0.5">전문가의 상세한 동작 설명</p>
            </div>
            <button className="text-xs text-teal-500 font-medium flex items-center gap-1 cursor-pointer">
              전체보기
              <i className="ri-arrow-right-s-line"></i>
            </button>
          </div>

          <div className="space-y-3">
            {recommendedVideos.map((video) => (
              <div 
                key={video.id}
                onClick={() => openYoutubeVideo(video.youtubeId, video.title)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 flex cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="relative w-36 flex-shrink-0">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="w-full h-24 object-cover object-top"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 flex items-center justify-center bg-white/90 rounded-full">
                      <i className="ri-play-fill text-xl text-rose-500"></i>
                    </div>
                  </div>
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 text-white text-xs rounded">
                    {video.duration}
                  </span>
                </div>
                <div className="p-3 flex flex-col justify-center flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-slate-800 mb-1 line-clamp-2">{video.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{video.channel}</span>
                    <span>•</span>
                    <span>{video.views}</span>
                  </div>
                  <span className="mt-2 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded-full w-fit">
                    #{video.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 오늘의 솔루션 요약 */}
        <section className="mb-6">
          <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 flex items-center justify-center bg-white/20 rounded-xl">
                <i className="ri-lightbulb-line text-2xl"></i>
              </div>
              <div>
                <h3 className="font-bold text-lg">오늘의 솔루션 요약</h3>
                <p className="text-teal-100 text-xs">약점 개선을 위한 맞춤 플랜</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <i className="ri-focus-3-line text-teal-200"></i>
                  <span className="text-sm font-medium">주요 개선 포인트</span>
                </div>
                <p className="text-xs text-teal-100 pl-6">고관절 가동성 향상에 집중하세요</p>
              </div>
              
              <div className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <i className="ri-time-line text-teal-200"></i>
                  <span className="text-sm font-medium">권장 소요 시간</span>
                </div>
                <p className="text-xs text-teal-100 pl-6">보조운동 15분 + 스트레칭 10분</p>
              </div>
              
              <div className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <i className="ri-calendar-check-line text-teal-200"></i>
                  <span className="text-sm font-medium">권장 빈도</span>
                </div>
                <p className="text-xs text-teal-100 pl-6">주 3-4회, 메인 운동 전후로 실시</p>
              </div>
            </div>
          </div>
        </section>

        {/* 하단 버튼 */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-4 rounded-2xl transition-colors shadow-lg shadow-teal-500/20 whitespace-nowrap cursor-pointer"
          >
            홈으로 돌아가기
          </button>
          <button
            onClick={() => navigate('/workout-summary')}
            className="w-full bg-white hover:bg-slate-50 text-slate-700 font-semibold py-4 rounded-2xl text-center border border-slate-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            운동 요약 다시보기
          </button>
        </div>
      </main>

      {/* 유튜브 영상 모달 */}
      {selectedVideo && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div 
            className="bg-white rounded-2xl overflow-hidden w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800 text-sm line-clamp-1 pr-4">{selectedVideo.title}</h3>
              <button 
                onClick={() => setSelectedVideo(null)}
                className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full flex-shrink-0 cursor-pointer"
              >
                <i className="ri-close-line text-lg text-slate-600"></i>
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1`}
                title={selectedVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="p-4">
              <a 
                href={`https://www.youtube.com/watch?v=${selectedVideo.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-youtube-fill text-xl"></i>
                YouTube에서 보기
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
