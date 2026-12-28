import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UserRole } from '../rbac/entities/user-role.entity';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
  
    private companyRepository: Repository<Company>,
    @InjectRepository(UserRole)
  
    private userRoleRepository:Repository<UserRole>
  ) {}

  async create(createCompanyDto: CreateCompanyDto, userId: string): Promise<Company> {
    // const company = this.companyRepository.create({
    //   ...createCompanyDto,
    //   created_by: userId,
    //   is_enabled: true,
    // });
    //    const userRole = this.userRoleRepository.create({
    //   company_id:company.id,
    //   role_id:"b215b016-df96-4a6b-81fa-3c73c03de167",
    //   user_id:userId,
    //   created_by: userId,
    //   is_enabled: true,
    // });
    // this.userRoleRepository.save(userRole);
    // return this.companyRepository.save(company);
     const payload = { ...createCompanyDto };
const COMPANY_ADMIN_ROLE_ID = 'b215b016-df96-4a6b-81fa-3c73c03de167';
    const rows = await this.companyRepository.manager.query(
      `SELECT public.create_company_with_admin($1, $2::jsonb, $3, $4) AS company_id`,
      [
        userId,
        JSON.stringify(payload),
        COMPANY_ADMIN_ROLE_ID,   // role_id
        userId,                  // created_by
      ],
    );

    const companyId: string | undefined = rows?.[0]?.company_id;
    if (!companyId) {
      throw new InternalServerErrorException('Company creation failed');
    }

    return this.companyRepository.findOneOrFail({ where: { id: companyId } });
  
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