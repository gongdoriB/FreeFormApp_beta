import { RouteObject } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';

const HomePage = lazy(() => import('../pages/home/page'));
const WorkoutSelectPage = lazy(() => import('../pages/workout-select/page'));
const WorkoutCameraPage = lazy(() => import('../pages/workout-camera/page'));
const WorkoutSummaryPage = lazy(() => import('../pages/workout-summary/page'));
const ProgressPage = lazy(() => import('../pages/progress/page'));
const KPIDetailPage = lazy(() => import('../pages/kpi-detail/page'));
const LoginPage = lazy(() => import('../pages/login/page'));
const SignupPage = lazy(() => import('../pages/signup/page'));
const SettingsPage = lazy(() => import('../pages/settings/page'));
const LeaderboardPage = lazy(() => import('../pages/leaderboard/page'));
const NotFound = lazy(() => import('../pages/NotFound'));
const FlowchartPage = lazy(() => import('../pages/flowchart/page'));
import TrainingSolutionPage from "../pages/training-solution/page";

// 로딩 컴포넌트
const LoadingFallback = () => (
  <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-blue-500 rounded-3xl flex items-center justify-center shadow-lg animate-pulse">
        <i className="ri-pulse-line text-3xl text-white"></i>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  </div>
);

import AppLayout from '../components/AppLayout';

// ProtectedRoute wrapper for the layout
const ProtectedLayout = () => (
  <ProtectedRoute>
    <AppLayout />
  </ProtectedRoute>
);

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Suspense fallback={<LoadingFallback />}><LoginPage /></Suspense>,
  },
  {
    path: '/login',
    element: <Suspense fallback={<LoadingFallback />}><LoginPage /></Suspense>,
  },
  {
    path: '/signup',
    element: <Suspense fallback={<LoadingFallback />}><SignupPage /></Suspense>,
  },
  {
    // protected routes group
    element: <Suspense fallback={<LoadingFallback />}><ProtectedLayout /></Suspense>,
    children: [
      {
        path: '/home',
        element: <HomePage />,
      },
      {
        path: '/workout-select',
        element: <WorkoutSelectPage />,
      },
      {
        path: '/workout-camera',
        element: <WorkoutCameraPage />,
      },
      {
        path: '/workout-summary',
        element: <WorkoutSummaryPage />,
      },
      {
        path: '/training-solution',
        element: <TrainingSolutionPage />,
      },
      {
        path: '/progress',
        element: <ProgressPage />,
      },
      {
        path: '/kpi-detail',
        element: <KPIDetailPage />,
      },
      {
        path: '/leaderboard',
        element: <LeaderboardPage />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
      },
    ]
  },
  {
    path: '/flowchart',
    element: <Suspense fallback={<LoadingFallback />}><FlowchartPage /></Suspense>,
  },
  {
    path: '*',
    element: <Suspense fallback={<LoadingFallback />}><NotFound /></Suspense>,
  },
];

export default routes;
