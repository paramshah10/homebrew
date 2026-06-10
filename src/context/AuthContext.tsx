import { createContext, Dispatch, SetStateAction, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FirebaseError } from "firebase/app";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { upsertUserProfile } from "../lib/firestore";
import { nowIso } from "../lib/dates";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  setError: Dispatch<SetStateAction<string | null>>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (email: string, currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getFirebaseCode(error: unknown) {
  return error instanceof FirebaseError ? error.code : "";
}

function authErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof FirebaseError)) return error instanceof Error ? error.message : fallback;

  switch (error.code) {
    case "auth/email-already-in-use":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "That email already has an account. Check the password or use forgot password.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Use a password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later or reset your password.";
    default:
      return error.message || fallback;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        await upsertUserProfile({
          id: currentUser.uid,
          displayName: currentUser.displayName ?? currentUser.email ?? "Coffee brewer",
          email: currentUser.email ?? "",
          createdAt: nowIso(),
        });
      }
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      setError,
      async signInWithGoogle() {
        setError(null);
        try {
          await signInWithPopup(auth, new GoogleAuthProvider());
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Google sign-in failed.");
        }
      },
      async signInWithEmail(email: string, password: string) {
        setError(null);
        try {
          await signInWithEmailAndPassword(auth, email, password);
        } catch (caught) {
          const code = getFirebaseCode(caught);

          if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
            try {
              await createUserWithEmailAndPassword(auth, email, password);
              return;
            } catch (createError) {
              setError(authErrorMessage(createError, "Account creation failed."));
              return;
            }
          }

          setError(authErrorMessage(caught, "Email sign-in failed."));
        }
      },
      async registerWithEmail(email: string, password: string) {
        setError(null);
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (caught) {
          setError(authErrorMessage(caught, "Account creation failed."));
        }
      },
      async sendPasswordReset(email: string) {
        setError(null);
        try {
          await sendPasswordResetEmail(auth, email);
        } catch (caught) {
          setError(authErrorMessage(caught, "Password reset failed."));
          throw caught;
        }
      },
      async logout() {
        await signOut(auth);
      },
      async changePassword(email: string, currentPassword: string, newPassword: string) {
        if (!auth.currentUser) return;
        const credential = EmailAuthProvider.credential(email, currentPassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
        await updatePassword(auth.currentUser, newPassword);
      },
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
