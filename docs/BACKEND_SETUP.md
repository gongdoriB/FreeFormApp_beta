# FormGuard 백엔드 설정 가이드

이 문서는 FormGuard 앱의 소셜 로그인 및 백엔드 데이터베이스를 설정하는 방법을 안내합니다.

## 목차

1. [Firebase 프로젝트 설정](#1-firebase-프로젝트-설정)
2. [Supabase 프로젝트 설정](#2-supabase-프로젝트-설정)
3. [환경 변수 설정](#3-환경-변수-설정)
4. [데이터베이스 스키마 생성](#4-데이터베이스-스키마-생성)
5. [테스트](#5-테스트)

---

## 1. Firebase 프로젝트 설정

### 1.1 Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름 입력 (예: `formguard-app`)
4. Google 애널리틱스 설정 (선택사항)
5. 프로젝트 생성 완료

### 1.2 웹 앱 추가

1. 프로젝트 개요 페이지에서 **웹** 아이콘 (`</>`) 클릭
2. 앱 닉네임 입력 (예: `FormGuard Web`)
3. Firebase Hosting 설정 체크박스는 선택 안 함
4. "앱 등록" 클릭
5. 표시되는 `firebaseConfig` 값을 복사해서 저장

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "formguard-app.firebaseapp.com",
  projectId: "formguard-app",
  storageBucket: "formguard-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123..."
};
```

### 1.3 Google 로그인 설정

1. Firebase Console → **Authentication** → **Sign-in method**
2. **Google** 클릭
3. **사용 설정** 토글 활성화
4. **프로젝트 지원 이메일** 선택
5. **저장** 클릭

### 1.4 Apple 로그인 설정 (선택사항)

> ⚠️ Apple Developer Program 가입 필요 (연간 $99)

1. [Apple Developer Console](https://developer.apple.com/) 접속
2. **Certificates, Identifiers & Profiles** → **Identifiers**
3. 앱 ID 생성 및 "Sign in with Apple" 활성화
4. **Services IDs** 생성
5. Firebase Console → **Authentication** → **Sign-in method** → **Apple**
6. Services ID, Team ID, Key ID, Private Key 입력
7. **저장**

### 1.5 승인된 도메인 추가

1. Firebase Console → **Authentication** → **Settings** → **승인된 도메인**
2. `localhost` 가 목록에 있는지 확인
3. 배포 시 실제 도메인 추가 필요

---

## 2. Supabase 프로젝트 설정

### 2.1 Supabase 프로젝트 생성

1. [Supabase Dashboard](https://supabase.com/dashboard) 접속
2. **New Project** 클릭
3. 프로젝트 정보 입력:
   - **Name**: `formguard`
   - **Database Password**: 강력한 비밀번호 설정 (저장해두세요!)
   - **Region**: Northeast Asia (Seoul) 선택 권장
4. **Create new project** 클릭
5. 프로젝트 생성까지 약 2분 대기

### 2.2 API 키 확인

1. 프로젝트 대시보드 → **Settings** → **API**
2. 다음 값들을 복사:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOi...`

---

## 3. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 입력:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=formguard-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=formguard-app
VITE_FIREBASE_STORAGE_BUCKET=formguard-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# Supabase Configuration
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

> ⚠️ **중요**: `.env` 파일은 절대 Git에 커밋하지 마세요! `.gitignore`에 포함되어 있는지 확인하세요.

---

## 4. 데이터베이스 스키마 생성

### 4.1 Supabase SQL Editor에서 실행

1. Supabase Dashboard → **SQL Editor**
2. **New query** 클릭
3. `database/schema.sql` 파일의 전체 내용을 복사하여 붙여넣기
4. **Run** 클릭
5. 모든 테이블이 성공적으로 생성되었는지 확인

### 4.2 생성되는 테이블

| 테이블명 | 설명 |
|---------|------|
| `user_profiles` | 사용자 프로필 정보 |
| `workout_records` | 개별 운동 기록 |
| `workout_sessions` | 운동 세션 (여러 세트 그룹) |
| `user_statistics` | 사용자 통계 (자동 업데이트) |
| `leaderboard_weekly` | 주간 리더보드 |

---

## 5. 테스트

### 5.1 개발 서버 실행

```bash
npm run dev
```

### 5.2 로그인 테스트

1. 브라우저에서 `http://localhost:3000` 접속
2. "Google로 계속하기" 버튼 클릭
3. Google 계정으로 로그인
4. 홈 화면으로 이동되고 사용자 이름이 표시되는지 확인

### 5.3 데이터베이스 확인

1. Supabase Dashboard → **Table Editor**
2. `user_profiles` 테이블 클릭
3. 방금 로그인한 사용자 정보가 저장되어 있는지 확인

---

## 문제 해결

### Google 로그인이 안 될 때

1. Firebase Console에서 Google 로그인이 활성화되어 있는지 확인
2. 브라우저 콘솔에서 에러 메시지 확인
3. 팝업 차단기가 활성화되어 있다면 비활성화

### Supabase 연결 오류

1. `.env` 파일의 Supabase URL과 Key가 올바른지 확인
2. Supabase 프로젝트가 활성 상태인지 확인
3. RLS 정책이 올바르게 설정되어 있는지 확인

### "Firebase 설정이 완료되지 않았습니다" 경고

1. `.env` 파일이 프로젝트 루트에 있는지 확인
2. 환경 변수 이름이 `VITE_` 접두사로 시작하는지 확인
3. 개발 서버를 재시작 (`Ctrl+C` 후 `npm run dev`)

---

## 보안 체크리스트

- [ ] `.env` 파일이 `.gitignore`에 포함되어 있는지 확인
- [ ] Supabase RLS (Row Level Security)가 활성화되어 있는지 확인
- [ ] Firebase 승인된 도메인에 프로덕션 도메인 추가
- [ ] 프로덕션 배포 전 환경 변수 설정 확인
