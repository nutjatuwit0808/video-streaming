import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { createReadStream, existsSync, statSync } from 'fs';
import { basename, join, resolve, sep } from 'path';
import { CoursesService } from '../courses/courses.service';

@Controller('media/hls')
export class HlsController {
  constructor(private readonly courses: CoursesService) {}

  private storageRoot(): string {
    return resolve(join(__dirname, '..', '..', 'storage', 'hls'));
  }

  private assertInsideRoot(root: string, absolute: string): void {
    const base = resolve(root) + sep;
    const resolved = resolve(absolute);
    if (resolved !== resolve(root) && !resolved.startsWith(base)) {
      throw new NotFoundException('Invalid path');
    }
  }

  @Get(':lessonFolder/:file')
  streamFile(
    @Param('lessonFolder') lessonFolder: string,
    @Param('file') file: string,
    @Res({ passthrough: true }) res: Response,
  ): StreamableFile {
    const safeFile = basename(file);
    if (safeFile !== file || file.includes('..')) {
      throw new NotFoundException('Invalid path');
    }

    const lesson = this.courses.getLessonByHlsFolder(lessonFolder);
    if (!lesson || lesson.hlsFolder !== lessonFolder) {
      throw new NotFoundException('Unknown lesson media folder');
    }

    const root = this.storageRoot();
    const absolute = resolve(join(root, lessonFolder, safeFile));
    this.assertInsideRoot(root, absolute);

    if (!existsSync(absolute) || !statSync(absolute).isFile()) {
      throw new NotFoundException('File not found');
    }

    if (safeFile.endsWith('.m3u8')) {
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      res.setHeader('Cache-Control', 'public, max-age=60');
    } else if (safeFile.endsWith('.ts')) {
      res.setHeader('Content-Type', 'video/mp2t');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (safeFile.endsWith('.mp4')) {
      res.setHeader('Content-Type', 'video/mp4');
    } else {
      res.setHeader('Content-Type', 'application/octet-stream');
    }

    const stream = createReadStream(absolute);
    return new StreamableFile(stream);
  }
}
