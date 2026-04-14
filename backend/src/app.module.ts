import { Module } from '@nestjs/common';
import { CoursesModule } from './courses/courses.module';
import { MediaModule } from './media/media.module';

@Module({
  imports: [CoursesModule, MediaModule],
})
export class AppModule {}
