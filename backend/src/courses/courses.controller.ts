import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { CoursesService } from './courses.service';

@Controller('api/courses')
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}

  @Get(':courseId')
  getCourse(@Param('courseId') courseId: string) {
    const c = this.courses.getCourse(courseId);
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      lessonIds: [...c.lessonIds],
    };
  }

  @Get(':courseId/lessons')
  getLessons(@Param('courseId') courseId: string) {
    const lessons = this.courses.getLessonsForCourse(courseId);
    const manifestName = this.courses.getManifestFileName();
    return lessons.map((l) => ({
      id: l.id,
      courseId: l.courseId,
      title: l.title,
      order: l.order,
      durationSec: l.durationSec,
      manifestUrl: `/media/hls/${l.hlsFolder}/${manifestName}`,
    }));
  }

  @Get(':courseId/lessons/:lessonId')
  getLesson(
    @Param('courseId') courseId: string,
    @Param('lessonId') lessonId: string,
  ) {
    if (!this.courses.isLessonInCourse(courseId, lessonId)) {
      throw new NotFoundException(
        `Lesson ${lessonId} not found in course ${courseId}`,
      );
    }
    const l = this.courses.getLesson(lessonId);
    const manifestName = this.courses.getManifestFileName();
    return {
      id: l.id,
      courseId: l.courseId,
      title: l.title,
      order: l.order,
      durationSec: l.durationSec,
      manifestUrl: `/media/hls/${l.hlsFolder}/${manifestName}`,
    };
  }
}
