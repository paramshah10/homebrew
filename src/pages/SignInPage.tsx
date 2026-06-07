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
    <main className="grid min-h-svh place-items-center bg-stone-100 p-4">
      <section className="w-full max-w-md rounded-md border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-stone-500">Barista</p>
        <h1 className="mt-2 text-3xl font-semibold text-stone-950">Sign in</h1>
        <p className="mt-2 text-sm text-stone-600">Track each brew, then learn what makes your best cups.</p>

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
