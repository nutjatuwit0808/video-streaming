import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 text-center text-zinc-50">
      <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold">This page is unavailable</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        The course or lesson may not exist, or the API returned an error.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-zinc-950"
      >
        Back home
      </Link>
    </div>
  );
}
