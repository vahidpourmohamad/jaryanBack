import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { useContainer } from 'class-validator';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // ✅ مدیریت کامل خطاها با لاگ دقیق
  process.on('uncaughtException', (error) => {
    console.error('❌ UNCAUGHT EXCEPTION:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      timestamp: new Date().toISOString(),
    });
    // برنامه را متوقف نکنید - فقط لاگ کنید
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ UNHANDLED REJECTION:', {
      reason: reason instanceof Error ? reason.message : reason,
      stack: reason instanceof Error ? reason.stack : undefined,
      promise: promise,
      timestamp: new Date().toISOString(),
    });
    // برنامه را متوقف نکنید - فقط لاگ کنید
  });
  
  // ✅ لاگ کردن خطاهای دیتابیس
  process.on('SIGINT', () => {
    console.log('⚠️ SIGINT received - Graceful shutdown');
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    console.log('⚠️ SIGTERM received - Graceful shutdown');
    process.exit(0);
  });
  
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    logger: WinstonModule.createLogger({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, context, stack }) => {
              if (stack) {
                return `${timestamp} [${context || 'App'}] ${level}: ${message}\n${stack}`;
              }
              return `${timestamp} [${context || 'App'}] ${level}: ${message}`;
            }),
          ),
        }),
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.errors({ stack: true }),
            winston.format.json(),
          ),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
        }),
        // ✅ لاگ مخصوص دیتابیس
        new winston.transports.File({
          filename: 'logs/database.log',
          level: 'debug',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    }),
  });

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }));
  
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Global pipes and filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor(), new LoggingInterceptor());

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('Accounting System API')
    .setDescription('Enterprise Accounting System API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-Company-ID', in: 'header' }, 'X-Company-ID')
    .addTag('auth', 'Authentication')
    .addTag('users', 'User Management')
    .addTag('companies', 'Company Management')
    .addTag('parties', 'Customers & Vendors')
    .addTag('accounts', 'Chart of Accounts')
    .addTag('journal', 'Journal Entries')
    .addTag('sales', 'Sales & Receivables')
    .addTag('purchases', 'Purchases & Payables')
    .addTag('products', 'Products & Inventory')
    .addTag('inventory', 'Inventory Management')
    .addTag('payments', 'Payments & Receipts')
    .addTag('banking', 'Cash & Bank')
    .addTag('payroll', 'Payroll Management')
    .addTag('reports', 'Financial Reports')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  });

  // Enable graceful shutdown
  app.enableShutdownHooks();

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  const port = process.env.PORT || 3000;
  const server = await app.listen(port);
  
  // ✅ تنظیمات سرور با timeout مناسب
  server.setTimeout(240000); // 4 دقیقه
  server.keepAliveTimeout = 65000; // 65 ثانیه
  server.headersTimeout = 66000; // 66 ثانیه
  
  // ✅ تابع برای نمایش status دیتابیس
  const dataSource = app.get(DataSource);
  const checkDatabaseConnection = async () => {
    try {
      if (dataSource.isInitialized ) {
        logger.log('✅ Database connection is healthy');
        return true;
      } else {
        logger.error('❌ Database connection is not healthy');
        return false;
      }
    } catch (error) {
      logger.error(`❌ Database connection check failed: ${error.message }`);
      return false;
    }
  };
  
  // ✅ نمایش اطلاعات connection pool
  if (dataSource.options.extra) {
    logger.log(`📊 Database Pool Config: ${JSON.stringify(dataSource.options.extra)}`);
  }
  
  await checkDatabaseConnection();
  
  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
  logger.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.log(`🔒 Company isolation is ENABLED - All requests require X-Company-ID header`);
}

bootstrap().catch(err => {
  console.error('❌ FAILED TO START APPLICATION:', {
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });
  process.exit(1);
});