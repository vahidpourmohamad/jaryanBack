
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Configs
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import appConfig from './config/app.config';

// Guards
import { CompanyContextGuard } from './common/guards/company-context.guard';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

// Interceptors
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { CompanyInterceptor } from './common/interceptors/company-interceptor.interceptor';

// Middleware
import { LoggerMiddleware } from './common/middleware/logger.middleware';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { ExpensesModule } from './modules/expenses/expenses.module';

import { ProductCategoriesModule } from './modules/products/product-categories.module';
import { ProductsModule } from './modules/products/products.module';

import { InventoryModule } from './modules/inventory/inventory.module';
import { PartiesModule } from './modules/parties/parties.module';
import { PayrollModule } from './modules/payroll/payroll.module';

import { RbacModule } from './modules/rbac/rbac.module';
import { BankingModule } from './modules/banking/banking.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { TaxModule } from './modules/tax/tax.module';
import { AuditModule } from './modules/audit/audit.module';
import { InvoiceModule } from './modules/invoices/invoices.module';
import { SettingModule } from './modules/setting/setting.module';
import { BiModule } from './modules/bi/bi.module';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { EmployeeModule } from './modules/payroll/employee.module';
import { StocktakeV2Module } from './modules/inventory/stocktake-v2.module';
import { GlobalCatalogModule } from './modules/global/global.module';
import { PurchaseReceiptsModule } from './modules/purchase-receipts/purchase-receipts.module';
import { InventoryLayersModule } from './modules/inventory-layers/inventory-layers.module';
import { InventoryWriteOffsModule } from './modules/inventory-write-offs/inventory-write-offs.module';
import { QuickActionsModule } from './modules/quick-actions/quick-actions.module';
import { DiscountsModule } from './modules/discounts/discounts.module';
import { SyncModule } from './modules/sync/sync.module';
import { MarketplaceModule } from './modules/marketplace/marketplace.module';
import { SystemMessage } from './modules/system-messages/entities/system-message.entity';
import { SystemMessagesModule } from './modules/system-messages/system-messages.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, jwtConfig, appConfig],
      envFilePath: ['.env', '.env.local', '.env.production'],
      cache: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        type: 'postgres',

        host: configService.get<string>('database.host'),

        port: configService.get<number>('database.port'),

        username: configService.get<string>('database.username'),

        password: configService.get<string>('database.password'),

        database: configService.get<string>('database.database'),

        autoLoadEntities: true,

        synchronize: false,

        logging:
          process.env.NODE_ENV === 'development'
            ? ['error', 'warn']
            : ['error'],

        ssl: configService.get('database.ssl'),

        retryAttempts: 5,

        retryDelay: 3000,

        extra: {
          max: 20,

          connectionTimeoutMillis: 10000,

          idleTimeoutMillis: 30000,

          query_timeout: 60000,

          keepAlive: true,

          keepAliveInitialDelayMillis: 10000,

          ssl:
            process.env.DB_SSL === 'true'
              ? {
                  rejectUnauthorized: false,
                }
              : false,
        },
      }),
    }),

    ScheduleModule.forRoot(),

    EventEmitterModule.forRoot({
      wildcard: false,
      delimiter: '.',
      maxListeners: 20,
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),

    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        ttl: 60,

        max: 100,
      }),
    }),

    AuthModule,
    UsersModule,
    CompaniesModule,
    AccountingModule,
    ProductCategoriesModule,
    ProductsModule,
    InvoiceModule,
    SettingModule,
    InventoryModule,
    PartiesModule,
    ExpensesModule,
    BiModule,
    PayrollModule,
    EmployeeModule,
    TaxModule,
    RbacModule,
    AuditModule,
    BankingModule,
    PaymentsModule,
    StocktakeV2Module,
    GlobalCatalogModule,
    PurchaseReceiptsModule,
    InventoryLayersModule,
    InventoryWriteOffsModule,
    QuickActionsModule,
    DiscountsModule,
    SyncModule,
    MarketplaceModule,
    SystemMessagesModule,
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CompanyContextGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard, // اضافه شد
    },

    {
      provide: APP_INTERCEPTOR,
      useClass: CompanyInterceptor,
    },

    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },

    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },

    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
