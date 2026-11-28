import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EnvironmentVariables, NodeEnv } from './core/config/env.validation';
import { GlobalExceptionFilter } from './core/exception/exception-filter';
import { AppLoggingInterceptor } from './core/interceptor/app-logger-interceptor';
import { setupSwagger } from './core/swagger/setup-swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
  const nodeEnv = config.get('NODE_ENV', { infer: true });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter(nodeEnv === NodeEnv.Development));
  app.useGlobalInterceptors(new AppLoggingInterceptor());

  // Docs are hidden in production.
  if (nodeEnv !== NodeEnv.Production) setupSwagger(app);

  await app.listen(config.get('PORT', { infer: true }));
}
bootstrap();
