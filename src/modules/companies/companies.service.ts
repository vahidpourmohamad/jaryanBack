import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto, userId: string): Promise<Company> {
    const company = this.companyRepository.create({
      ...createCompanyDto,
      created_by: userId,
      is_enabled: true,
    });
    return this.companyRepository.save(company);
  }

  async findAll(): Promise<Company[]> {
    return this.companyRepository.find({
      where: { is_enabled: true },
    });
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id, is_enabled: true },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto, userId: string): Promise<Company> {
    const company = await this.findOne(id);
    Object.assign(company, updateCompanyDto);
    company.updated_by = userId;
    return this.companyRepository.save(company);
  }

  async remove(id: string, userId: string): Promise<void> {
    const company = await this.findOne(id);
    company.is_enabled = false;
    company.updated_by = userId;
    await this.companyRepository.save(company);
  }
}