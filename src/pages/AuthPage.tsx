import React, { useState } from "react";

import { Lock, Mail, Grid2x2PlusIcon } from 'lucide-react';

import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/Status";
import { Particles } from '../components/ui/Particles';

export function SignInPage() {
  const { error, setError, signInWithEmail, sendPasswordReset, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  async function handleSignIn() {
    setNotice(null);
    if (!validateEmail(email)) {
      setError('Invalid Email provided');
      return;
    }

    setBusy(true);
    try {
      await signInWithEmail(email, password);
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setNotice(null);
    if (!validateEmail(email)) {
      setError("Enter a valid email first.");
      return;
    }

    setBusy(true);
    try {
      await sendPasswordReset(email);
      setNotice("Password reset email sent. Check your inbox.");
    } catch {
      // AuthContext owns the user-facing error message.
    } finally {
      setBusy(false);
    }
  }

	return (
		<div className="relative isolate min-h-svh w-full md:h-screen md:overflow-hidden">
			<Particles
				color="#666666"
				quantity={500}
				ease={20}
				className="absolute inset-0 z-0"
			/>
			
			<div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4">
				<div className="mx-auto space-y-4 sm:w-sm">
					<div className="flex items-center gap-2">
						<Grid2x2PlusIcon className="size-6" />
						<p className="text-xl font-semibold">Home Brew</p>
					</div>
          {error ? <ErrorState message={error} /> : null}
					<div className="flex flex-col space-y-1">
						<h1 className="font-heading text-2xl font-bold tracking-wide">
							Sign in or join now
						</h1>
						<p className="text-muted-foreground text-base">
							Use your email and password. New emails create an account automatically.
						</p>
					</div>
          
          {/*  */}
          <div className="w-full flex flex-col gap-3 mb-2">
            {notice ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {notice}
              </div>
            ) : null}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                placeholder="Email"
                type="email"
                value={email}
                className="w-full pl-10 pr-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 bg-gray-50 text-black text-sm"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                placeholder="Password"
                type="password"
                value={password}
                className="w-full pl-10 pr-10 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200 bg-gray-50 text-black text-sm"
                onChange={(e) => setPassword(e.target.value)}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer text-xs select-none"></span>
            </div>
            <div className="w-full flex justify-end">
              <button
                type="button"
                className="text-xs font-medium hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                disabled={busy || !email}
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>
            </div>
          </div>
          <button
            onClick={handleSignIn}
            className="w-full bg-gradient-to-b from-gray-700 to-gray-900 text-white font-medium py-2 rounded-xl shadow hover:brightness-105 cursor-pointer transition mb-4 mt-2"
            disabled={busy || !email || !password}
          >
            Get Started
          </button>
          {/*  */}

					<div className="space-y-2">
						<Button type="button" size="lg" className="w-full" onClick={signInWithGoogle}>
							<GoogleIcon className="me-2 size-4" />
							Continue with Google
						</Button>
					</div>
					<p className="text-muted-foreground mt-8 text-sm">
						By clicking continue, you agree to our{' '}
						<a
							href="#"
							className="hover:text-primary underline underline-offset-4"
						>
							Terms of Service
						</a>{' '}
						and{' '}
						<a
							href="#"
							className="hover:text-primary underline underline-offset-4"
						>
							Privacy Policy
						</a>
						.
					</p>
				</div>
			</div>
		</div>
	);
}

const GoogleIcon = (props: React.ComponentProps<'svg'>) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="currentColor"
		{...props}
	>
		<g>
			<path d="M12.479,14.265v-3.279h11.049c0.108,0.571,0.164,1.247,0.164,1.979c0,2.46-0.672,5.502-2.84,7.669   C18.744,22.829,16.051,24,12.483,24C5.869,24,0.308,18.613,0.308,12S5.869,0,12.483,0c3.659,0,6.265,1.436,8.223,3.307L18.392,5.62   c-1.404-1.317-3.307-2.341-5.913-2.341C7.65,3.279,3.873,7.171,3.873,12s3.777,8.721,8.606,8.721c3.132,0,4.916-1.258,6.059-2.401   c0.927-0.927,1.537-2.251,1.777-4.059L12.479,14.265z" />
		</g>
	</svg>
);
