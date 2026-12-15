"use client";

import React, { useState } from "react";

// Plug in your Formspree or Resend API endpoint here when deploying:
// Example Formspree: "https://formspree.io/f/your-form-id"
// Example Resend/API route: "/api/contact"
const FORM_ENDPOINT = "";

export default function ContactForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  function validate() {
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = "First name is required.";
    if (!lastName.trim()) next.lastName = "Last name is required.";
    if (!email.trim()) {
      next.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!message.trim()) next.message = "Questions and comments are required.";
    return next;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("submitting");

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ firstName, lastName, email, message }),
        });
        if (!res.ok) throw new Error("Submission failed");
      }
      setStatus("success");
      setFirstName("");
      setLastName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="rounded-xl border border-[#96CBE6] bg-gradient-to-b from-[#E4F6FD] to-[#D4EEFA] p-5 sm:p-7">
      <h2 className="font-serif text-[24px] font-bold text-[#0E2C3D] mb-1">
        Contact Form
      </h2>
      <p className="text-[14px] text-[#284758] mb-5">
        Questions for Dr. Kairam? Submit them below, or email directly at{" "}
        <a
          href="mailto:rkairam@gmail.com"
          className="text-[#0B5394] font-bold underline hover:text-[#A6006D]"
        >
          rkairam@gmail.com
        </a>
        .
      </p>

      {status === "success" && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-400 bg-green-50 p-3.5 text-sm text-green-900"
        >
          <strong>Thank you!</strong> Your message has been validated and prepared.
          {!FORM_ENDPOINT && (
            <span className="block mt-1 text-xs text-green-800">
              (Demo mode: configure <code>FORM_ENDPOINT</code> in{" "}
              <code>components/ContactForm.tsx</code> to connect Formspree or Resend.)
            </span>
          )}
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-400 bg-red-50 p-3.5 text-sm text-red-900"
        >
          There was a problem submitting your message. Please try again or email{" "}
          <a href="mailto:rkairam@gmail.com" className="underline font-bold">
            rkairam@gmail.com
          </a>
          .
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-first-name"
              className="block text-[13px] font-bold text-[#142733] mb-1"
            >
              First name <span className="text-[#C81919]">*</span>
            </label>
            <input
              id="contact-first-name"
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              aria-invalid={Boolean(errors.firstName)}
              className="w-full rounded-md border border-[#8AC0DB] bg-white px-3 py-2 text-[14px] text-[#142733] focus:outline-none focus:ring-2 focus:ring-[#0A6C8F]"
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-[#C62828] font-semibold">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-last-name"
              className="block text-[13px] font-bold text-[#142733] mb-1"
            >
              Last name <span className="text-[#C81919]">*</span>
            </label>
            <input
              id="contact-last-name"
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              aria-invalid={Boolean(errors.lastName)}
              className="w-full rounded-md border border-[#8AC0DB] bg-white px-3 py-2 text-[14px] text-[#142733] focus:outline-none focus:ring-2 focus:ring-[#0A6C8F]"
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-[#C62828] font-semibold">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-[13px] font-bold text-[#142733] mb-1"
          >
            Email address <span className="text-[#C81919]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-md border border-[#8AC0DB] bg-white px-3 py-2 text-[14px] text-[#142733] focus:outline-none focus:ring-2 focus:ring-[#0A6C8F]"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#C62828] font-semibold">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-[13px] font-bold text-[#142733] mb-1"
          >
            Questions and comments <span className="text-[#C81919]">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(errors.message)}
            className="w-full rounded-md border border-[#8AC0DB] bg-white px-3 py-2 text-[14px] text-[#142733] focus:outline-none focus:ring-2 focus:ring-[#0A6C8F]"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-[#C62828] font-semibold">{errors.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="px-7 py-2.5 rounded-md bg-[#0A6C8F] hover:bg-[#07506B] text-white font-bold text-[15px] shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === "submitting" ? "Submitting..." : "Submit Question"}
        </button>
      </form>
    </div>
  );
}
