import Link from "next/link";
import { fetchCourse } from "@/lib/api";

const DEFAULT_COURSE_ID = "intro-streaming";

export default async function Home() {
  let course;
  try {
    course = await fetchCourse(DEFAULT_COURSE_ID);
  } catch {
    return (
      <div className="min-h-screen bg-zinc-950 px-6 py-16 text-zinc-50">
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-8">
          <h1 className="text-xl font-semibold">Cannot reach the API</h1>
          <p className="text-sm text-zinc-400">
            Start the NestJS server on port 4000, then reload. You can override
            the URL with{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 text-xs">
              NEXT_PUBLIC_API_URL
            </code>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center lg:py-24">
        <div className="flex-1 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400/90">
            Local-first streaming lab
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Learn how HLS fits into an e-learning experience
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-zinc-400">
            Metadata comes from NestJS. Segments are plain files on disk. This
            mirrors the separation you would keep when moving video to object
            storage and a CDN—without requiring those services while you learn.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/course/${course.id}`}
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/10 transition hover:-translate-y-0.5 hover:bg-zinc-100"
            >
              Open sample course
            </Link>
            <a
              className="inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-white/30 hover:bg-white/5"
              href="https://developer.apple.com/streaming/"
              target="_blank"
              rel="noreferrer"
            >
              HLS overview (Apple)
            </a>
          </div>
        </div>
        <div className="flex-1">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 shadow-[0_40px_120px_-60px_rgba(16,185,129,0.65)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Featured course
            </p>
            <h2 className="mt-3 text-2xl font-semibold">{course.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {course.description}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl bg-black/30 p-4">
                <dt className="text-xs uppercase text-zinc-500">Lessons</dt>
                <dd className="mt-1 text-2xl font-semibold">
                  {course.lessonIds.length}
                </dd>
              </div>
              <div className="rounded-2xl bg-black/30 p-4">
                <dt className="text-xs uppercase text-zinc-500">Stack</dt>
                <dd className="mt-1 text-lg font-semibold">Next + Nest</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
