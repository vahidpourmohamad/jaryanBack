import { IsString, IsOptional, IsNumber, IsIn, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QuickSetupRollingDto {
  @ApiPropertyOptional({
    enum: ['balanced', 'near_expiry', 'slow_movers', 'high_margin', 'bestsellers'],
    default: 'balanced',
    description: 'پریست آماده. balanced=متعادل، near_expiry=نزدیک انقضا، slow_movers=راکد، high_margin=سود بالا، bestsellers=پرفروش',
  })
  @IsOptional()
  @IsString()
  @IsIn(['balanced', 'near_expiry', 'slow_movers', 'high_margin', 'bestsellers'])
  preset?: string;

  @ApiPropertyOptional({ description: 'درصد بودجه از فروش (مثلاً 3 = ۳٪)', minimum: 0, maximum:100 })
  @IsOptional()
  @IsNumber()
  @Min(0) @Max(100)
  budget_percent?: number;

  @ApiPropertyOptional({ description: 'حداقل تعداد کالای تخفیف‌دار (برای ویترین)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  min_products?: number;
}