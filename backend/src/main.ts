import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);
const swaggerConfig = new DocumentBuilder()
  .setTitle('Khmer Table API')
  .setDescription('Recipe discovery, accounts, reviews, saved recipes, and admin recipe tools.')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
SwaggerModule.setup('api/docs', app, swaggerDocument);
app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });
app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' });
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
await app.listen(Number(process.env.PORT ?? 3000));
