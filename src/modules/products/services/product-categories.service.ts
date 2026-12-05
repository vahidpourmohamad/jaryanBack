import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductCategory } from '../entities/product-category.entity';
import { CreateProductCategoryDto } from '../dto/create-product-category.dto';
import { UpdateProductCategoryDto } from '../dto/update-product-category.dto';

@Injectable()
export class ProductCategoriesService {
  constructor(
    @InjectRepository(ProductCategory)
    private categoryRepository: Repository<ProductCategory>,
  ) {}

  async create(createDto: CreateProductCategoryDto, companyId: string, userId: string): Promise<ProductCategory> {
    // Check for duplicate code
    if (createDto.code) {
      const existing = await this.categoryRepository.findOne({
        where: { company_id: companyId, code: createDto.code, is_enabled: true },
      });
      if (existing) {
        throw new BadRequestException('Category code already exists');
      }
    }

    // Verify parent if provided
    if (createDto.parent_id) {
      const parent = await this.findOne(createDto.parent_id, companyId);
      if (!parent) {
        throw new BadRequestException('Parent category not found');
      }
    }

    const category = this.categoryRepository.create({
      ...createDto,
      company_id: companyId,
      created_by: userId,
      is_enabled: true,
    });

    return this.categoryRepository.save(category);
  }

  async findAll(companyId: string): Promise<ProductCategory[]> {
    return this.categoryRepository
      .createQueryBuilder('c')
      .where('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .orderBy('c.code', 'ASC')
      .getMany();
  }

  async findOne(id: string, companyId: string): Promise<ProductCategory> {
    const category = await this.categoryRepository
      .createQueryBuilder('c')
      .where('c.id = :id', { id })
      .andWhere('c.company_id = :companyId', { companyId })
      .andWhere('c.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!category) {
      throw new NotFoundException('Product category not found');
    }

    return category;
  }

  async getTree(companyId: string): Promise<any[]> {
    const categories = await this.findAll(companyId);

   var temp= this.buildTree(categories);

    return temp;
  }

  private buildTree(categories: ProductCategory[], parentId: string | null = null): any[] {
    return categories
      .filter(c => c.parent_id === parentId)
      .map(c => ({
        ...c,
        children: this.buildTree(categories, c.id),
      }));
  }

  async update(
    id: string,
    updateDto: UpdateProductCategoryDto,
    companyId: string,
    userId: string,
  ): Promise<ProductCategory> {
    await this.findOne(id, companyId);
    await this.categoryRepository.update(id, {
      ...updateDto,
      updated_by: userId,
      updated_at: new Date(),
    });
    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string, userId: string): Promise<void> {
    await this.findOne(id, companyId);

    // Check if has children
    const children = await this.categoryRepository.find({
      where: { parent_id: id, is_enabled: true },
    });
    if (children.length > 0) {
      throw new BadRequestException('Cannot delete category with subcategories');
    }

    // Check if has products
    const hasProducts = await this.categoryRepository
      .createQueryBuilder('c')
      .leftJoin('c.products', 'p')
      .where('c.id = :id', { id })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getExists();

    if (hasProducts) {
      throw new BadRequestException('Cannot delete category with existing products');
    }

    await this.categoryRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}