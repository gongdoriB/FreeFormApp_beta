import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';

// Firebase 설정
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Firebase 앱 초기화 (중복 초기화 방지)
let app: FirebaseApp;
let auth: Auth;

if (!getApps().length) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApps()[0];
}

auth = getAuth(app);

export { app, auth };

// 환경변수 검증
export function validateFirebaseConfig(): boolean {
    const requiredKeys = [
        'VITE_FIREBASE_API_KEY',
        'VITE_FIREBASE_AUTH_DOMAIN',
        'VITE_FIREBASE_PROJECT_ID',
    ];

    const missingKeys = requiredKeys.filter(
        (key) => !import.meta.env[key] || import.meta.env[key] === `your-${key.toLowerCase().replace('vite_firebase_', '')}`
    );

    if (missingKeys.length > 0) {
        console.warn('Firebase 설정이 완료되지 않았습니다. 다음 환경 변수를 설정해주세요:', missingKeys);
        return false;
    }

    return true;
}
