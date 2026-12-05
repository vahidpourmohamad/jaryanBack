import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Cashbox } from '../entities/cashbox.entity';
import { CreateCashboxDto } from '../dto/create-cashbox.dto';
import { UpdateCashboxDto } from '../dto/update-cashbox.dto';

@Injectable()
export class CashboxesService {
  constructor(
    @InjectRepository(Cashbox)
    private cashboxRepository: Repository<Cashbox>,
    private dataSource: DataSource,
  ) {}

  async create(createDto: CreateCashboxDto, companyId: string, userId: string): Promise<Cashbox> {
    // Check for duplicate code
    if (createDto.code) {
      const existing = await this.cashboxRepository.findOne({
        where: { company_id: companyId, code: createDto.code, is_enabled: true },
      });
      if (existing) {
        throw new BadRequestException('Cashbox code already exists');
      }
    }

    const cashbox = this.cashboxRepository.create({
      ...createDto,
      company_id: companyId,
      current_balance: createDto.opening_balance || 0,
      created_by: userId,
      is_enabled: true,
    });

    return this.cashboxRepository.save(cashbox);
  }

  async findAll(companyId: string): Promise<Cashbox[]> {
    return this.cashboxRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('c.cashier', 'cashier')
      .orderBy('c.name', 'ASC')
      .getMany();
  }

  async findOne(id: string, companyId: string): Promise<Cashbox> {
    const cashbox = await this.cashboxRepository
      .createQueryBuilder('c')
      .where('c.id = :id', { id })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('c.cashier', 'cashier')
      .getOne();

    if (!cashbox) {
      throw new NotFoundException('Cashbox not found');
    }

    return cashbox;
  }

  async getBalance(id: string, companyId: string): Promise<number> {
    const cashbox = await this.findOne(id, companyId);
    return cashbox.current_balance;
  }

  async updateBalance(id: string, amount: number, companyId: string, userId: string): Promise<Cashbox> {
    const cashbox = await this.findOne(id, companyId);
    const newBalance = cashbox.current_balance + amount;

    if (newBalance < 0) {
      throw new BadRequestException('Insufficient cash balance');
    }

    await this.cashboxRepository.update(id, {
      current_balance: newBalance,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async update(
    id: string,
    updateDto: UpdateCashboxDto,
    companyId: string,
    userId: string,
  ): Promise<Cashbox> {
    await this.findOne(id, companyId);

    await this.cashboxRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async assignCashier(id: string, cashierId: string, companyId: string, userId: string): Promise<Cashbox> {
    await this.findOne(id, companyId);

    await this.cashboxRepository.update(id, {
      cashier_id: cashierId,
      updated_by: userId,
      updated_at: new Date(),
    });

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    const cashbox = await this.findOne(id, companyId);

    if (cashbox.current_balance !== 0) {
      throw new BadRequestException('Cannot delete cashbox with non-zero balance');
    }

    await this.cashboxRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}