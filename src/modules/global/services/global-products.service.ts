// src/modules/global-catalog/services/global-products.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager, SelectQueryBuilder, Brackets } from 'typeorm';
import { GlobalProduct } from '../entities/global-product.entity';
import { GlobalProductPriceHistory } from '../entities/global-product-price-history.entity';
import { CreateGlobalProductDto } from '../dto/create-global-product.dto';
import { UpdateGlobalProductDto } from '../dto/update-global-product.dto';
import { GlobalProductFiltersDto } from '../dto/global-product-filters.dto';
import { ChangeProductPriceDto } from '../dto/change-product-price.dto';

/**
 * سرویس مدیریت محصولات گلوبال.
 *
 * تمام عملیات نوشتن (create/update/delete/change-price) داخل تراکنش انجام
 * می‌شوند و قبل از اجرا، context کاربر را از طریق
 * `set_config('app.current_user_id', ...)` در session تنظیم می‌کنیم تا
 * تریگرهای حسابرسی و تاریخچه قیمت کاربر صحیح را ثبت کنند.
 */
@Injectable()
export class GlobalProductsService {
  constructor(
    @InjectRepository(GlobalProduct)
    private readonly productRepo: Repository<GlobalProduct>,
    @InjectRepository(GlobalProductPriceHistory)
    private readonly priceHistoryRepo: Repository<GlobalProductPriceHistory>,
    private readonly dataSource: DataSource,
  ) {}

  // ===========================================================================
  // helper: تنظیم context کاربر در session تراکنش
  // ===========================================================================
  private async setUserContext(
    manager: EntityManager,
    userId?: string,
    priceChangeType?: string,
    priceChangeReason?: string,
  ) {
    if (userId) {
      await manager.query(
        `SELECT set_config('app.current_user_id', $1, true)`,
        [userId],
      );
    }
    if (priceChangeType) {
      await manager.query(
        `SELECT set_config('app.price_change_type', $1, true)`,
        [priceChangeType],
      );
    }
    if (priceChangeReason) {
      await manager.query(
        `SELECT set_config('app.price_change_reason', $1, true)`,
        [priceChangeReason],
      );
    }
  }

