"use client";

import PdfBookReader from "@/components/PdfBookReader";
import MarkLessonReadButton from "./MarkLessonReadButton";

/**
 * The reader for a real PDF lesson (a resource PDF attached to the
 * lesson). Adapted from Grantha's PdfReaderChapter. There is no flat
 * text view here — the PDF itself is the book, so it always opens in
 * the 3D flip reader. PDF lessons have no quiz, so the end card only
 * offers the previous/next lesson.
 *
 * Not wired to any page yet: use it where a lesson resource is a PDF
 * (lesson.resources[].url), passing that URL as pdfUrl.
 */
export default function LessonPdfReader({
  courseTitle,
  lessonTitle,
  lessonLabel,
  pdfUrl,
  lessonIndex,
  alreadyRead,
  hasPrev,
  hasNext,
  onPrevLesson,
  onNextLesson,
  onMarkRead,
  resumeKey,
}: {
  courseTitle: string;
  lessonTitle: string;
  lessonLabel: string;
  pdfUrl: string;
  lessonIndex: number;
  alreadyRead: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevLesson: () => void;
  onNextLesson: () => void;
  onMarkRead: () => Promise<void>;
  /** localStorage key for the last page read (resume). */
  resumeKey: string;
}) {
  const navButtons = (
    <div className="flex flex-wrap justify-center gap-2">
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
          Next lesson →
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
    <div className="p-3 sm:p-4 md:p-6">
      <div className="book3d-toolbar">
        <p className="m-0 text-sm text-muted-foreground">
          {courseTitle} · {lessonLabel}
        </p>
        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
          PDF
        </span>
      </div>
      <h1 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl md:text-4xl">
        {lessonTitle}
      </h1>
      <PdfBookReader
        key={lessonIndex}
        pdfUrl={pdfUrl}
        endCard={endCard}
        resumeKey={resumeKey}
      />
    </div>
  );
}
