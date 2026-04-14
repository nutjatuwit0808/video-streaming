import { Injectable, NotFoundException } from '@nestjs/common';
import type { Course, Lesson } from './types';

const SEED_COURSES: readonly Course[] = [
  {
    id: 'intro-streaming',
    title: 'Introduction to Video Streaming',
    description:
      'Local-first sample course: metadata from the API, segments from disk (HLS).',
    lessonIds: ['lesson-1', 'lesson-2', 'lesson-3'],
  },
] as const;

const SEED_LESSONS: readonly Lesson[] = [
  {
    id: 'lesson-1',
    courseId: 'intro-streaming',
    title: 'Why HLS and segments',
    order: 1,
    hlsFolder: 'lesson-1',
    durationSec: 6,
  },
  {
    id: 'lesson-2',
    courseId: 'intro-streaming',
    title: 'Manifests and playlists',
    order: 2,
    hlsFolder: 'lesson-2',
    durationSec: 6,
  },
  {
    id: 'lesson-3',
    courseId: 'intro-streaming',
    title: 'From local disk to a player',
    order: 3,
    hlsFolder: 'lesson-3',
    durationSec: 6,
  },
] as const;

/**
 * Course and lesson lookups are O(1) via Maps built once at construction.
 * Listing lessons for a course is O(k) where k = number of lessons in that course.
 */
@Injectable()
export class CoursesService {
  private readonly courseById = new Map<string, Course>();
  private readonly lessonById = new Map<string, Lesson>();
  private readonly lessonByHlsFolder = new Map<string, Lesson>();
  private readonly lessonsByCourseId = new Map<string, readonly Lesson[]>();

  constructor() {
    for (const c of SEED_COURSES) {
      this.courseById.set(c.id, c);
    }
    for (const l of SEED_LESSONS) {
      this.lessonById.set(l.id, l);
      this.lessonByHlsFolder.set(l.hlsFolder, l);
    }
    for (const c of SEED_COURSES) {
      const lessons = SEED_LESSONS.filter((l) => l.courseId === c.id).sort(
        (a, b) => a.order - b.order,
      );
      this.lessonsByCourseId.set(c.id, lessons);
    }
  }

  getCourse(courseId: string): Course {
    const course = this.courseById.get(courseId);
    if (!course) {
      throw new NotFoundException(`Course not found: ${courseId}`);
    }
    return course;
  }

  getLessonsForCourse(courseId: string): readonly Lesson[] {
    this.getCourse(courseId);
    return this.lessonsByCourseId.get(courseId) ?? [];
  }

  getLesson(lessonId: string): Lesson {
    const lesson = this.lessonById.get(lessonId);
    if (!lesson) {
      throw new NotFoundException(`Lesson not found: ${lessonId}`);
    }
    return lesson;
  }

  getLessonByHlsFolder(hlsFolder: string): Lesson | undefined {
    return this.lessonByHlsFolder.get(hlsFolder);
  }

  isLessonInCourse(courseId: string, lessonId: string): boolean {
    const lesson = this.lessonById.get(lessonId);
    return lesson !== undefined && lesson.courseId === courseId;
  }

  getManifestFileName(): string {
    return 'index.m3u8';
  }
}