  // ===========================================================================
  // CREATE
  // ===========================================================================
  async create(dto: CreateGlobalProductDto, userId: string): Promise<GlobalProduct> {
    // بررسی یکتایی بارکدها (پیش از درج)
    await this.assertBarcodesUnique(dto.gs1_barcode, dto.national_barcode);

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const entity = manager.create(GlobalProduct, {
        gs1_barcode: dto.gs1_barcode ?? null,
        national_barcode: dto.national_barcode ?? null,
        carton_gs1_barcode: dto.carton_gs1_barcode ?? null,
        name: dto.name,
        name_en: dto.name_en ?? null,
        description: dto.description ?? null,
        short_description: dto.short_description ?? null,
        keywords: dto.keywords ?? null,
        manufacturer_code: dto.manufacturer_code ?? null,
        manufacturer_id: dto.manufacturer_id ?? null,
        brand_name: dto.brand_name ?? null,
        category_code: dto.category_code ?? null,
        category_id: dto.category_id ?? null,
        sub_category: dto.sub_category ?? null,
        last_price: dto.last_price ? Number(dto.last_price) : 0,
        main_image_url: dto.main_image_url ?? null,
        image_urls: dto.image_urls ?? [],
        base_unit: dto.base_unit ?? 'piece',
        weight_grams: dto.weight_grams ? Number(dto.weight_grams) : 0,
        volume_ml: dto.volume_ml ? Number(dto.volume_ml) : 0,
        length_mm: dto.length_mm ?? 0,
        width_mm: dto.width_mm ?? 0,
        height_mm: dto.height_mm ?? 0,
        units_per_carton: dto.units_per_carton ?? 1,
        carton_weight_grams: dto.carton_weight_grams
          ? Number(dto.carton_weight_grams)
          : 0,
        packaging_type: dto.packaging_type ?? null,
        shelf_life_days: dto.shelf_life_days ?? null,
        min_shelf_life_at_receipt: dto.min_shelf_life_at_receipt ?? null,
        storage_conditions: dto.storage_conditions ?? 'ambient',
        storage_temp_min_c: dto.storage_temp_min_c ?? null,
        storage_temp_max_c: dto.storage_temp_max_c ?? null,
        is_fresh: dto.is_fresh ?? false,
        is_frozen: dto.is_frozen ?? false,
        is_organic: dto.is_organic ?? false,
        is_halal: dto.is_halal ?? true,
        is_vegan: dto.is_vegan ?? false,
        country_of_origin: dto.country_of_origin ?? 'IR',
        tax_rate: dto.tax_rate ?? '0',
        is_prescription: dto.is_prescription ?? false,
        is_alcoholic: dto.is_alcoholic ?? false,
        is_tobacco: dto.is_tobacco ?? false,
        age_restricted: dto.age_restricted ?? false,
        allergens: dto.allergens ?? [],
        nutrition_facts: dto.nutrition_facts ?? {},
        attributes: dto.attributes ?? {},
        is_verified: false,
        is_enabled: dto.is_enabled ?? true,
        created_by: userId,
      } as GlobalProduct);

      return manager.save(GlobalProduct, entity);
    });
  }

  // ===========================================================================
  // UPDATE
  // ===========================================================================
  async update(
    id: string,
    dto: UpdateGlobalProductDto,
    userId: string,
  ): Promise<GlobalProduct> {
    const existing = await this.findOne(id);

    // اگر بارکد تغییر کرده، یکتایی را بررسی کن
    if (
      dto.gs1_barcode !== undefined ||
      dto.national_barcode !== undefined
    ) {
      await this.assertBarcodesUnique(
        dto.gs1_barcode,
        dto.national_barcode,
        id,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);

      const patch: Partial<GlobalProduct> = {
        updated_by: userId,
      };

      // فقط فیلدهای ارائه‌شده را جایگزین کن
      const scalarKeys: (keyof CreateGlobalProductDto)[] = [
        'gs1_barcode', 'national_barcode', 'carton_gs1_barcode',
        'name', 'name_en', 'description', 'short_description', 'keywords',
        'manufacturer_code', 'manufacturer_id', 'brand_name',
        'category_code', 'category_id', 'sub_category',
        'main_image_url', 'image_urls',
        'base_unit', 'packaging_type', 'storage_conditions',
        'country_of_origin', 'tax_rate',
        'is_fresh', 'is_frozen', 'is_organic', 'is_halal', 'is_vegan',
        'is_prescription', 'is_alcoholic', 'is_tobacco', 'age_restricted',
        'allergens', 'nutrition_facts', 'attributes', 'is_enabled',
        'length_mm', 'width_mm', 'height_mm', 'units_per_carton',
        'shelf_life_days', 'min_shelf_life_at_receipt',
        'storage_temp_min_c', 'storage_temp_max_c',
      ];

      for (const key of scalarKeys) {
        if ((dto as any)[key] !== undefined) {
          (patch as any)[key] = (dto as any)[key];
        }
      }

      // bigint fields
      const bigintFields: (keyof CreateGlobalProductDto)[] = [
        'last_price', 'weight_grams', 'volume_ml', 'carton_weight_grams',
      ];
      for (const key of bigintFields) {
        const v = (dto as any)[key];
        if (v !== undefined && v !== null) {
          (patch as any)[key] = Number(v);
        }
      }

      await manager.update(GlobalProduct, id, patch);
      return manager.findOneOrFail(GlobalProduct, { where: { id } });
    });
  }

  // ===========================================================================
  // CHANGE PRICE (تغییر قیمت با دلیل)
  // ===========================================================================
  async changePrice(
    id: string,
    dto: ChangeProductPriceDto,
    userId: string,
  ): Promise<GlobalProduct> {
    const product = await this.findOne(id);
    const newPrice = Number(dto.new_price);

    if (Number.isNaN(newPrice) || newPrice < 0) {
      throw new BadRequestException('قیمت جدید نامعتبر است');
    }
    if (newPrice === product.last_price) {
      throw new BadRequestException('قیمت جدید با قیمت فعلی یکسان است');
    }

    return this.dataSource.transaction(async (manager) => {
      await this.setUserContext(
        manager,
        userId,
        dto.change_type ?? 'manual',
        dto.change_reason,
      );

      await manager.update(GlobalProduct, id, {
        last_price: newPrice,
        updated_by: userId,
      });

      return manager.findOneOrFail(GlobalProduct, { where: { id } });
    });
  }

  // ===========================================================================
  // FIND ONE
  // ===========================================================================
  async findOne(id: string): Promise<GlobalProduct> {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['manufacturer', 'category'],
    });
    if (!product) {
      throw new NotFoundException('محصول گلوبال یافت نشد');
    }
    return product;
  }

  // ===========================================================================
  // FIND ALL (با فیلتر)
  // ===========================================================================
  async findAll(filters: GlobalProductFiltersDto): Promise<{
    items: GlobalProduct[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.manufacturer', 'm')
      .leftJoinAndSelect('p.category', 'c');

    this.applyFilters(qb, filters);

    const sortBy = filters.sortBy || 'created_at';
    const sortOrder = filters.sortOrder || 'DESC';
    qb.orderBy(`p.${sortBy}`, sortOrder);

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ===========================================================================
  // SEARCH BY BARCODE
  // ===========================================================================
 async searchByBarcode(barcode: string): Promise<GlobalProduct> {
  const trimmed = barcode?.trim();
  if (!trimmed) {
    throw new BadRequestException({
      statusCode: 400,
      code: 'BARCODE_EMPTY',
      message: 'بارکد نمی‌تواند خالی باشد',
    });
  }

  const product = await this.productRepo
    .createQueryBuilder('p')
    .leftJoinAndSelect('p.manufacturer', 'm')
    .leftJoinAndSelect('p.category', 'c')
    .where('p.is_enabled = true')
    .andWhere(
      new Brackets((qb) => {
        qb.where('p.gs1_barcode = :b', { b: trimmed })
          .orWhere('p.national_barcode = :b', { b: trimmed })
          .orWhere('p.carton_gs1_barcode = :b', { b: trimmed });
      }),
    )
    .getOne();

  if (!product) {
    throw new NotFoundException({
      statusCode: 404,
      code: 'PRODUCT_NOT_FOUND',
      message: `محصولی با بارکد «${trimmed}» یافت نشد`,
      barcode: trimmed,
    });
  }

  return product;
}

  // ===========================================================================
  // SEARCH (متنی)
  // ===========================================================================
  async search(
    query: string,
    page = 1,
    limit = 20,
  ): Promise<{ items: GlobalProduct[]; total: number; page: number; limit: number }> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.manufacturer', 'm')
      .leftJoinAndSelect('p.category', 'c')
      .where('p.is_enabled = true');

    if (query && query.trim()) {
      const term = `%${query.trim()}%`;
      qb.andWhere(
        `(p.name ILIKE :term OR p.name_en ILIKE :term OR p.brand_name ILIKE :term OR p.short_description ILIKE :term)`,
        { term },
      );
    }

    qb.orderBy('p.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  // ===========================================================================
  // PRICE HISTORY
  // ===========================================================================
  async getPriceHistory(
    productId: string,
    page = 1,
    limit = 50,
  ): Promise<{
    items: GlobalProductPriceHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // بررسی وجود محصول
    await this.findOne(productId);

    const [items, total] = await this.priceHistoryRepo.findAndCount({
      where: { global_product_id: productId },
      order: { changed_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ===========================================================================
  // SOFT DELETE
  // ===========================================================================
  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    await this.findOne(id);

    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalProduct, id, {
        is_enabled: false,
        updated_by: userId,
      });
    });

    return { success: true };
  }

  // ===========================================================================
  // RESTORE
  // ===========================================================================
  async restore(id: string, userId: string): Promise<GlobalProduct> {
    await this.dataSource.transaction(async (manager) => {
      await this.setUserContext(manager, userId);
      await manager.update(GlobalProduct, id, {
        is_enabled: true,
        updated_by: userId,
      });
    });
    return this.findOne(id);
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  private async assertBarcodesUnique(
    gs1?: string,
    national?: string,
    excludeId?: string,
  ) {
    if (gs1) {
      const qb = this.productRepo
        .createQueryBuilder('p')
        .where('p.gs1_barcode = :b', { b: gs1 });
      if (excludeId) qb.andWhere('p.id <> :id', { id: excludeId });
      if (await qb.getExists()) {
        throw new ConflictException(`بارکد GS1 «${gs1}» قبلاً استفاده شده است`);
      }
    }
    if (national) {
      const qb = this.productRepo
        .createQueryBuilder('p')
        .where('p.national_barcode = :b', { b: national });
      if (excludeId) qb.andWhere('p.id <> :id', { id: excludeId });
      if (await qb.getExists()) {
        throw new ConflictException(`بارکد ملی «${national}» قبلاً استفاده شده است`);
      }
    }
  }

  private applyFilters(
    qb: SelectQueryBuilder<GlobalProduct>,
    f: GlobalProductFiltersDto,
  ) {
    if (f.search && f.search.trim()) {
      const term = `%${f.search.trim()}%`;
      qb.andWhere(
        `(p.name ILIKE :term OR p.name_en ILIKE :term OR p.brand_name ILIKE :term OR p.gs1_barcode = :exact OR p.national_barcode = :exact)`,
        { term, exact: f.search.trim() },
      );
    }
    if (f.category_code) {
      qb.andWhere('p.category_code = :cc', { cc: f.category_code });
    }
    if (f.manufacturer_code) {
      qb.andWhere('p.manufacturer_code = :mc', { mc: f.manufacturer_code });
    }
    if (f.is_fresh !== undefined) qb.andWhere('p.is_fresh = :v', { v: f.is_fresh });
    if (f.is_organic !== undefined) qb.andWhere('p.is_organic = :v', { v: f.is_organic });
    if (f.is_verified !== undefined) qb.andWhere('p.is_verified = :v', { v: f.is_verified });
    if (f.is_enabled !== undefined) qb.andWhere('p.is_enabled = :v', { v: f.is_enabled });
    if (f.storage_conditions) {
      qb.andWhere('p.storage_conditions = :sc', { sc: f.storage_conditions });
    }
    if (f.base_unit) {
      qb.andWhere('p.base_unit = :bu', { bu: f.base_unit });
    }
    if (f.price_from) {
      qb.andWhere('p.last_price >= :pf', { pf: Number(f.price_from) });
    }
    if (f.price_to) {
      qb.andWhere('p.last_price <= :pt', { pt: Number(f.price_to) });
    }
  }
}