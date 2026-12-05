"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BookReader from "@/components/BookReader";
import MarkLessonReadButton from "./MarkLessonReadButton";

const STORAGE_KEY = "easelms-3d-book";

/**
 * Turn TipTap lesson HTML (the lesson.text_content column, served as
 * lesson.html) into plain paragraphs for the flip book. Headings and
 * list items become their own paragraphs; formatting is dropped because
 * the book pages are plain serif text.
 */
function htmlToParagraphs(html: string): string[] {
  if (typeof window === "undefined" || !html) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks: string[] = [];
  doc.body
    .querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, blockquote")
    .forEach((el) => {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (text) blocks.push(text);
    });
  if (blocks.length === 0) {
    const text = (doc.body.textContent || "").replace(/\s+/g, " ").trim();
    if (text) blocks.push(text);
  }
  return blocks;
}

/**
 * The lesson text view with the 3D Book toggle, adapted from Grantha's
 * ReaderChapter. When the toggle is off (default) the lesson renders
 * exactly as EaseLMS renders it today. When it is on, the same text
 * renders in the StPageFlip book. "Mark as read" uses EaseLMS's own
 * progress (POST /api/progress) through the onMarkRead callback the
 * learn page passes in. Prev/Continue follow the learn page's own
 * navigation; the quiz button switches to the Quiz tab.
 */
export default function LessonBookReader({
  courseTitle,
  lessonTitle,
  lessonLabel,
  html,
  lessonIndex,
  alreadyRead,
  hasPrev,
  hasNext,
  hasQuiz,
  onPrevLesson,
  onNextLesson,
  onGoToQuiz,
  onMarkRead,
}: {
  courseTitle: string;
  lessonTitle: string;
  lessonLabel: string;
  html: string;
  lessonIndex: number;
  alreadyRead: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  hasQuiz: boolean;
  onPrevLesson: () => void;
  onNextLesson: () => void;
  onGoToQuiz: () => void;
  onMarkRead: () => Promise<void>;
}) {
  const [book3d, setBook3d] = useState(false);
  // If the reader taps the toggle before this effect runs, their tap wins.
  const touchedRef = useRef(false);

  useEffect(() => {
    if (touchedRef.current) return;
    try {
      setBook3d(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // storage unavailable — stay in the normal view
    }
  }, []);

  function toggleBook3d() {
    touchedRef.current = true;
    setBook3d((v) => {
      const nextValue = !v;
      try {
        window.localStorage.setItem(STORAGE_KEY, nextValue ? "1" : "0");
      } catch {
        // ignore storage failures
      }
      return nextValue;
    });
  }

  const paragraphs = useMemo(() => htmlToParagraphs(html), [html]);

  const navButtons = (
    <div className="flex flex-wrap gap-2">
      {hasPrev && (
        <button
          type="button"
          onClick={onPrevLesson}
          className="inline-flex h-9 items-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          ← Previous lesson
        </button>
      )}
      {hasNext && (
        <button
          type="button"
          onClick={onNextLesson}
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Continue →
        </button>
      )}
      {hasQuiz && (
        <button
          type="button"
          onClick={onGoToQuiz}
          className="inline-flex h-9 items-center rounded-md bg-amber-700 px-4 text-sm font-medium text-white hover:bg-amber-800"
        >
          Finished? Take the quiz →
        </button>
      )}
    </div>
  );

  const endCard = (
    <>
      <h2 className="font-serif text-2xl font-bold">End of lesson</h2>
      <p className="text-sm text-muted-foreground">
        You finished {lessonTitle}.
      </p>
      <p>
        <MarkLessonReadButton
          alreadyRead={alreadyRead}
          onMarkRead={onMarkRead}
        />
      </p>
      <div>{navButtons}</div>
    </>
  );

  return (
    <div
      className="p-3 sm:p-4 md:p-6 select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="book3d-toolbar">
        <p className="m-0 text-sm text-muted-foreground">
          {courseTitle} · {lessonLabel}
        </p>
        <button
          type="button"
          className="book3d-toggle"
          role="switch"
          aria-checked={book3d}
          onClick={toggleBook3d}
        >
          <span>3D Book</span>
          <span className="book3d-switch" aria-hidden="true" />
        </button>
      </div>
      <h1 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl md:text-4xl">
        {lessonTitle}
      </h1>
      {book3d ? (
        <BookReader
          key={lessonIndex}
          paragraphs={paragraphs}
          endCard={endCard}
        />
      ) : (
        <>
          <div
            className="prose prose-sm max-w-none sm:prose-base dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <div className="mt-4">
            <MarkLessonReadButton
              alreadyRead={alreadyRead}
              onMarkRead={onMarkRead}
            />
          </div>
          <div className="mt-4">{navButtons}</div>
        </>
      )}
    </div>
  );
}
