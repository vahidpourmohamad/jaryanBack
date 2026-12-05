import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseFunctionsService {
  private readonly logger = new Logger(DatabaseFunctionsService.name);

  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async executeFunction<T>(
    functionName: string,
    params: any[] = [],
    returnType: 'VOID' | 'UUID' | 'TABLE' | 'RECORD' = 'VOID',
  ): Promise<T> {
    try {
      const paramPlaceholders = params.map((_, i) => `$${i + 1}`).join(', ');
      let query: string;

      switch (returnType) {
        case 'UUID':
          query = `SELECT ${functionName}(${paramPlaceholders}) as result`;
          break;
        case 'TABLE':
          query = `SELECT * FROM ${functionName}(${paramPlaceholders})`;
          break;
        default:
          query = `SELECT ${functionName}(${paramPlaceholders})`;
      }

      this.logger.debug(`Executing: ${functionName} with params: ${JSON.stringify(params)}`);
      
      const result = await this.dataSource.query(query, params);
      return result[0]?.result || result;
    } catch (error) {
      this.logger.error(`Error executing ${functionName}: ${error.message}`);
      throw new BadRequestException(`Database function error: ${error.message}`);
    }
  }

  async checkJournalBalance(entryId: string): Promise<boolean> {
    try {
      await this.executeFunction('check_journal_balance', [entryId], 'VOID');
      return true;
    } catch {
      return false;
    }
  }

  async postAccruals(): Promise<void> {
    await this.executeFunction('post_accruals', [], 'VOID');
  }

  async reverseJournalEntry(entryId: string, userId: string): Promise<string> {
    return this.executeFunction<string>('reverse_journal_entry', [entryId, userId], 'UUID');
  }
}