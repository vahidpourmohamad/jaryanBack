import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Account } from '../entities/account.entity';
import { CreateAccountDto } from '../dto/create-account.dto';
import { UpdateAccountDto } from '../dto/update-account.dto';
import { Expense } from 'src/modules/expenses/entities/expense.entity';


@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) {}


  async create(createAccountDto: CreateAccountDto, companyId: string, userId: string): Promise<Account> {
    // Validate parent account if provided
    if (createAccountDto.parent_id) {
      const parent = await this.findOne(createAccountDto.parent_id, companyId);
      if (!parent) {
        throw new BadRequestException('Parent account not found');
      }
    }

    const account = this.accountRepository.create({
      ...createAccountDto,
      company_id: companyId,
      created_by: userId,
      is_enabled: true,
    });
 
    return this.accountRepository.save(account);
  }

  async findAll(companyId: string, type?: string): Promise<Account[]> {
    const query = this.accountRepository
      .createQueryBuilder('account')
      .where('account.company_id = :companyId', { companyId })
      .andWhere('account.is_enabled = :enabled', { enabled: true });

    if (type) {
      query.andWhere('account.type_id = :type', { type });
    }
      const sql = query.getSql();
  console.log('SQL Query:', sql);
  console.log('Parameters:', query.getParameters());
    return query.orderBy('account.code', 'ASC').getMany();
  }

  async findExpenseAccounts(companyId: string): Promise<Account[]> {
     const parentquery = this.accountRepository
      .createQueryBuilder('account')
      .where('account.company_id = :companyId', { companyId })
      .andWhere('account.is_enabled = :enabled', { enabled: true })
.andWhere('code LIKE :code',{code:'7%' });

 


 


    return parentquery.orderBy('account.code', 'ASC').getMany();
  }
    async findIncomeAccounts(companyId: string): Promise<Account[]> {
     const parentquery = this.accountRepository
      .createQueryBuilder('account')
      .where('account.company_id = :companyId', { companyId })
      .andWhere('account.is_enabled = :enabled', { enabled: true })
.andWhere('code LIKE :code',{code:'6%' });

 


 


    return parentquery.orderBy('account.code', 'ASC').getMany();
  }
  async findOne(id: string, companyId: string): Promise<Account> {
    const account = await this.accountRepository
      .createQueryBuilder('account')
      .where('account.id = :id', { id })
      .andWhere('account.company_id = :companyId', { companyId })
      .andWhere('account.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('account.type', 'type')
      .getOne();

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return account;
  }

  async getChartOfAccounts(companyId: string): Promise<Account[]> {
    return this.accountRepository
      .createQueryBuilder('account')
      .where('account.company_id = :companyId', { companyId })
      .andWhere('account.is_enabled = :enabled', { enabled: true })
      .orderBy('account.code', 'ASC')
      .getMany();
  }

 
  async getAccountTree(companyId: string): Promise<any[]> {
    const accounts = await this.findAll(companyId);
    return this.buildTree(accounts);
  }

  private buildTree(accounts: Account[], parentId: string | null = null): any[] {
    return accounts
      .filter(account => account.parent_id === parentId)
      .map(account => ({
        ...account,
        children: this.buildTree(accounts, account.id),
      }));
  }

  async update(id: string, updateAccountDto: UpdateAccountDto, companyId: string, userId: string): Promise<Account> {
    await this.findOne(id, companyId);
    await this.accountRepository.update(id, {
      ...updateAccountDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    await this.findOne(id, companyId);
    await this.accountRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}