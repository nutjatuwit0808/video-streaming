import { Module } from '@nestjs/common';
import { CoursesModule } from '../courses/courses.module';
import { HlsController } from './hls.controller';

@Module({
  imports: [CoursesModule],
  controllers: [HlsController],
})
export class MediaModule {}
