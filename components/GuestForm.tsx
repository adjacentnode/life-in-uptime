"use client";

import { useState } from "react";

const PP_CONTACT = "https://packetpushers.net/hello/";

function Field({ name, label, hint, required = false, children, ...input }: { name: string; label: string; hint?: string; children?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-medium">
        {label}{!required && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {hint && <p id={`${name}-hint`} className="-mt-1 mb-2 text-base text-slate">{hint}</p>}
      {children ?? <input id={name} name={name} required={required} className="field" {...input} />}
    </div>
  );
}

export default function GuestForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    setProblem("");
    try {
      const response = await fetch("/api/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (response.ok) return setStatus("sent");
      const body = await response.json().catch(() => ({}));
      setProblem(response.status === 400 && body.error ? body.error : "It didn't send. What you wrote is still here, so try again in a minute.");
    } catch {
      setProblem("It didn't send. Check your connection and try again. What you wrote is still here.");
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div role="status" className="border-l-4 border-blue pl-6">
        <h2 className="title-lg">Thanks, we got it</h2>
        <p className="mt-3 text-xl">Kevin and Alexis read every application. We&apos;ll email you if it&apos;s a fit for the show.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} data-track-event="guest_form_submit" className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="firstName" label="First name" required autoComplete="given-name" />
        <Field name="lastName" label="Last name" required autoComplete="family-name" />
      </div>
      <Field name="email" label="Email" type="email" required autoComplete="email" />
      <Field name="title" label="What do you do, and where?" required autoComplete="organization-title" />
      <Field name="linkedin" label="LinkedIn or website" autoComplete="url" />
      <Field name="topic" label="What's your story?" hint="A few sentences is plenty. Tell us about a turn your career took." required>
        <textarea id="topic" name="topic" required minLength={40} rows={6} className="field" aria-describedby="topic-hint" />
      </Field>
      <Field name="referral" label="How did you find the show?" />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {problem && <p role="alert" className="font-medium text-[#a3271b]">{problem}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" disabled={status === "sending"} className="btn btn-main">{status === "sending" ? "Sending…" : "Send application"}</button>
        <p className="text-slate">
          Form not working? Use the <a href={PP_CONTACT} target="_blank" rel="noopener noreferrer" className="link" data-track-event="guest_packetpushers_fallback">Packet Pushers contact page</a>.
        </p>
      </div>
    </form>
  );
}
