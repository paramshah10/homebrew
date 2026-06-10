import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Field, TextInput } from "../components/ui/Field";
import { ErrorState } from "../components/ui/Status";

export function SignInPage() {
  const { error, signInWithEmail, registerWithEmail, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(mode: "sign-in" | "register") {
    setBusy(true);
    try {
      if (mode === "register") await registerWithEmail(email, password);
      else await signInWithEmail(email, password);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app-surface grid min-h-svh place-items-center p-4">
      <section className="panel w-full max-w-md rounded-lg p-7">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-lg bg-neutral-950 text-lg font-black text-white">
            B
          </span>
          <div>
            <p className="text-2xl font-black leading-none text-neutral-950">Home Brew</p>
            <p className="mono-label mt-1 text-[0.65rem] text-neutral-500">Brew Analytics</p>
          </div>
        </div>
        <h1 className="mt-8 font-serif text-5xl font-black text-neutral-950">Sign in</h1>
        <p className="mt-2 text-sm text-neutral-600">Track each brew, then learn what makes your best cups.</p>

        <div className="mt-6 flex flex-col gap-4">
          {error ? <ErrorState message={error} /> : null}
          <Field label="Email" required>
            <TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </Field>
          <Field label="Password" required>
            <TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button type="button" disabled={busy || !email || !password} onClick={() => submit("sign-in")}>
              Sign in
            </Button>
            <Button type="button" variant="secondary" disabled={busy || !email || !password} onClick={() => submit("register")}>
              Create account
            </Button>
          </div>
          <Button type="button" variant="ghost" disabled={busy} onClick={signInWithGoogle}>
            Continue with Google
          </Button>
        </div>
      </section>
    </main>
  );
}
