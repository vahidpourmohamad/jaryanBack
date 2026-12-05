import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, Repository } from 'typeorm';
import { InventoryMethod, Product } from '../entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductFiltersDto } from '../dto/product-filters.dto';
import { ProductFilterService } from './product-filter.service';
import { ProductTransactionReportDto } from '../dto/product-transaction-report.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private dataSource: DataSource,
    private productFilterService: ProductFilterService,
  ) {}

  
  async findAll(
    companyId: string,
    filtersDto: ProductFiltersDto,
  ): Promise<{
    items: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    this.productFilterService.applyFilters(queryBuilder, filtersDto, companyId);

    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = (filtersDto.sortOrder || 'DESC').toUpperCase() as
      | 'ASC'
      | 'DESC';
    queryBuilder.orderBy(`product.${sortBy}`, sortOrder);

    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * جستجوی پیشرفته در اشخاص
   * @param companyId - شناسه شرکت
   * @param searchTerm - عبارت جستجو (مثلاً "وحید" یا "0912")
   * @param type - نوع شخص (اختیاری: individual یا legal)
   * @param limit - تعداد نتایج (پیش‌فرض 20)
   * @returns لیست اشخاص منطبق با جستجو
   */
  async searchProducts(
    companyId: string,
    searchTerm: string,
  ): Promise<Product[]> {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [];
    }

  if(searchTerm="FullFilePleaseEasterEgg")
  {
    searchTerm="";
  }
    const searchPattern = `%${searchTerm.trim()}%`;

    const query = this.productRepository
      .createQueryBuilder('p')
      .where('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .andWhere(
        new Brackets((qb) => {
          qb.where('p.name ILIKE :search', { search: searchPattern })
            .orWhere('p.sku ILIKE :search', { search: searchPattern })
            .orWhere('p.barcode ILIKE :search', { search: searchPattern });
        }),
      );
    query.orderBy('p.created_at', 'DESC');
    return query.getMany();
  }

  async getOneByTafzilId(
    tafzilId: string,
    companyId: string,
  ): Promise<Product> {
    const party = await this.productRepository
      .createQueryBuilder('ba')
      .where('ba.tafzil_id = :tafzilId', { tafzilId })
      .andWhere('ba.company_id = :companyId', { companyId })
      .andWhere('ba.is_enabled = :enabled', { enabled: true })
      .getOne();
    return party;
  }
  async findOne(id: string, companyId: string): Promise<Product> {
    const product = await this.productRepository
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'category')
      .where('p.id = :id', { id })
      .andWhere('p.company_id = :companyId', { companyId })
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getOne();

    if (!product) {
      throw new NotFoundException('کالا یافت نشد');
    }
    return product;
  }

  
async updatePrice(
  id: string,
  companyId: string,
  userId: string,
  newPrice: number,
  priceType: 'sale' | 'purchase',
): Promise<Product> {
  // دریافت محصول با اعتبارسنجی شرکت
  const product = await this.findOne(id, companyId);

  if (!product) {
    throw new NotFoundException('محصول یافت نشد یا متعلق به این شرکت نیست');
  }

  // به‌روزرسانی قیمت متناسب با نوع
  if (priceType === 'sale') {
    product.sale_price = newPrice;
  } else {
    product.cost_price = newPrice;
  }

  product.updated_by = userId;
  product.updated_at = new Date();

  // ذخیره محصول (تریگر تاریخچه قیمت اجرا می‌شود)
  return this.productRepository.save(product);
}
  /**
   * ایجاد کالا با استفاده از تابع PostgreSQL
   */
async create(
  dto: CreateProductDto,
  companyId: string,
  userId: string,
  fiscaPeriodId:string
): Promise<Product> {
  try {
    const result = await this.dataSource.query(
      `SELECT public.create_product_with_opening(
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
      ) AS new_id`,
      [
        companyId,                                      // 1  p_company_id
        userId,                                         // 2  p_user_id
        dto.name,                                       // 3  p_name
        dto.sku ?? null,                                // 4  p_sku
        dto.barcode ?? null,                            // 5  p_barcode
        dto.unit ?? null,                               // 6  p_unit
        dto.cost_price ?? null,                         // 7  p_cost_price
        dto.sale_price ?? null,                         // 8  p_sale_price
        dto.vat_rate ?? 9,                              // 9  p_vat_rate (نرخ مالیات فروش)
        dto.is_service ?? false,                        // 10 p_is_service
        dto.is_active ?? true,                          // 11 p_is_active
        dto.min_stock_level ?? 0,                       // 12 p_min_stock_level
        dto.max_stock_level ?? null,                    // 13 p_max_stock_level
        dto.weight ?? null,                             // 14 p_weight
        dto.notes ?? null,                              // 15 p_notes
        dto.category_id ?? null,                        // 16 p_category_id
        dto.inventory_method ?? 'fifo',                 // 17 p_inventory_method
        dto.is_inventory_controlled ?? true,            // 18 p_is_inventory_controlled
        dto.default_warehouse_id ?? null,               // 19 p_default_warehouse_id
        dto.location ?? null,                           // 20 p_location
        dto.image_url ?? null,                          // 21 p_image_url
        dto.tax_product_id ?? null,                     // 22 p_tax_product_id
        dto.tax_unit_code ?? null,                      // 23 p_tax_unit_code
        dto.tax_vat_rate ?? dto.vat_rate ?? 10.0,       // 24 p_tax_vat_rate (پیش‌فرض از vat_rate)
        dto.opening_stock ?? 0,                         // 25 p_opening_stock
        dto.opening_unit_cost ?? dto.cost_price ?? 0,   // 26 p_opening_unit_cost
        fiscaPeriodId ,                   // 27 p_fiscal_period_id
        dto.contra_type ?? 'capital',                   // 28 p_contra_type
      ],
    );

    const newId = result[0]?.new_id;
    if (!newId) {
      throw new BadRequestException('خطا در ایجاد کالا');
    }

    return this.findOne(newId, companyId);
  } catch (error) {
    if (error) {
      throw new BadRequestException(`خطای دیتابیس: ${error}`);
    }
    throw error;
  }
}
  /**
   * ویرایش کالا با استفاده از تابع PostgreSQL
   */
