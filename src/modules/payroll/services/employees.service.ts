// src/modules/employee/services/employee.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeDetail } from '../entities/employee-detail.entity';
import { EmployeeDocument } from '../entities/employee-document.entity';
import { CreateEmployeeDto } from '../dto/create-employee.dto';
import { UpdateEmployeeDto } from '../dto/update-employee.dto';

import { UploadDocumentDto } from '../dto/upload-document.dto';
import * as fs from 'fs';
import * as path from 'path';
import { EmployeeQueryDto } from '../dto/employee-filters.dto';
import { EmployeesFilterService } from './employees-filter.service';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(EmployeeDetail)
    private readonly employeeRepo: Repository<EmployeeDetail>,
    @InjectRepository(EmployeeDocument)
    private readonly docRepo: Repository<EmployeeDocument>,
    private employeeFilterService: EmployeesFilterService,
  ) {}

  async create(
    dto: CreateEmployeeDto,
    companyId: string,
  ): Promise<EmployeeDetail> {
    // بررسی تکراری نبودن کد ملی
    if (dto.national_id) {
      const existing = await this.employeeRepo.findOne({
        where: { company_id: companyId, national_id: dto.national_id },
      });
      if (existing)
        throw new ConflictException('کارمندی با این کد ملی قبلاً ثبت شده است');
    }

    // بررسی تکراری نبودن Person
    if (dto.party_id) {
      const linked = await this.employeeRepo.findOne({
        where: { company_id: companyId, party_id: dto.party_id },
      });
      if (linked)
        throw new ConflictException(
          'این شخص قبلاً به کارمند دیگری متصل شده است',
        );
    }
    const employee = this.employeeRepo.create({
      ...dto,
      company_id: companyId,
    });
    return await this.employeeRepo.save(employee);
  }

  async findAll(
    companyId: string,
    filtersDto: EmployeeQueryDto,
  ): Promise<{
    items: EmployeeDetail[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // ایجاد QueryBuilder
    const queryBuilder =
      this.employeeRepo.createQueryBuilder('employee_details');

    // اعمال فیلترهای داینامیک
    this.employeeFilterService.applyFilters(
      queryBuilder,
      filtersDto,
      companyId,
    );

    // مرتب‌سازی
    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';
    queryBuilder.orderBy(`employee_details.${sortBy}`, sortOrder);

    // صفحه‌بندی
    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    // دریافت نتایج
    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, companyId: string): Promise<EmployeeDetail> {
    const employee = await this.employeeRepo.findOne({
      where: { id, company_id: companyId },
      relations: ['documents'],
    });
    if (!employee) {
      throw new NotFoundException('کارمند یافت نشد');
    }
    return employee;
  }

  async update(
    id: string,
    dto: UpdateEmployeeDto,
    companyId: string,
  ): Promise<EmployeeDetail> {
    const employee = await this.findOne(id, companyId);
    Object.assign(employee, dto);
    return await this.employeeRepo.save(employee);
  }

  async remove(id: string, companyId: string): Promise<void> {
    const employee = await this.findOne(id, companyId);
    employee.is_active = false;
    await this.employeeRepo.save(employee);
  }

  // مدیریت اسناد
  async uploadDocument(
    employeeId: string,
    dto: UploadDocumentDto,
    file: any,
    companyId: string,
  ): Promise<EmployeeDocument> {
    const employee = await this.findOne(employeeId, companyId);
    const uploadDir = path.join('uploads', 'employee_docs', employeeId);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, file.buffer);

    const doc = this.docRepo.create({
      employee_id: employeeId,
      document_type: dto.document_type,
      file_path: filePath,
      file_name: file.originalname,
      description: dto.description,
    });
    return await this.docRepo.save(doc);
  }

  async getDocuments(
    employeeId: string,
    companyId: string,
  ): Promise<EmployeeDocument[]> {
    await this.findOne(employeeId, companyId); // بررسی وجود
    return this.docRepo.find({ where: { employee_id: employeeId } });
  }

  async deleteDocument(
    docId: string,
    employeeId: string,
    companyId: string,
  ): Promise<void> {
    const doc = await this.docRepo.findOne({
      where: { id: docId, employee_id: employeeId },
    });
    if (!doc) throw new NotFoundException('سند یافت نشد');
    // حذف فایل فیزیکی
    if (fs.existsSync(doc.file_path)) {
      fs.unlinkSync(doc.file_path);
    }
    await this.docRepo.remove(doc);
  }
}
