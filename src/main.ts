import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  const apiPrefix = process.env.API_PREFIX || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // CORS
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173', 'http://localhost:5174', 'https://cms-new.teracom.vn', 'https://new.teracom.vn', 'https://new-dev.teracom.vn', 'https://teracom-japan.jp'];

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Global interceptors
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Teracom API')
    .setDescription('Teracom NestJS REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-Site-ID', in: 'header' }, 'X-Site-ID')
    .build();
  const document = SwaggerModule.createDocument(app, config);

  // Inject X-Site-ID vào mọi operation đã có security (bearer),
  // vì operation-level security override global — addSecurityRequirements không có tác dụng.
  for (const path of Object.values(document.paths)) {
    for (const operation of Object.values(path) as any[]) {
      if (!operation?.tags) continue;
      if (operation.security?.length) {
        // Endpoint có bearer — merge X-Site-ID vào
        operation.security = operation.security.map((s: any) => ({ ...s, 'X-Site-ID': [] }));
      } else {
        // Public endpoint — chỉ thêm X-Site-ID
        operation.security = [{ 'X-Site-ID': [] }];
      }
    }
  }

  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
}

bootstrap();
