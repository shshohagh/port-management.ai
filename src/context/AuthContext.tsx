import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ROLE_PERMISSIONS } from '../config/navigation';
import { auth, db, googleProvider, testFirestoreConnection } from '../lib/firebase';
import { RolePermissionMatrix, UserProfile, UserRole } from '../types/erp';

const DEFAULT_AVATAR = '/src/assets/images/avatar_port_manager_1798538636995.jpg';

const WORKSPACE_PROFILE: UserProfile = {
  uid: 'workspace',
  displayName: 'Budi Santoso',
  email: 'operations@ipcport.co.id',
  phone: '+62 21 430 1080',
  role: 'Admin',
  branch: 'Banten',
  department: 'Equipment Inspection (JPP)',
  photoURL: DEFAULT_AVATAR,
};

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile;
  authReady: boolean;
  isAuthenticated: boolean;
  isOffline: boolean;
  showLoginPage: boolean;
  permissions: RolePermissionMatrix;
  firestoreConnected: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  openLoginPage: () => void;
  continueWorkspacePreview: () => void;
  switchPreviewRole: (role: UserRole) => void;
  updateProfileLocal: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(WORKSPACE_PROFILE);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    testFirestoreConnection().then(setFirestoreConnected);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profileRef = doc(db, 'users', user.uid);
          const snap = await getDoc(profileRef);
          const isBootstrappedAdmin =
            user.email?.toLowerCase() === 'shshohagh4@gmail.com' && user.emailVerified;

          if (snap.exists()) {
            const data = snap.data();
            setProfile({
              uid: user.uid,
              displayName: data.displayName || user.displayName || 'IPC User',
              email: user.email || '',
              role: (data.role as UserRole) || (isBootstrappedAdmin ? 'Admin' : 'Operator'),
              branch: data.branch || 'Banten',
              department: data.department || 'Equipment Inspection (JPP)',
              photoURL: data.photoURL || user.photoURL || DEFAULT_AVATAR,
            });
          } else {
            const assignedRole: UserRole = isBootstrappedAdmin ? 'Admin' : 'Operator';
            await setDoc(profileRef, {
              uid: user.uid,
              displayName: (user.displayName || 'IPC User').slice(0, 100),
              role: assignedRole,
              branch: 'Banten',
              department: 'Equipment Inspection (JPP)',
              photoURL: (user.photoURL || '').slice(0, 500),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
              uid: user.uid,
              email: (user.email || 'user@ipcport.co.id').slice(0, 150),
              updatedAt: serverTimestamp(),
            });
            setProfile({
              uid: user.uid,
              displayName: user.displayName || 'IPC User',
              email: user.email || '',
              role: assignedRole,
              branch: 'Banten',
              department: 'Equipment Inspection (JPP)',
              photoURL: user.photoURL || DEFAULT_AVATAR,
            });
          }
          setShowLoginPage(false);
        } catch (err) {
          console.error('Failed to hydrate user profile:', err);
          setProfile({
            uid: user.uid,
            displayName: user.displayName || 'IPC User',
            email: user.email || '',
            role: user.email?.toLowerCase() === 'shshohagh4@gmail.com' ? 'Admin' : 'Operator',
            branch: 'Banten',
            department: 'Equipment Inspection (JPP)',
            photoURL: user.photoURL || DEFAULT_AVATAR,
          });
        }
      } else {
        setProfile(WORKSPACE_PROFILE);
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    setShowLoginPage(false);
  };

  const logout = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    setProfile(WORKSPACE_PROFILE);
    setShowLoginPage(true);
  };

  const openLoginPage = () => setShowLoginPage(true);
  const continueWorkspacePreview = () => setShowLoginPage(false);

  const switchPreviewRole = (role: UserRole) => {
    setProfile((prev) => ({ ...prev, role }));
  };

  const updateProfileLocal = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const permissions = ROLE_PERMISSIONS[profile.role];

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        isAuthenticated: Boolean(firebaseUser),
        isOffline,
        showLoginPage,
        permissions,
        firestoreConnected,
        signInWithGoogle,
        logout,
        openLoginPage,
        continueWorkspacePreview,
        switchPreviewRole,
        updateProfileLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
