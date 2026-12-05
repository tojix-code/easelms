"use client";

import { useState } from "react";

/**
 * "Mark this lesson as read", adapted from Grantha's MarkReadButton.
 * The save itself is done by the learn page (EaseLMS's own progress:
 * POST /api/progress with course_id + lesson_id) and passed in as
 * onMarkRead, so this button holds no API of its own.
 */
export default function MarkLessonReadButton({
  alreadyRead,
  onMarkRead,
}: {
  alreadyRead: boolean;
  onMarkRead: () => Promise<void>;
}) {
  const [done, setDone] = useState(alreadyRead);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function markRead() {
    if (busy || done) return;
    setBusy(true);
    setMessage("");
    try {
      await onMarkRead();
      setDone(true);
      setMessage("Saved — this lesson is marked as read.");
    } catch {
      setMessage("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        className="inline-flex h-9 items-center rounded-md bg-amber-700 px-4 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-50"
        type="button"
        disabled={busy || done}
        onClick={markRead}
      >
        {busy ? "Saving…" : done ? "✓ Lesson read" : "Mark this lesson as read"}
      </button>
      {message && <p className="text-sm text-emerald-600">{message}</p>}
    </div>
  );
}
