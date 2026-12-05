import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Accrual } from '../entities/accrual.entity';
import { AccrualSchedule } from '../entities/accrual-schedule.entity';
import { CreateAccrualDto } from '../dto/create-accrual.dto';
import { UpdateAccrualDto } from '../dto/update-accrual.dto';
import { DatabaseFunctionsService } from './database-functions.service';

@Injectable()
export class AccrualsService {
  constructor(
    @InjectRepository(Accrual)
    private accrualRepository: Repository<Accrual>,
    @InjectRepository(AccrualSchedule)
    private scheduleRepository: Repository<AccrualSchedule>,
    private dbFunctions: DatabaseFunctionsService,
  ) {}

  async create(createDto: CreateAccrualDto, companyId: string, userId: string): Promise<Accrual> {
    const accrual = this.accrualRepository.create({
      ...createDto,
      company_id: companyId,
      remaining_amount: createDto.total_amount,
      created_by: userId,
      is_enabled: true,
    });

    const saved = await this.accrualRepository.save(accrual);
    // The database trigger will automatically generate schedules
    return this.findOne(saved.id, companyId);
  }

  async findAll(companyId: string): Promise<Accrual[]> {
    return this.accrualRepository
      .createQueryBuilder('a')
      .where('a.company_id = :companyId', { companyId })
      .andWhere('a.is_enabled = :enabled', { enabled: true })
      .orderBy('a.created_at', 'DESC')
      .getMany();
  }

  async findOne(id: string, companyId: string): Promise<Accrual> {
    const accrual = await this.accrualRepository
      .createQueryBuilder('a')
      .where('a.id = :id', { id })
      .andWhere('a.company_id = :companyId', { companyId })
      .andWhere('a.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('a.schedules', 'schedules')
      .getOne();

    if (!accrual) {
      throw new NotFoundException('Accrual not found');
    }

    return accrual;
  }

  async getSchedules(accrualId: string, companyId: string): Promise<AccrualSchedule[]> {
    await this.findOne(accrualId, companyId);
    return this.scheduleRepository
      .createQueryBuilder('s')
      .where('s.accrual_id = :accrualId', { accrualId })
      .orderBy('s.recognition_date', 'ASC')
      .getMany();
  }

  async update(id: string, updateDto: UpdateAccrualDto, companyId: string, userId: string): Promise<Accrual> {
    await this.findOne(id, companyId);
    await this.accrualRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id, companyId);
  }

  async postDueAccruals(): Promise<void> {
    await this.dbFunctions.postAccruals();
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    await this.findOne(id, companyId);
    await this.accrualRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}