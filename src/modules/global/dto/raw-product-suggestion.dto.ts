// src/modules/global-catalog/dto/raw-product-suggestion.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * پیشنهاد آماده برای پر کردن GlobalProductFormWidget.
 * فیلدها از پیش نرمال‌شده‌اند (وزن → گرم، حجم → میلی‌لیتر و ...).
 */
export class RawProductSuggestionDto {
  @ApiProperty() id: number;
  @ApiProperty() name_original: string;
  @ApiProperty({ required: false }) brand_name: string | null;
  @ApiProperty({ required: false }) product_type: string | null;
  @ApiProperty({ required: false }) flavor: string | null;
  @ApiProperty({ required: false }) fat_percent: number | null;
  @ApiProperty({ required: false }) weight_value: number | null;
  @ApiProperty({ required: false }) weight_unit_code: string | null;
  @ApiProperty({ required: false }) package_count: number | null;
  @ApiProperty({ required: false }) attributes: string | null;
  @ApiProperty({ required: false }) category: string | null;
  @ApiProperty({ required: false }) subcategory: string | null;
  @ApiProperty({ required: false }) barcode: string | null;
  @ApiProperty({ type: [String] }) images: string[];

  /**
   * پیشنهاد نهایی آماده اعمال به فرم محصول گلوبال.
   * اگر از این فیلدها مستقیم استفاده کنید، نیازی به منطق سمت فرانت نیست.
   */
  @ApiProperty() suggestion: {
    name: string;
    brand_name: string | null;
    gs1_barcode: string | null;
    weight_grams: number | null;
    volume_ml: number | null;
    units_per_carton: number | null;
    sub_category: string | null;
    short_description: string | null;
    main_image_url: string | null;
    image_urls: string[];
  };
}