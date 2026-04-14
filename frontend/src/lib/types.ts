export type CourseSummary = {
  id: string;
  title: string;
  description: string;
  lessonIds: string[];
};

export type LessonSummary = {
  id: string;
  courseId: string;
  title: string;
  order: number;
  durationSec: number;
  manifestUrl: string;
};
