// import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
// import { Observable } from 'rxjs';
// import { DataSource } from 'typeorm';

// @Injectable()
// export class CompanyInterceptor implements NestInterceptor {
//   constructor(private dataSource: DataSource) {}

//   intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
//     const request = context.switchToHttp().getRequest();
//     const companyId = request.companyId;
//     const user = request.user;

//     if (companyId && !this.isPublicRoute(context)) {
//       // Set company context for TypeORM queries
//       // This will be used by QueryBuilders automatically
//       request.queryRunner = this.dataSource.createQueryRunner();
      
//       // You can also set PostgreSQL session variable
//       request.queryRunner.query(`SET app.current_company_id = '${companyId}'`);
//       request.queryRunner.query(`SET app.current_user_id = '${user?.id}'`);
//     }

//     return next.handle().pipe();
//   }

//   private isPublicRoute(context: ExecutionContext): boolean {
//     const handler = context.getHandler();
//     const controller = context.getClass();
//     const isPublic = Reflect.getMetadata('isPublic', handler) || 
//                      Reflect.getMetadata('isPublic', controller);
//     return !!isPublic;
//   }
// }
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';

import { Observable } from 'rxjs';
import { DataSource } from 'typeorm';
import { from } from 'rxjs';
import { switchMap, finalize } from 'rxjs/operators';

@Injectable()
export class CompanyInterceptor implements NestInterceptor {

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {

    const request = context
      .switchToHttp()
      .getRequest();

    const companyId = request.companyId;

    const user = request.user;

    if (
      !companyId ||
      this.isPublicRoute(context)
    ) {
      return next.handle();
    }

    const queryRunner =
      this.dataSource.createQueryRunner();

    request.queryRunner =
      queryRunner;

    return from(
      this.initializeContext(
        queryRunner,
        companyId,
        user?.id,
      ),
    ).pipe(

      switchMap(() =>
        next.handle(),
      ),

      finalize(async () => {

        try {

          if (!queryRunner.isReleased) {
            await queryRunner.release();
          }

        } catch (e) {
          console.error(
            'QueryRunner release error:',
            e,
          );
        }

      }),
    );
  }

  private async initializeContext(
    queryRunner,
    companyId: string,
    userId?: string,
  ) {

    await queryRunner.connect();

    await queryRunner.query(
      `SET app.current_company_id = '${companyId}'`
    );

    if (userId) {
      await queryRunner.query(
        `SET app.current_user_id = '${userId}'`
       
      );
    }

  }

  private isPublicRoute(
    context: ExecutionContext,
  ): boolean {

    const handler =
      context.getHandler();

    const controller =
      context.getClass();

    return !!(
      Reflect.getMetadata(
        'isPublic',
        handler,
      ) ||

      Reflect.getMetadata(
        'isPublic',
        controller,
      )
    );
  }

}