import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    notifications: {
      workout: true,
      progress: true,
      achievements: false,
    },
    unit: 'kg',
    language: 'ko',
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleToggle = (category: string, key: string) => {
    setSettings({
      ...settings,
      [category]: {
        ...(settings[category as keyof typeof settings] as Record<string, boolean>),
        [key]: !(settings[category as keyof typeof settings] as Record<string, boolean>)[key],
      },
    });
  };

  const handleUnitChange = (unit: string) => {
    setSettings({ ...settings, unit });
  };

  const handleLanguageChange = (language: string) => {
    setSettings({ ...settings, language });
  };

  const handleLogout = () => {
    // TODO: 실제 로그아웃 로직 구현
    console.log('Logout');
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    // TODO: 실제 계정 삭제 로직 구현
    console.log('Delete account');
    setShowDeleteConfirm(false);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <i className="ri-arrow-left-line text-xl text-gray-700"></i>
          </button>
          <h1 className="text-xl font-bold text-gray-900">환경설정</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6 space-y-6">
        {/* Profile Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-blue-500 rounded-2xl flex items-center justify-center">
              <i className="ri-user-line text-3xl text-white"></i>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-900">홍길동</h2>
              <p className="text-sm text-gray-500 mt-1">hong@example.com</p>
            </div>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors whitespace-nowrap cursor-pointer">
              프로필 수정
            </button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="ri-notification-line text-teal-600"></i>
            알림 설정
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">운동 알림</p>
                <p className="text-xs text-gray-500 mt-0.5">운동 시작 및 완료 알림</p>
              </div>
              <button
                onClick={() => handleToggle('notifications', 'workout')}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  settings.notifications.workout ? 'bg-teal-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                    settings.notifications.workout ? 'translate-x-6' : 'translate-x-1'
                  }`}
                ></div>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">진행 상황 알림</p>
                <p className="text-xs text-gray-500 mt-0.5">주간 리포트 및 목표 달성 알림</p>
              </div>
              <button
                onClick={() => handleToggle('notifications', 'progress')}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  settings.notifications.progress ? 'bg-teal-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                    settings.notifications.progress ? 'translate-x-6' : 'translate-x-1'
                  }`}
                ></div>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">업적 알림</p>
                <p className="text-xs text-gray-500 mt-0.5">새로운 업적 달성 알림</p>
              </div>
              <button
                onClick={() => handleToggle('notifications', 'achievements')}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  settings.notifications.achievements ? 'bg-teal-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                    settings.notifications.achievements ? 'translate-x-6' : 'translate-x-1'
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* Unit Settings */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="ri-scales-line text-teal-600"></i>
            단위 설정
          </h3>
          <div className="flex gap-3">
            <button
              onClick={() => handleUnitChange('kg')}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer whitespace-nowrap ${
                settings.unit === 'kg'
                  ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              킬로그램 (kg)
            </button>
            <button
              onClick={() => handleUnitChange('lb')}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer whitespace-nowrap ${
                settings.unit === 'lb'
                  ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              파운드 (lb)
            </button>
          </div>
        </div>

        {/* Language Settings */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="ri-global-line text-teal-600"></i>
            언어 설정
          </h3>
          <div className="space-y-2">
            <button
              onClick={() => handleLanguageChange('ko')}
              className={`w-full flex items-center justify-between p-4 rounded-xl transition-all cursor-pointer ${
                settings.language === 'ko'
                  ? 'bg-teal-50 border-2 border-teal-500'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <span className="font-semibold text-gray-900">한국어</span>
              {settings.language === 'ko' && <i className="ri-check-line text-xl text-teal-600"></i>}
            </button>
            <button
              onClick={() => handleLanguageChange('en')}
              className={`w-full flex items-center justify-between p-4 rounded-xl transition-all cursor-pointer ${
                settings.language === 'en'
                  ? 'bg-teal-50 border-2 border-teal-500'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <span className="font-semibold text-gray-900">English</span>
              {settings.language === 'en' && <i className="ri-check-line text-xl text-teal-600"></i>}
            </button>
            <button
              onClick={() => handleLanguageChange('ja')}
              className={`w-full flex items-center justify-between p-4 rounded-xl transition-all cursor-pointer ${
                settings.language === 'ja'
                  ? 'bg-teal-50 border-2 border-teal-500'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <span className="font-semibold text-gray-900">日本語</span>
              {settings.language === 'ja' && <i className="ri-check-line text-xl text-teal-600"></i>}
            </button>
          </div>
        </div>

        {/* Account Actions */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="ri-shield-user-line text-teal-600"></i>
            계정 관리
          </h3>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span className="font-semibold text-gray-900">로그아웃</span>
            <i className="ri-logout-box-line text-xl text-gray-600"></i>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center justify-between p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors cursor-pointer"
          >
            <span className="font-semibold text-red-600">계정 삭제</span>
            <i className="ri-delete-bin-line text-xl text-red-600"></i>
          </button>
        </div>

        {/* App Info */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i className="ri-information-line text-teal-600"></i>
            앱 정보
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">버전</span>
              <span className="font-semibold text-gray-900">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">빌드</span>
              <span className="font-semibold text-gray-900">2025.01.15</span>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <button className="text-teal-600 font-semibold hover:text-teal-700 transition-colors whitespace-nowrap cursor-pointer">
                이용약관
              </button>
              <span className="text-gray-400 mx-2">•</span>
              <button className="text-teal-600 font-semibold hover:text-teal-700 transition-colors whitespace-nowrap cursor-pointer">
                개인정보처리방침
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-6 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <i className="ri-error-warning-line text-3xl text-red-600"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">계정을 삭제하시겠습니까?</h3>
            <p className="text-sm text-gray-600 text-center mb-6">
              모든 운동 기록과 데이터가 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                취소
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
