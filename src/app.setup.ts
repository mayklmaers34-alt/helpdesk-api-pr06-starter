import { INestApplication } from '@nestjs/common';
import { createValidationPipe } from './common/validation.js';

export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(createValidationPipe());
  return app;
}