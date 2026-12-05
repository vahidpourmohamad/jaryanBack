import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BankTransfer } from '../entities/bank-transfer.entity';
import { CreateBankTransferDto } from '../dto/create-bank-transfer.dto';
import { UpdateBankTransferDto } from '../dto/update-bank-transfer.dto';

@Injectable()
export class BankTransfersService {
  constructor(
    @InjectRepository(BankTransfer)
    private readonly transferRepo: Repository<BankTransfer>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBankTransferDto, userId: string,fisicalId:string,companyId: string): Promise<any> {
    const data = {
      ...dto,
      created_by: userId,
    };
data.fiscal_period_id=fisicalId;
data.company_id=companyId;
data.created_by=userId;

    const result = await this.dataSource.query(
      `SELECT process_bank_transfer($1) as result`,
      [data],
    );

    const response = result[0]?.result;
    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در ثبت انتقال بانکی');
    }

    return response;
  }

  async update(id: string, dto: UpdateBankTransferDto, userId: string): Promise<any> {
    const existing = await this.findOne(id);
    if (!existing) {
      throw new NotFoundException('انتقال یافت نشد');
    }

    const payload = {
      amount: dto.amount ?? existing.amount,
      transfer_fee: dto.transfer_fee ?? existing.transfer_fee,
      transfer_date: dto.transfer_date ?? existing.transfer_date,
      description: dto.description ?? existing.description,
      reference: dto.reference ?? existing.reference,
      from_bank_account_id: dto.from_bank_account_id ?? existing.from_bank_account_id,
      to_bank_account_id: dto.to_bank_account_id ?? existing.to_bank_account_id,
      notes: dto.notes ?? existing.notes,
      
    };

    const result = await this.dataSource.query(
      `SELECT update_bank_transfer_v2($1, $2, $3) as result`,
      [id, payload, userId],
    );

    const response = result[0]?.result;
    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در ویرایش انتقال بانکی');
    }

    return response;
  }

  async cancel(id: string, userId: string, reason?: string): Promise<any> {
    const existing = await this.findOne(id);
    if (!existing) {
      throw new NotFoundException('انتقال یافت نشد');
    }

    const result = await this.dataSource.query(
      `SELECT cancel_bank_transfer($1, $2, $3) as result`,
      [id, userId, reason],
    );

    const response = result[0]?.result;
    if (!response?.success) {
      throw new BadRequestException(response?.message || 'خطا در لغو انتقال بانکی');
    }

    return response;
  }

  async findAll(companyId: string,fisicalId:string): Promise<BankTransfer[]> {
    return this.transferRepo.find({
      where: { company_id: companyId, is_enabled: true ,fiscal_period_id:fisicalId},
      
      order: { created_at: 'DESC' },
    });
  }

  async getOne(id: string,companyId: string,fisicalId:string): Promise<BankTransfer | null> {
    return this.transferRepo.findOne({
      where: { id, is_enabled: true , company_id: companyId ,fiscal_period_id:fisicalId},
    });
  }

   async findOne(id: string): Promise<BankTransfer | null> {
    return this.transferRepo.findOne({
      where: { id, is_enabled: true},
    });
  }

}