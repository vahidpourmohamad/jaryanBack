import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { switchMap, finalize } from 'rxjs/operators';
import { DataSource } from 'typeorm';

@Injectable()
export class CompanyInterceptor implements NestInterceptor {
  constructor(private readonly dataSource: DataSource) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const companyId     = request.companyId;
    const distributorId = request.distributorId;
    const user          = request.user;

    if (this.isPublicRoute(context)) {
      return next.handle();
    }
    if (!companyId && !distributorId) {
      return next.handle();
    }

    const queryRunner = this.dataSource.createQueryRunner();
    request.queryRunner = queryRunner;

    return from(
      this.initializeContext(queryRunner, companyId, distributorId, user?.id),
    ).pipe(
      switchMap(() => next.handle()),
      finalize(async () => {
        try {
          if (!queryRunner.isReleased) await queryRunner.release();
        } catch (e) {
          console.error('QueryRunner release error:', e);
        }
      }),
    );
  }

  private async initializeContext(
    queryRunner: any,
    companyId: string | undefined,
    distributorId: string | undefined,
    userId?: string,
  ) {
    await queryRunner.connect();

    if (companyId) {
      await queryRunner.query(`SET app.current_company_id = '${companyId}'`);
    }
    if (distributorId) {
      await queryRunner.query(
        `SET app.current_distributor_id = '${distributorId}'`,
      );
    }
    if (userId) {
      await queryRunner.query(`SET app.current_user_id = '${userId}'`);
    }
  }

  private isPublicRoute(context: ExecutionContext): boolean {
    const handler    = context.getHandler();
    const controller = context.getClass();
    return !!(
      Reflect.getMetadata('isPublic', handler) ||
      Reflect.getMetadata('isPublic', controller)
    );
  }
}