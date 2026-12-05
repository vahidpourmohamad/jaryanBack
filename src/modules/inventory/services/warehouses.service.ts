import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse } from '../entities/warehouse.entity';
import { CreateWarehouseDto } from '../dto/warehouse/create-warehouse.dto';
import { UpdateWarehouseDto } from '../dto/warehouse/update-warehouse.dto';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
  ) {}

  async create(createDto: CreateWarehouseDto, companyId: string, userId: string): Promise<Warehouse> {
    // Check for duplicate code
    if (createDto.code) {
      const existing = await this.warehouseRepository.findOne({
        where: { company_id: companyId, code: createDto.code, is_enabled: true },
      });
      if (existing) {
        throw new BadRequestException('Warehouse code already exists');
      }
    }

    const warehouse = this.warehouseRepository.create({
      ...createDto,
      company_id: companyId,
      created_by: userId,
      is_enabled: true,
    });

    return this.warehouseRepository.save(warehouse);
  }

  async findAll(companyId: string): Promise<Warehouse[]> {
    return this.warehouseRepository
      .createQueryBuilder('w')
      .where('w.company_id = :companyId', { companyId })
      .andWhere('w.is_enabled = :enabled', { enabled: true })
      .orderBy('w.name', 'ASC')
      .getMany();
  }
 async getOneByTafzilId(tafzilId: string, companyId: string): Promise<Warehouse> {

      const party = await this.warehouseRepository
      .createQueryBuilder('ba')
      .where('ba.tafzil_id = :tafzilId', { tafzilId })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true })
      .getOne();
    return party;
  }
  async findOne(id: string, companyId: string): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository
      .createQueryBuilder('w')
      .where('w.id = :id', { id })
      .andWhere('w.company_id = :companyId', { companyId })
      .andWhere('w.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse;
  }

  async update(
    id: string,
    updateDto: UpdateWarehouseDto,
    companyId: string,
    userId: string,
  ): Promise<Warehouse> {
    await this.findOne(id, companyId);
    await this.warehouseRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    await this.findOne(id, companyId);

    // Check if warehouse has inventory transactions
    const hasTransactions = await this.warehouseRepository
      .createQueryBuilder('w')
      .leftJoin('w.transactions', 't')
      .where('w.id = :id', { id })
      .andWhere('t.is_enabled = :enabled', { enabled: true })
      .getExists();

    if (hasTransactions) {
      throw new BadRequestException('Cannot delete warehouse with existing inventory transactions');
    }

    await this.warehouseRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}