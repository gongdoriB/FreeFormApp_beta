
import React from 'react';

const PhoneFrame = ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div className="flex flex-col items-center gap-4 min-w-[320px]">
        <div className="text-xl font-bold text-slate-700">{title}</div>
        <div className="relative w-[280px] h-[580px] bg-slate-900 rounded-[3rem] p-3 shadow-2xl border-4 border-slate-200 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-xl z-20"></div>
            <div className="w-full h-full bg-slate-50 rounded-[2.2rem] overflow-hidden relative flex flex-col">
                {children}
            </div>
        </div>
    </div>
);

const Arrow = () => (
    <div className="hidden lg:flex items-center justify-center text-slate-300 mx-4">
        <i className="ri-arrow-right-line text-4xl"></i>
    </div>
);

export default function FlowchartPage() {
    return (
        <div className="min-h-screen bg-slate-100 p-10 flex flex-col items-center justify-start font-sans overflow-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-slate-800 mb-2">FreeForm 사용자 경험(UX) 흐름도</h1>
                <p className="text-slate-500">핵심 기능: 대시보드 → 운동 선택 → 실시간 분석(IMU) → 결과 리포트</p>
            </div>

            <div className="flex flex-col lg:flex-row items-start gap-12 overflow-x-auto pb-10 w-full justify-center px-4">

                {/* Screen 1: Home */}
                <PhoneFrame title="1. 홈 대시보드">
                    {/* Header */}
                    <div className="bg-white p-4 pb-2 flex justify-between items-center border-b border-slate-100 shrink-0">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white"><i className="ri-pulse-line"></i></div>
                            <span className="font-bold text-slate-800">FreeForm</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                    </div>
                    {/* Content */}
                    <div className="p-4 space-y-4 overflow-hidden flex-1 no-scrollbar">
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-slate-400 font-medium">안전 점수</span>
                                <span className="bg-teal-50 text-teal-600 px-2 py-0.5 rounded text-[10px] font-bold">안정</span>
                            </div>
                            <div className="flex items-end gap-2 mb-3">
                                <span className="text-5xl font-bold text-teal-500">94</span>
                                <span className="text-sm text-slate-300 mb-2">/100</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full w-[94%] bg-gradient-to-r from-teal-400 to-teal-500 rounded-full"></div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
                                <div className="text-3xl font-bold text-slate-800 mb-1">3</div>
                                <div className="text-[11px] text-slate-400">완료 세트</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
                                <div className="text-3xl font-bold text-emerald-500 mb-1">+5%</div>
                                <div className="text-[11px] text-slate-400">성장률</div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <div className="text-sm font-bold text-slate-800 mb-2">최근 활동</div>
                            <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                                    <i className="ri-run-line text-lg"></i>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-700 text-sm">스쿼트</div>
                                    <div className="text-xs text-slate-400">어제, 3세트 완료</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating Action Button-ish */}
                    <div className="p-4 pt-0 shrink-0">
                        <div className="bg-teal-500 text-white py-3 rounded-xl text-center font-bold shadow-lg shadow-teal-500/20 text-sm">
                            운동 시작하기
                        </div>
                    </div>

                    {/* Nav */}
                    <div className="bg-white border-t border-slate-100 p-3 flex justify-around shrink-0 pb-6">
                        <i className="ri-home-5-fill text-teal-500 text-xl"></i>
                        <i className="ri-play-circle-line text-slate-300 text-xl"></i>
                        <i className="ri-trophy-line text-slate-300 text-xl"></i>
                        <i className="ri-line-chart-line text-slate-300 text-xl"></i>
                    </div>
                </PhoneFrame>

                <Arrow />

                {/* Screen 2: Select */}
                <PhoneFrame title="2. 운동 선택">
                    <div className="bg-white p-4 pb-2 border-b border-slate-100 shrink-0 pt-10">
                        <h2 className="text-xl font-bold text-slate-800">운동 종목 선택</h2>
                        <p className="text-xs text-slate-400">오늘 진행할 운동을 선택하세요.</p>
                    </div>

                    <div className="p-4 grid grid-cols-2 gap-3 content-start flex-1 overflow-hidden">
                        {[
                            { name: '스쿼트', icon: 'ri-download-2-line', color: 'teal' },
                            { name: '데드리프트', icon: 'ri-upload-2-line', color: 'slate' },
                            { name: '벤치프레스', icon: 'ri-pushpin-2-line', color: 'slate' },
                            { name: '런지', icon: 'ri-walk-line', color: 'slate' },
                            { name: '오버헤드', icon: 'ri-arrow-up-circle-line', color: 'slate' },
                            { name: '바벨로우', icon: 'ri-drag-move-line', color: 'slate' }
                        ].map((item, i) => (
                            <div key={i} className={`aspect-square p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${item.color === 'teal' ? 'border-teal-500 bg-teal-50 shadow-md ring-2 ring-teal-100' : 'border-slate-100 bg-white hover:bg-slate-50'}`}>
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${item.color === 'teal' ? 'bg-white text-teal-500' : 'bg-slate-100 text-slate-400'}`}>
                                    <i className={item.icon}></i>
                                </div>
                                <span className={`text-sm font-bold ${item.color === 'teal' ? 'text-teal-700' : 'text-slate-500'}`}>{item.name}</span>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 pb-6 shrink-0 bg-gradient-to-t from-white via-white to-transparent">
                        <button className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold shadow-lg text-sm">
                            선택 완료
                        </button>
                    </div>
                </PhoneFrame>

                <Arrow />

                {/* Screen 3: Camera/IMU Action */}
                <PhoneFrame title="3. 실시간 코칭 (IMU)">
                    {/* Simul Camera Feed Context */}
                    <div className="absolute inset-0 bg-slate-800 flex flex-col">

                        {/* Header Overlay */}
                        <div className="absolute top-8 left-0 right-0 p-4 z-10 flex justify-between items-start">
                            <div className="bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                <span className="text-white text-xs font-medium">Monitoring</span>
                            </div>
                            <div className="bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                                <span className="text-white text-xs font-bold">Squat</span>
                            </div>
                        </div>

                        {/* Main Visual - Skeleton / Avatar */}
                        <div className="flex-1 relative flex items-center justify-center">
                            {/* Simulated Body */}
                            <div className="relative w-40 h-64 opacity-80">
                                {/* Head */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full border-2 border-teal-400 bg-teal-400/20"></div>
                                {/* Spine */}
                                <div className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-20 bg-teal-400/50"></div>
                                {/* Hips */}
                                <div className="absolute top-28 left-1/2 -translate-x-1/2 w-16 h-0.5 bg-teal-400"></div>
                                {/* Legs */}
                                <div className="absolute top-28 left-1/2 -translate-x-8 w-1 h-24 bg-teal-500 origin-top -rotate-12"></div>
                                <div className="absolute top-28 left-1/2 translate-x-8 w-1 h-24 bg-teal-500 origin-top rotate-12"></div>

                                {/* Sensor Hotspots */}
                                <div className="absolute top-44 left-1/2 -translate-x-10 w-4 h-4 rounded-full bg-teal-400 animate-ping"></div>
                                <div className="absolute top-44 left-1/2 translate-x-6 w-4 h-4 rounded-full bg-teal-400 animate-ping" style={{ animationDelay: '0.2s' }}></div>
                            </div>

                            {/* Augmented Stats Floating */}
                            <div className="absolute top-1/2 left-4 bg-teal-500/90 backdrop-blur px-3 py-1.5 rounded-lg border border-teal-400 shadow-lg transform -translate-y-12">
                                <div className="text-[10px] text-teal-100 uppercase font-bold">L. Angle</div>
                                <div className="text-xl font-mono font-bold text-white">92°</div>
                            </div>
                            <div className="absolute top-1/2 right-4 bg-blue-500/90 backdrop-blur px-3 py-1.5 rounded-lg border border-blue-400 shadow-lg transform -translate-y-8">
                                <div className="text-[10px] text-blue-100 uppercase font-bold">R. Angle</div>
                                <div className="text-xl font-mono font-bold text-white">88°</div>
                            </div>
                        </div>

                        {/* Bottom Dashboard Overlay */}
                        <div className="bg-white/10 backdrop-blur-md rounded-t-[2rem] p-5 pb-8 border-t border-white/10">
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <div className="text-teal-400 text-[10px] font-bold uppercase tracking-wider mb-1">Balance Score</div>
                                    <div className="text-4xl font-bold text-white flex items-baseline gap-2">
                                        94 <span className="text-base text-white/50 font-normal">%</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Reps</div>
                                    <div className="text-4xl font-bold text-white">8<span className="text-lg text-white/50">/12</span></div>
                                </div>
                            </div>

                            {/* Live Graph Mockup */}
                            <div className="h-12 flex items-end justify-between gap-1 opacity-80">
                                {[20, 45, 30, 60, 40, 50, 70, 45, 60, 50, 40, 30, 50, 60, 55, 40, 30, 20].map((h, i) => (
                                    <div key={i} style={{ height: `${h}%` }} className="w-1 bg-teal-400 rounded-t-sm"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </PhoneFrame>

                <Arrow />

                {/* Screen 4: Summary */}
                <PhoneFrame title="4. 결과 리포트">
                    <div className="bg-slate-800 text-white p-6 pt-10 pb-12 rounded-b-[2.5rem] relative shrink-0">
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-white/10 p-2 rounded-lg"><i className="ri-close-line"></i></div>
                            <div className="bg-white/10 p-2 rounded-lg"><i className="ri-share-line"></i></div>
                        </div>
                        <h2 className="text-3xl font-bold mb-1">운동 완료!</h2>
                        <p className="text-slate-300 text-sm">목표 달성을 축하합니다.</p>

                        {/* Medal/Badge */}
                        <div className="absolute -bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-teal-400 to-emerald-600 rounded-full border-4 border-slate-100 flex items-center justify-center shadow-lg">
                            <i className="ri-trophy-fill text-2xl text-white"></i>
                        </div>
                    </div>

                    <div className="p-5 pt-10 flex-1 overflow-auto no-scrollbar">
                        <div className="flex justify-between mb-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-slate-800">45<span className="text-xs text-slate-400 font-normal">분</span></div>
                                <div className="text-[10px] text-slate-400 font-bold uppercase">Duration</div>
                            </div>
                            <div className="w-px bg-slate-100 h-10"></div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-slate-800">320<span className="text-xs text-slate-400 font-normal">kcal</span></div>
                                <div className="text-[10px] text-slate-400 font-bold uppercase">Burned</div>
                            </div>
                            <div className="w-px bg-slate-100 h-10"></div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-slate-800">12<span className="text-xs text-slate-400 font-normal">세트</span></div>
                                <div className="text-[10px] text-slate-400 font-bold uppercase">Sets</div>
                            </div>
                        </div>

                        <h3 className="text-sm font-bold text-slate-800 mb-3">상세 분석</h3>
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-3">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-slate-500 text-sm font-medium">좌우 대칭성</span>
                                <span className="text-lg font-bold text-teal-500">96%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full w-[96%] bg-teal-500 rounded-full"></div>
                            </div>
                            <div className="mt-2 text-xs text-slate-400 text-right">매우 안정적임</div>
                        </div>

                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-slate-500 text-sm font-medium">관절 가동 범위</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full w-[80%] bg-blue-500 rounded-full"></div>
                                </div>
                                <span className="text-xs font-bold text-slate-600">Good</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button className="w-full py-4 bg-teal-500 text-white rounded-2xl font-bold shadow-lg shadow-teal-500/20 text-sm">
                                메인으로 돌아가기
                            </button>
                        </div>
                    </div>
                </PhoneFrame>

            </div>
        </div>
    );
}
