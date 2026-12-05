import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tafzil } from '../entities/tafzil.entity';
import { TafzilType } from '../entities/tafzil-type.entity';
import { CreateTafzilDto } from '../dto/create-tafzil.dto';
import { UpdateTafzilDto } from '../dto/update-tafzil.dto';
import { CreateTafzilTypeDto } from '../dto/create-tafzil-type.dto';
import { UpdateTafzilTypeDto } from '../dto/update-tafzil-type.dto';

@Injectable()
export class TafzilsService {
  constructor(
    @InjectRepository(Tafzil)
    private tafzilRepository: Repository<Tafzil>,
    @InjectRepository(TafzilType)
    private tafzilTypeRepository: Repository<TafzilType>,
  ) {}

  // Tafzil Types
  async createType(createDto: CreateTafzilTypeDto, userId: string): Promise<TafzilType> {
    const existing = await this.tafzilTypeRepository.findOne({
      where: { code: createDto.code },
    });
    if (existing) {
      throw new BadRequestException('Tafzil type code already exists');
    }

    const type = this.tafzilTypeRepository.create({
      ...createDto,
      created_by: userId,
      is_enabled: true,
    });
    return this.tafzilTypeRepository.save(type);
  }

  async findAllTypes(): Promise<TafzilType[]> {
    return this.tafzilTypeRepository.find({
      where: { is_enabled: true },
      order: { code: 'ASC' },
    });
  }

  async findOneType(id: string): Promise<TafzilType> {
    const type = await this.tafzilTypeRepository.findOne({
      where: { id, is_enabled: true },
    });
    if (!type) {
      throw new NotFoundException('Tafzil type not found');
    }
    return type;
  }

  async updateType(id: string, updateDto: UpdateTafzilTypeDto, userId: string): Promise<TafzilType> {
    await this.findOneType(id);
    await this.tafzilTypeRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOneType(id);
  }

  // Tafzils
  async create(createDto: CreateTafzilDto, userId: string): Promise<Tafzil> {
    // Verify type exists
    await this.findOneType(createDto.tafzil_type_id);

    // Verify parent if provided
    if (createDto.parent_id) {
      const parent = await this.findOne(createDto.parent_id);
      if (!parent) {
        throw new BadRequestException('Parent tafzil not found');
      }
    }

    const tafzil = this.tafzilRepository.create({
      ...createDto,
      created_by: userId,
      is_enabled: true,
    });
    return this.tafzilRepository.save(tafzil);
  }

  async findAll(typeId?: string): Promise<Tafzil[]> {
    const query = this.tafzilRepository
      .createQueryBuilder('t')
      .where('t.is_enabled = :enabled', { enabled: true });

    if (typeId) {
      query.andWhere('t.tafzil_type_id = :typeId', { typeId });
    }

    return query.orderBy('t.code', 'ASC').getMany();
  }

  async findOne(id: string): Promise<Tafzil> {
    const tafzil = await this.tafzilRepository
      .createQueryBuilder('t')
      .where('t.id = :id', { id })
      .andWhere('t.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('t.tafzilType', 'tafzilType')
      .getOne();

    if (!tafzil) {
      throw new NotFoundException('Tafzil not found');
    }

    return tafzil;
  }

  async getTree(typeId: string): Promise<any[]> {
    const tafzils = await this.findAll(typeId);
    return this.buildTree(tafzils);
  }

  private buildTree(tafzils: Tafzil[], parentId: string | null = null): any[] {
    return tafzils
      .filter(t => t.parent_id === parentId)
      .map(t => ({
        ...t,
        children: this.buildTree(tafzils, t.id),
      }));
  }

  async update(id: string, updateDto: UpdateTafzilDto, userId: string): Promise<Tafzil> {
    await this.findOne(id);
    await this.tafzilRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOne(id);
    await this.tafzilRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}