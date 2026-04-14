export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  order: number;
  /** Folder name under storage/hls (must match on-disk layout). */
  hlsFolder: string;
  durationSec: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  lessonIds: readonly string[];
}
