# 🏋️ FreeForm (프리폼)

> **"당신의 운동을 더 안전하고 스마트하게"**  
> 실시간 IMU 센서 데이터 분석을 통한 개인 맞춤형 웨이트 트레이닝 피드백 솔루션

![FreeForm Header](https://raw.githubusercontent.com/gongdoriB/FreeFormApp_beta/main/out/assets/logo-placeholder.png) 

## 📝 프로젝트 소개

**FreeForm**은 사용자가 웨이트 트레이닝(특히 스쿼트)을 수행할 때 IMU 센서 데이터를 실시간으로 수집하여 자세를 분석하고 피드백을 제공하는 애플리케이션입니다. 부상 위험을 줄이고 운동 효율을 극대화하기 위해 좌우 밸런스, 가동 범위(ROM), 템포 일관성 등을 정밀하게 측정합니다.

## ✨ 주요 기능

### 1. 홈 대시보드
- **안전 점수**: 최근 운동 데이터를 기반으로 계산된 종합 안전 점수 확인
- **활동 요약**: 완료 세트, 개선도, 최근 활동 히스토리 시각화
- **운동 시작**: 터치 한 번으로 원하는 운동 종목 선택 화면으로 이동

### 2. 스마트 운동 선택
- 스쿼트, 데드리프트, 벤치프레스 등 다양한 종목 지원 (현재 스쿼트 집중 지원)
- 각 종목별 맞춤형 분석 알고리즘 적용

### 3. 실시간 코칭 (IMU 분석)
- **센서 연동**: 무릎/관절에 부착된 IMU 센서와 실시간 블루투스 연동
- **자세 시각화**: 실시간 각도 데이터(Left/Right Angle) 그래프 및 스켈레톤 애니메이션
- **실시간 경고**: 잘못된 자세 감지 시 즉각적인 시각적/진동 알림 제공
- **자동 횟수 측정**: 정확한 가동 범위를 충족할 때만 횟수 카운트

### 4. 결과 분석 리포트
- **AI 종합 평가**: 운동 세션을 분석하여 강점과 개선점 제안
- **정밀 데이터**: 좌우 밸런스, 가동 범위, 템포 일관성 등의 수치화된 데이터 제공
- **시계열 그래프**: 세션 내 각 반복(Rep)별 안정성 및 대칭성 변화 확인

## 🛠 기술 스택

### Frontend
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS
- **State/Auth**: Firebase Authentication
- **Database**: Supabase JS Client
- **Charts**: Recharts (시계열 및 통계 데이터 시각화)
- **Icons**: Remix Icon, Lucide React
- **i18n**: react-i18next (다국어 지원 준비)

### Backend
- **Auth**: Firebase Auth (Google, Email 로그인)
- **DB**: Supabase (PostgreSQL)
- **Real-time**: IMU 센서 데이터 연동

## 🚀 시작하기

### 환경 설정

1. 저장소를 클론합니다.
   ```bash
   git clone https://github.com/gongdoriB/FreeFormApp_beta.git
   cd FreeFormApp_beta
   ```

2. 의존성을 설치합니다.
   ```bash
   npm install
   ```

3. 루트 디렉토리에 `.env` 파일을 생성하고 필요한 환경 변수를 입력합니다.
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project
   VITE_SUPABASE_URL=https://your_project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
   *자세한 설정 방법은 [BACKEND_SETUP.md](./docs/BACKEND_SETUP.md)을 참고하세요.*

4. 개발 서버를 구동합니다.
   ```bash
   npm run dev
   ```

## 📂 프로젝트 구조

```text
src/
├── components/     # 공통 UI 컴포넌트
├── contexts/       # Auth 등 전역 상태 관리
├── lib/            # Firebase, Supabase 초기화 설정
├── mocks/          # 개발용 더미 데이터
├── pages/          # 각 화면별 페이지 컴포넌트
│   ├── home        # 대시보드
│   ├── workout-camera # 실시간 분석 화면
│   ├── workout-summary # 결과 리포트
│   └── ...
├── services/       # API 호출 및 비즈니스 로직
└── types/          # TypeScript 타입 정의
```

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

---
© 2026 FreeForm Team. All rights reserved.
