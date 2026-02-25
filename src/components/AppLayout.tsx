import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('로그아웃 오류:', error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* Shared Header - InBody Style */}
      <header className="bg-white px-6 py-6 border-b border-slate-100 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center bg-teal-500 rounded-xl shadow-sm shadow-teal-500/20">
              <i className="ri-pulse-line text-xl text-white"></i>
            </div>
            <div>
              <span className="text-lg font-bold text-slate-800 tracking-tight">FreeForm</span>
              {user && (
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  {user.displayName || user.email?.split('@')[0]}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full hover:bg-rose-50 hover:text-rose-500 transition-all cursor-pointer group"
              title="로그아웃"
            >
              <i className="ri-logout-box-r-line text-xl text-slate-400 group-hover:text-rose-500"></i>
            </button>
            <Link 
              to="/settings" 
              className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
            >
              <i className="ri-settings-3-line text-xl text-slate-400"></i>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-lg mx-auto">
        <Outlet />
      </main>

      {/* Unified Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-100 px-6 py-4 z-20">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          <Link to="/home" className="flex flex-col items-center gap-1 group">
            <div className={`w-12 h-10 flex items-center justify-center rounded-2xl transition-all ${isActive('/home') ? 'bg-teal-50 text-teal-600' : 'text-slate-300 group-hover:text-slate-400'}`}>
              <i className={`${isActive('/home') ? 'ri-home-5-fill' : 'ri-home-5-line'} text-2xl`}></i>
            </div>
            <span className={`text-[10px] font-bold transition-all ${isActive('/home') ? 'text-teal-600' : 'text-slate-400'}`}>홈</span>
          </Link>
          
          <Link to="/workout-select" className="flex flex-col items-center gap-1 group">
            <div className={`w-12 h-10 flex items-center justify-center rounded-2xl transition-all ${isActive('/workout-select') ? 'bg-teal-50 text-teal-600' : 'text-slate-300 group-hover:text-slate-400'}`}>
              <i className={`${isActive('/workout-select') ? 'ri-play-circle-fill' : 'ri-play-circle-line'} text-2xl`}></i>
            </div>
            <span className={`text-[10px] font-bold transition-all ${isActive('/workout-select') ? 'text-teal-600' : 'text-slate-400'}`}>운동</span>
          </Link>

          <Link to="/leaderboard" className="flex flex-col items-center gap-1 group">
            <div className={`w-12 h-10 flex items-center justify-center rounded-2xl transition-all ${isActive('/leaderboard') ? 'bg-teal-50 text-teal-600' : 'text-slate-300 group-hover:text-slate-400'}`}>
              <i className={`${isActive('/leaderboard') ? 'ri-trophy-fill' : 'ri-trophy-line'} text-2xl`}></i>
            </div>
            <span className={`text-[10px] font-bold transition-all ${isActive('/leaderboard') ? 'text-teal-600' : 'text-slate-400'}`}>리더보드</span>
          </Link>

          <Link to="/progress" className="flex flex-col items-center gap-1 group">
            <div className={`w-12 h-10 flex items-center justify-center rounded-2xl transition-all ${isActive('/progress') ? 'bg-teal-50 text-teal-600' : 'text-slate-300 group-hover:text-slate-400'}`}>
              <i className={`${isActive('/progress') ? 'ri-line-chart-fill' : 'ri-line-chart-line'} text-2xl`}></i>
            </div>
            <span className={`text-[10px] font-bold transition-all ${isActive('/progress') ? 'text-teal-600' : 'text-slate-400'}`}>리포트</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
