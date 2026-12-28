"use client";
import { useId, useState } from "react";

/** Email sign-up for the store opening. Uses the newsletter list, and the copy says so. */
export function NotifyForm() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, must stay empty
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email, website }),
        headers: { "Content-Type": "application/json" },
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return <p role="status" className="font-display uppercase tracking-widest text-brand-yellow">You&apos;re on the list.</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
        <input
          id={`${id}-email`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="min-w-0 flex-1 border border-brand-white/25 bg-brand-black px-3 py-3 text-base text-brand-white focus:border-brand-yellow focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="shrink-0 bg-brand-yellow px-5 font-display text-sm uppercase tracking-widest text-brand-black transition-colors hover:bg-yellow-400 disabled:opacity-60"
        >
          {status === "loading" ? "Sending" : "Notify me"}
        </button>
      </div>
      <p className="text-xs text-brand-white/60">We&apos;ll email you when the store opens. This also signs you up for the Talkin Flag newsletter.</p>
      {status === "error" && <p role="alert" className="text-sm text-red-400">That didn&apos;t go through. Please try again.</p>}
    </form>
  );
}
