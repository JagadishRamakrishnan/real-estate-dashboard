"use client";

import { useState, type FormEvent } from "react";
import { ErrorNotice, Field, fieldClass } from "./shared";

export default function LoginScreen({
  error,
  loading,
  onSubmit,
}: {
  error: string;
  loading: boolean;
  onSubmit: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await onSubmit(email, password);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[0.9fr_1.1fr]">
      <section className="mx-auto flex min-h-screen w-[min(440px,calc(100%-40px))] flex-col justify-center py-12">
        <a
          href="/"
          className="mb-14 inline-flex w-fit items-center gap-3 font-heading text-2xl text-[#1d2520]"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-[#1d2520] text-xl text-[#fff4ad]">
            R
          </span>
          Real Estate
        </a>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9b7653]">
          Private workspace
        </p>
        <h1 className="mt-3 font-heading text-5xl text-[#1d2520]">
          Welcome back.
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-7 text-[#81867d]">
          Sign in with your agent or administrator account to continue.
        </p>
        <form onSubmit={submit} className="mt-8 grid gap-5">
          <Field label="Email address">
            <input
              type="email"
              autoComplete="username"
              maxLength={320}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              autoComplete="current-password"
              maxLength={72}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={fieldClass}
            />
          </Field>
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <button
            type="submit"
            disabled={submitting || loading}
            className="flex min-h-12 items-center justify-between rounded-full bg-[#1d2520] px-5 text-sm font-medium text-white transition hover:bg-[#344137] disabled:cursor-wait disabled:opacity-60"
          >
            <span>
              {submitting || loading ? "Please wait..." : "Sign in to dashboard"}
            </span>
            <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="mt-5 text-[11px] leading-5 text-[#989b93]">
          Personal customer accounts do not have dashboard access.
        </p>
      </section>
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#1d2520] p-12 text-white lg:flex lg:items-end">
        <div className="absolute -right-10 -top-20 size-[420px] rounded-full border border-[#fff4ad]/15" />
        <div className="absolute right-16 top-16 size-[270px] rounded-full border border-[#fff4ad]/10" />
        <div className="absolute bottom-[18%] right-[17%] grid size-[250px] place-items-center opacity-30">
          <div className="relative h-40 w-52 rounded-t-[120px] border border-[#fff4ad]/70">
            <span className="absolute bottom-0 left-1/2 h-24 w-12 -translate-x-1/2 rounded-t-full border border-[#fff4ad]/70" />
            <span className="absolute bottom-0 left-5 h-12 w-8 rounded-t-full border border-[#fff4ad]/70" />
            <span className="absolute bottom-0 right-5 h-12 w-8 rounded-t-full border border-[#fff4ad]/70" />
          </div>
        </div>
        <div className="relative z-10 pb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#fff4ad]">
            A considered way to work
          </p>
          <p className="mt-4 font-heading text-7xl leading-[0.95]">
            Every place
            <br />
            has a story.
          </p>
        </div>
      </aside>
    </main>
  );
}
