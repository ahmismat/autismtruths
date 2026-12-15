"use client";

import React, { useState } from "react";

// Plug in a comment backend or Formspree endpoint here when ready:
const COMMENT_ENDPOINT = "";

interface CommentItem {
  id: string;
  author: string;
  text: string;
  date: string;
}

export default function ArticleComments({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      setError("Please enter both your name and comment.");
      return;
    }
    setError("");

    if (COMMENT_ENDPOINT) {
      await fetch(COMMENT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name: name.trim(), comment: comment.trim() }),
      });
    }

    setComments((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        author: name.trim(),
        text: comment.trim(),
        date: "Just now",
      },
    ]);
    setName("");
    setComment("");
    setSubmittedNotice(true);
  }

  return (
    <section
      aria-label="Article comments"
      className="mt-6 pt-4 border-t border-[#A7DCED]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#223E53]">
          <img
            src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/assets/images/comment.png`}
            alt=""
            width={20}
            height={20}
            className="w-5 h-5"
          />
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-4 py-1.5 rounded bg-[#3A8FCE] hover:bg-[#2E7AB5] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          {open ? "Hide Comment Form" : "Write a Comment"}
        </button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-3 rounded-lg border border-[#BECEFF] bg-[#E3E9FF] p-4 space-y-3"
        >
          {error && (
            <p role="alert" className="text-xs font-semibold text-[#C62828] m-0">
              {error}
            </p>
          )}
          {submittedNotice && (
            <p role="status" className="text-xs font-semibold text-green-800 m-0">
              Comment added locally. Connect <code>COMMENT_ENDPOINT</code> in{" "}
              <code>components/ArticleComments.tsx</code> to persist comments.
            </p>
          )}

          <div>
            <label
              htmlFor={`comment-name-${slug}`}
              className="block text-xs font-bold text-[#23353D] mb-1"
            >
              Name:
            </label>
            <input
              id={`comment-name-${slug}`}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full max-w-sm rounded border border-[#9EB5E8] bg-white px-2.5 py-1.5 text-xs text-black focus:outline-none focus:ring-2 focus:ring-[#3A8FCE]"
            />
          </div>

          <div>
            <label
              htmlFor={`comment-text-${slug}`}
              className="block text-xs font-bold text-[#23353D] mb-1"
            >
              Comment:
            </label>
            <textarea
              id={`comment-text-${slug}`}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              className="w-full rounded border border-[#9EB5E8] bg-white px-2.5 py-1.5 text-xs text-black focus:outline-none focus:ring-2 focus:ring-[#3A8FCE]"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-[#3A8FCE] hover:bg-[#2E7AB5] text-white text-xs font-bold cursor-pointer"
          >
            Post Comments
          </button>
        </form>
      )}

      {comments.length > 0 && (
        <ul className="mt-3 space-y-2 list-none p-0">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-lg border border-[#BECEFF] bg-white p-3 text-xs text-[#23353D]"
            >
              <div className="flex items-center justify-between mb-1">
                <strong className="text-[#0A6C8F]">{c.author}</strong>
                <span className="text-[11px] text-gray-500">{c.date}</span>
              </div>
              <p className="m-0 leading-relaxed">{c.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
