// src/modules/global-catalog/services/raw-products.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RawProduct } from '../entities/raw-product.entity';
import { RawProductSuggestionDto } from '../dto/raw-product-suggestion.dto';

/**
 * سرویس lookup در جدول محصولات خام.
 * فقط-خواندنی است و اطلاعات را برای پیشنهاد auto-fill برمی‌گرداند.
 */
@Injectable()
export class RawProductsService {
  private readonly logger = new Logger(RawProductsService.name);

  constructor(
    @InjectRepository(RawProduct)
    private readonly repo: Repository<RawProduct>,
  ) {}

  // ===========================================================================
  // BY BARCODE
  // ===========================================================================
  /**
   * یافتن محصول خام با بارکد.
   *
   * اگر بارکد در چند batch تکرار شده باشد، بهترین را برمی‌گرداند:
   *   ۱. آن که تصویر دارد
   *   ۲. آن که جدیدتر است
   */
  async findByBarcode(barcode: string): Promise<RawProductSuggestionDto | null> {
    const trimmed = barcode?.trim();
    if (!trimmed) return null;

    const rp = await this.repo
      .createQueryBuilder('rp')
      .leftJoinAndSelect('rp.brand', 'brand')
      .leftJoinAndSelect('rp.weight_unit', 'unit')
      .where('rp.barcode = :barcode', { barcode: trimmed })
      .orderBy(
        `CASE WHEN rp.image_1 IS NOT NULL THEN 0 ELSE 1 END`,
        'ASC',
      )
      .addOrderBy('rp.created_at', 'DESC')
      .getOne();

    if (!rp) return null;
    return this.toSuggestion(rp);
  }

  // ===========================================================================
  // SEARCH BY NAME
  // ===========================================================================
  async searchByName(query: string, limit = 20): Promise<RawProductSuggestionDto[]> {
    const trimmed = query?.trim();
    if (!trimmed || trimmed.length < 2) return [];

    const cappedLimit = Math.min(50, Math.max(1, limit));
    const term = `%${trimmed}%`;

    const items = await this.repo
      .createQueryBuilder('rp')
      .leftJoinAndSelect('rp.brand', 'brand')
      .leftJoinAndSelect('rp.weight_unit', 'unit')
      .where(
        '(rp.name_original ILIKE :term OR rp.name_normalized ILIKE :term OR rp.barcode = :exact)',
        { term, exact: trimmed },
      )
      .orderBy(
        `CASE WHEN rp.image_1 IS NOT NULL THEN 0 ELSE 1 END`,
        'ASC',
      )
      .addOrderBy('rp.name_normalized', 'ASC')
      .take(cappedLimit)
      .getMany();

    return items.map((rp) => this.toSuggestion(rp));
  }

  // ===========================================================================
  // MAPPER
  // ===========================================================================
  private toSuggestion(rp: RawProduct): RawProductSuggestionDto {
    const weightValue = this.toNum(rp.weight_value);
    const fatPercent = this.toNum(rp.fat_percent);
    const unitCode = rp.weight_unit?.code ?? null;
    const unitDesc = rp.weight_unit?.description ?? null;

    const { weightGrams, volumeMl } = this.normalizeWeight(
      weightValue,
      unitCode,
      unitDesc,
    );

    const images = [rp.image_1, rp.image_2, rp.image_3]
        .filter((u): u is string => !!u && u.trim().length > 0);

    // شرح کوتاه: نوع + طعم + چربی + ویژگی‌ها
    const descParts: string[] = [];
    if (rp.product_type) descParts.push(rp.product_type);
    if (rp.flavor) descParts.push(`طعم ${rp.flavor}`);
    if (fatPercent != null) descParts.push(`${fatPercent}٪ چربی`);
    if (rp.attributes) descParts.push(rp.attributes);
    const shortDescription = descParts.join(' | ');

    return {
      id: rp.id,
      name_original: rp.name_original,
      brand_name: rp.brand?.name ?? null,
      product_type: rp.product_type,
      flavor: rp.flavor,
      fat_percent: fatPercent,
      weight_value: weightValue,
      weight_unit_code: unitCode,
      package_count: rp.package_count,
      attributes: rp.attributes,
      category: rp.category,
      subcategory: rp.subcategory,
      barcode: rp.barcode,
      images,
      suggestion: {
        name: rp.name_original || rp.name_normalized || 'محصول بدون نام',
        brand_name: rp.brand?.name ?? null,
        gs1_barcode: rp.barcode,
        weight_grams: weightGrams,
        volume_ml: volumeMl,
        units_per_carton: rp.package_count, // نزدیک‌ترین فیلد
        sub_category: rp.subcategory ?? rp.category ?? null,
        short_description: shortDescription.length > 0
            ? shortDescription
            : null,
    main_image_url: images.length > 0 ? images[0] : null,
image_urls: images.length > 1 ? images.slice(1) : [],
      },
    };
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  private toNum(v: string | null | undefined): number | null {
    if (v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  /**
   * تشخیص نوع واحد و تبدیل به گرم/میلی‌لیتر.
   * واحدهای رایج: g, gr, gram, kg, کیلو, ml, l, liter, لیتر.
   */
  private normalizeWeight(
    value: number | null,
    unitCode: string | null,
    unitDesc: string | null,
  ): { weightGrams: number | null; volumeMl: number | null } {
    if (value == null || value <= 0) {
      return { weightGrams: null, volumeMl: null };
    }

    const uc = (unitCode ?? '').toLowerCase().trim();
    const ud = (unitDesc ?? '').toLowerCase().trim();
    const hay = `${uc} ${ud}`;

    const isKg = hay.includes('kg') || hay.includes('کیلو');
    const isGram = !isKg && (
        hay.includes('g') || hay.includes('gr') ||
        hay.includes('gram') || hay.includes('گرم')
    );
    const isLiter = hay.includes('lit') || hay.includes('liter') ||
        hay.includes('litre') || /(^|\s)l(\s|$)/.test(uc) ||
        ud.includes('لیتر');
    const isMl = !isLiter && (
        hay.includes('ml') || ud.includes('میلی لیتر') ||
        ud.includes('میلی‌لیتر')
    );

    if (isKg) {
      return { weightGrams: Math.round(value * 1000), volumeMl: null };
    }
    if (isGram) {
      return { weightGrams: Math.round(value), volumeMl: null };
    }
    if (isLiter) {
      return { weightGrams: null, volumeMl: Math.round(value * 1000) };
    }
    if (isMl) {
      return { weightGrams: null, volumeMl: Math.round(value) };
    }

    // پیش‌فرض: گرم
    return { weightGrams: Math.round(value), volumeMl: null };
  }
}