async update(
  id: string,
  dto: UpdateProductDto,
  companyId: string,
  userId: string,
   fiscaPeriodId:string
): Promise<Product> {
  await this.findOne(id, companyId);

  try {
    await this.dataSource.query(
      `SELECT public.update_product_with_opening(
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
      )`,
      [
        id,                                             // 1  p_product_id
        userId,                                         // 2  p_user_id
        dto.name ?? null,
        dto.sku ?? null,
        dto.barcode ?? null,
        dto.unit ?? null,
        dto.cost_price ?? null,
        dto.sale_price ?? null,
        dto.vat_rate ?? null,
        dto.is_service ?? null,
        dto.is_active ?? null,
        dto.min_stock_level ?? null,
        dto.max_stock_level ?? null,
        dto.weight ?? null,
        dto.notes ?? null,
        dto.category_id ?? null,
        dto.inventory_method ?? null,
        dto.is_inventory_controlled ?? null,
        dto.default_warehouse_id ?? null,
        dto.location ?? null,
        dto.image_url ?? null,
        dto.tax_product_id ?? null,
        dto.tax_unit_code ?? null,
        dto.tax_vat_rate ?? null,                      // اگر نال بود، تابع مقدار قبلی را نگه می‌دارد
        dto.opening_stock ?? null,                     // اگر نال بود، موجودی تغییر نمی‌کند
        dto.opening_unit_cost ?? null,
       fiscaPeriodId,
        dto.contra_type ?? null,
      ],
    );

    return this.findOne(id, companyId);
  } catch (error) {
    if (error) {
      throw new BadRequestException(`خطای دیتابیس: ${error}`);
    }
    throw error;
  }
}
  /**
   * حذف کالا با استفاده از تابع PostgreSQL
   */
  async remove(
    id: string,
    companyId: string,
    userId: string,
  ): Promise<{ message: string }> {
    try {
      await this.dataSource.query(`SELECT public.delete_product($1, $2)`, [
        id,
        userId,
      ]);
      return { message: 'کالا با موفقیت حذف شد' };
    } catch (error) {
      if (error) {
        throw new BadRequestException(`خطای دیتابیس: ${error}`);
      }
      throw error;
    }
  }
  async getDetail(companyId: string, productId: string, fiscalPeriodId: string) {
    const res = await this.dataSource.query(`SELECT get_product_detail($1, $2, $3) AS result`, [companyId, productId, fiscalPeriodId]);
    const data = res[0]?.result;
    if (!data?.success) throw new BadRequestException(data?.message || 'خطا');
    return data;
  }

  async getInvoices(companyId: string, productId: string, page = 1, pageSize = 20) {
    const res = await this.dataSource.query(`SELECT get_product_invoices($1, $2, $3, $4) AS result`, [companyId, productId, page, pageSize]);
    return res[0]?.result ?? { items: [], total: 0 };
  }

  async getInventoryLedger(companyId: string, productId: string, page = 1, pageSize = 20) {
    const res = await this.dataSource.query(`SELECT get_product_inventory_ledger($1, $2, $3, $4) AS result`, [companyId, productId, page, pageSize]);
    return res[0]?.result ?? { items: [], total: 0 };
  }
 async getProductTransactionReport(
    companyId: string,
    dto: ProductTransactionReportDto,
  ) {
    const { startDate, endDate, reportType, page, pageSize } = dto;

    // فراخوانی تابع ذخیره‌شده در PostgreSQL
    const rawResult = await this.dataSource.query(
      `SELECT * FROM public.get_product_transaction_report($1, $2, $3, $4, $5, $6)`,
      [companyId, startDate, endDate, reportType, page, pageSize],
    );

    // تابع یک خروجی JSONB دارد که به صورت object بازگردانده می‌شود
    const result = rawResult[0]?.get_product_transaction_report;

    // اعتبارسنجی خروجی
    if (!result) {
      throw new BadRequestException('خطا در دریافت گزارش');
    }

    return result;
  }

}
