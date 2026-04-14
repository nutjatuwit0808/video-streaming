import { getApiBaseUrl } from "./env";
import type { CourseSummary, LessonSummary } from "./types";

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export function fetchCourse(courseId: string): Promise<CourseSummary> {
  return fetchJson<CourseSummary>(`/api/courses/${courseId}`);
}

export function fetchLessons(courseId: string): Promise<LessonSummary[]> {
  return fetchJson<LessonSummary[]>(`/api/courses/${courseId}/lessons`);
}

export function fetchLesson(
  courseId: string,
  lessonId: string,
): Promise<LessonSummary> {
  return fetchJson<LessonSummary>(
    `/api/courses/${courseId}/lessons/${lessonId}`,
  );
}
