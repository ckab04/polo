import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as express from 'express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Dev: allow Angular dev server to call the API
  app.enableCors({ origin: 'http://localhost:4200' });

  // All API routes are under /api prefix (matches what Angular calls in production)
  app.setGlobalPrefix('api');

  // OpenAPI / Swagger UI at /docs (publicly accessible)
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Pôle Logistique API')
    .setDescription('API for the Pôle Logistique inventory management app')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  // Production: serve Angular build under /polo
  const angularDist = join(
    __dirname, '..', '..', 'polo-logistique', 'dist', 'polo-logistique', 'browser',
  );
  app.use('/polo', express.static(angularDist, { index: false }));
  app.use('/polo', (_req: any, res: any) => res.sendFile(join(angularDist, 'index.html')));

  await app.listen(3000);
  console.log('API running on http://localhost:3000/polo');
}
bootstrap();
