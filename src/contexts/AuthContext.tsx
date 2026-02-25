import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    onAuthStateChanged,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    GoogleAuthProvider,
    OAuthProvider,
    User,
    updateProfile
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { supabase, upsertUserProfile, getUserProfile, UserProfile } from '../lib/supabase';

// Providers
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

const kakaoProvider = new OAuthProvider('oidc.kakao');

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    signInWithKakao: () => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
    signInMock: (provider?: 'google' | 'kakao') => Promise<void>;
    logout: () => Promise<void>;
    updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
    refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Firebase 사용자 정보를 Supabase에 저장
async function syncUserToSupabase(
    user: User,
    provider: 'google' | 'kakao' | 'email'
): Promise<UserProfile | null> {
    try {
        const profile = await upsertUserProfile({
            firebase_uid: user.uid,
            email: user.email || '',
            display_name: user.displayName,
            photo_url: user.photoURL,
            provider,
        });
        return profile;
    } catch (error) {
        console.error('Supabase 동기화 오류:', error);
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    // 사용자 프로필 새로고침
    const refreshUserProfile = async () => {
        if (user) {
            const profile = await getUserProfile(user.uid);
            setUserProfile(profile);
        }
    };

    // 사용자 프로필 업데이트
    const updateUserProfileFn = async (updates: Partial<UserProfile>) => {
        if (!user) return;

        const { data, error } = await supabase
            .from('user_profiles')
            .update({
                ...updates,
                updated_at: new Date().toISOString(),
            })
            .eq('firebase_uid', user.uid)
            .select()
            .single();

        if (error) {
            console.error('프로필 업데이트 오류:', error);
            throw error;
        }

        setUserProfile(data);
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (firebaseUser) {
                // Supabase에서 프로필 조회 (Supabase 미설정 시에도 로그인은 정상 작동)
                try {
                    const profile = await getUserProfile(firebaseUser.uid);
                    setUserProfile(profile);
                } catch (error) {
                    console.warn('Supabase 프로필 조회 실패 (Supabase 설정을 확인해주세요):', error);
                    setUserProfile(null);
                }
            } else {
                setUserProfile(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            // Supabase에 사용자 정보 저장
            const profile = await syncUserToSupabase(result.user, 'google');
            setUserProfile(profile);
        } catch (error: any) {
            console.error('Google 로그인 오류:', error);
            throw error;
        }
    };

    const signInWithKakao = async () => {
        try {
            const result = await signInWithPopup(auth, kakaoProvider);
            // Supabase에 사용자 정보 저장
            const profile = await syncUserToSupabase(result.user, 'kakao');
            setUserProfile(profile);
        } catch (error: any) {
            console.error('카카오 로그인 오류:', error);
            throw error;
        }
    };

    const signInWithEmail = async (email: string, password: string) => {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            // 기존 프로필 조회 (이미 저장되어 있음)
            const profile = await getUserProfile(result.user.uid);
            setUserProfile(profile);
        } catch (error) {
            console.error('이메일 로그인 오류:', error);
            throw error;
        }
    };

    const signUpWithEmail = async (email: string, password: string, name: string) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);

            // Firebase 프로필 업데이트
            await updateProfile(userCredential.user, {
                displayName: name
            });

            // Supabase에 사용자 정보 저장
            const profile = await syncUserToSupabase(
                { ...userCredential.user, displayName: name } as User,
                'email'
            );
            setUserProfile(profile);
        } catch (error) {
            console.error('회원가입 오류:', error);
            throw error;
        }
    };
 
    const signInMock = async (provider: 'google' | 'kakao' = 'google') => {
        setLoading(true);
        const mockUser = {
            uid: `mock-${provider}-user`,
            email: `${provider}-user@example.com`,
            displayName: provider === 'google' ? '김프리 (Mock)' : '이카카오 (Mock)',
            photoURL: provider === 'google' 
                ? 'https://ui-avatars.com/api/?name=Mock+User&background=0D9488&color=fff'
                : 'https://ui-avatars.com/api/?name=Kakao+Mock&background=FEE500&color=191919'
        };
        const mockProfile = {
            firebase_uid: mockUser.uid,
            email: mockUser.email,
            display_name: mockUser.displayName,
            photo_url: mockUser.photoURL,
            provider: provider
        };
        setUser(mockUser as any);
        setUserProfile(mockProfile as any);
        localStorage.setItem('mock_user', JSON.stringify({ user: mockUser, profile: mockProfile }));
        setLoading(false);
    };

    const logout = async () => {
        try {
            localStorage.removeItem('mock_user');
            await signOut(auth);
            setUserProfile(null);
        } catch (error) {
            console.error('로그아웃 오류:', error);
            throw error;
        }
    };

    const value = {
        user,
        userProfile,
        loading,
        signInWithGoogle,
        signInWithKakao,
        signInWithEmail,
        signUpWithEmail,
        signInMock,
        logout,
        updateUserProfile: updateUserProfileFn,
        refreshUserProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
