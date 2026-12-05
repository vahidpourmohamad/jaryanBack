import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { PaymentAllocation } from '../entities/payment-allocation.entity';
import { PaymentsService } from './payments.service';
import { CreatePaymentAllocationDto, AllocationReferenceType } from '../dto/payment-allocation.dto';

@Injectable()
export class PaymentAllocationsService {
  constructor(
    @InjectRepository(PaymentAllocation)
    private allocationRepository: Repository<PaymentAllocation>,
    private paymentsService: PaymentsService,
    private dataSource: DataSource,
  ) {}

  async allocate(allocateDto: CreatePaymentAllocationDto, companyId: string, userId: string): Promise<PaymentAllocation> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const payment = await this.paymentsService.findOne(allocateDto.payment_id, companyId);

      if (payment.status !== 'completed') {
        throw new BadRequestException('Only completed payments can be allocated');
      }

      const allocatedAmount = await this.getAllocatedAmount(allocateDto.payment_id);
      const remainingAmount = payment.amount - allocatedAmount;

      if (allocateDto.amount > remainingAmount) {
        throw new BadRequestException(`Allocation amount exceeds remaining payment amount. Available: ${remainingAmount}`);
      }

      await this.validateReference(allocateDto.reference_type, allocateDto.reference_id, companyId);

      const allocation = this.allocationRepository.create({
        payment_id: allocateDto.payment_id,
        payment_item_id: allocateDto.payment_item_id,
        reference_type: allocateDto.reference_type,
        reference_id: allocateDto.reference_id,
        amount: allocateDto.amount,
        notes: allocateDto.notes,
        created_by: userId,
      });

      const savedAllocation = await queryRunner.manager.save(allocation);
      await queryRunner.commitTransaction();

      return savedAllocation;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(companyId: string, referenceType?: string, referenceId?: string): Promise<PaymentAllocation[]> {
    const query = this.allocationRepository
      .createQueryBuilder('a')
      .innerJoin('a.payment', 'p', 'p.company_id = :companyId', { companyId })
      .leftJoinAndSelect('a.payment', 'payment')
      .leftJoinAndSelect('a.paymentItem', 'paymentItem');

    if (referenceType) {
      query.andWhere('a.reference_type = :referenceType', { referenceType });
    }

    if (referenceId) {
      query.andWhere('a.reference_id = :referenceId', { referenceId });
    }

    return query.orderBy('a.created_at', 'DESC').getMany();
  }

  async getAllocationsByPayment(paymentId: string, companyId: string): Promise<PaymentAllocation[]> {
    await this.paymentsService.findOne(paymentId, companyId);
    return this.allocationRepository.find({
      where: { payment_id: paymentId },
      order: { created_at: 'DESC' },
    });
  }

  async getAllocatedAmount(paymentId: string): Promise<number> {
    const result = await this.allocationRepository
      .createQueryBuilder('a')
      .select('COALESCE(SUM(a.amount), 0)', 'total')
      .where('a.payment_id = :paymentId', { paymentId })
      .getRawOne();

    return parseFloat(result?.total || 0);
  }

  async getRemainingAmount(paymentId: string, companyId: string): Promise<number> {
    const payment = await this.paymentsService.findOne(paymentId, companyId);
    const allocated = await this.getAllocatedAmount(paymentId);
    return payment.amount - allocated;
  }

  async removeAllocation(id: string, companyId: string, userId: string): Promise<void> {
    const allocation = await this.allocationRepository
      .createQueryBuilder('a')
      .innerJoin('a.payment', 'p', 'p.company_id = :companyId', { companyId })
      .where('a.id = :id', { id })
      .getOne();

    if (!allocation) {
      throw new NotFoundException('Allocation not found');
    }

    await this.allocationRepository.delete(id);
  }

  private async validateReference(referenceType: string, referenceId: string, companyId: string): Promise<void> {
    let tableName: string;

    switch (referenceType) {
      case AllocationReferenceType.SALES_INVOICE:
        tableName = 'sales_invoices';
        break;
      case AllocationReferenceType.PURCHASE_INVOICE:
        tableName = 'purchase_invoices';
        break;
      case AllocationReferenceType.EXPENSE:
        tableName = 'expenses';
        break;
      default:
        return;
    }

    const result = await this.dataSource.query(
      `SELECT id FROM ${tableName} WHERE id = $1 AND company_id = $2 AND is_enabled = true`,
      [referenceId, companyId],
    );

    if (!result.length) {
      throw new NotFoundException(`${referenceType} not found`);
    }
  }
}