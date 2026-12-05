import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Company } from '../companies/company.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)

    private userRepository: Repository<User>,
        @InjectRepository(Company)
    
    private companyRepository: Repository<Company>,
  ) {}

  async create(createUserDto: CreateUserDto, companyId: string | null, userId: string): Promise<User> {
    // For company-specific users, require company context
   
      const existingUser = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException('این کاربر قبلا با این ایمیل ثبت نام کرده است');
      }


        // const existingUserV2 = await this.userRepository.findOne({
        //   where: { phone: createUserDto.phone },
        // });
        
        // if (existingUserV2) {
        //   throw new ConflictException('این کاربر قبلا با این شماره موبایل ثبت نام کرده است');
        // }
      
    

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Create user without company_ids array (use RBAC table instead)
    const user = this.userRepository.create({
      name: createUserDto.name,
      email: createUserDto.email,
      password_hash: hashedPassword,
      phone: createUserDto.phone || null,
      created_by: userId,
      is_enabled: true,
    });

    const savedUser = await this.userRepository.save(user);
    
    // If company context exists, create user_role entry
    if (companyId) {
      // You'll need to inject UserRoleRepository or use query runner
      // For now, just return the user
      // The user_role should be created separately
    }

    return savedUser;
  }

  async findAll(companyId: string): Promise<User[]> {
    // Query users through user_roles table to filter by company
    return this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.userRoles', 'userRole')
      .where('userRole.company_id = :companyId', { companyId })
      .andWhere('user.is_enabled = :enabled', { enabled: true })
      .select(['user.id', 'user.name', 'user.email', 'user.phone', 'user.created_at'])
      .getMany();
  }

  async findOne(id: string, companyId: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.userRoles', 'userRole')
      .where('user.id = :id', { id })
      .andWhere('userRole.company_id = :companyId', { companyId })
      .andWhere('user.is_enabled = :enabled', { enabled: true })
      .select(['user.id', 'user.name', 'user.email', 'user.phone', 'user.created_at'])
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id, is_enabled: true },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email, is_enabled: true },
    });
  }

  async findWithCompanyAccess(userId: string, companyId: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.userRoles', 'userRole')
      .where('user.id = :userId', { userId })
      .andWhere('userRole.company_id = :companyId', { companyId })
      .andWhere('user.is_enabled = :enabled', { enabled: true })
      .getOne();
  }

  async update(id: string, updateUserDto: UpdateUserDto, companyId: string, userId: string): Promise<User> {
    // Verify user belongs to this company
    await this.findOne(id, companyId);

    const updateData: any = {
      updated_by: userId,
      updated_at: new Date(),
    };

    if (updateUserDto.name !== undefined) {
      updateData.name = updateUserDto.name;
    }
    if (updateUserDto.email !== undefined) {
      updateData.email = updateUserDto.email;
    }
    if (updateUserDto.phone !== undefined) {
      updateData.phone = updateUserDto.phone;
    }
    if (updateUserDto.password) {
      updateData.password_hash = await bcrypt.hash(updateUserDto.password, 10);
    }

    await this.userRepository.update(id, updateData);

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    // Verify user belongs to this company
    await this.findOne(id, companyId);
    
    await this.userRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }

  async getUserCompanies(userId: string): Promise<Company[]> {
  // دریافت شناسه شرکت‌ها به صورت خام
  const rawResult = await this.userRepository
    .createQueryBuilder('user')
    .innerJoin('user.userRoles', 'userRole')
    .select('userRole.company_id', 'company_id')
    .where('user.id = :userId', { userId })
    .andWhere('user.is_enabled = :enabled', { enabled: true })
    .getRawMany();

  // استخراج آرایه شناسه‌ها
  const companyIds = rawResult.map((row) => row.company_id);

  if (companyIds.length === 0) {
    return [];
  }

  // دریافت شرکت‌ها
  const companies = await this.companyRepository
    .createQueryBuilder('company')
    .where('company.id IN (:...companyIds)', { companyIds })
    .andWhere('company.is_enabled = :enabled', { enabled: true })
    .getMany();

  return companies;
  }
}