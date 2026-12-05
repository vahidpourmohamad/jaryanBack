import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { ProductCategoriesService } from '../services/product-categories.service';
import { CreateProductCategoryDto } from '../dto/create-product-category.dto';
import { UpdateProductCategoryDto } from '../dto/update-product-category.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Product Categories')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('product-categories')
export class ProductCategoriesController {
  constructor(private readonly categoriesService: ProductCategoriesService) {}

  /**
   * ایجاد دسته‌بندی کالا جدید
   * نیاز به مجوز: category:create
   */
  @Post()
  @RequirePermissions('category:create')
  @ApiOperation({ summary: 'ایجاد دسته‌بندی کالا جدید' })
  @ApiResponse({ status: 201, description: 'دسته‌بندی ایجاد شد' })
  create(
    @Body() createDto: CreateProductCategoryDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.categoriesService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست دسته‌بندی‌ها
   * نیاز به مجوز: category:view
   */
  @Get('getall')
  @RequirePermissions('category:view')
  @ApiOperation({ summary: 'دریافت لیست دسته‌بندی‌ها' })
  @ApiResponse({ status: 200, description: 'لیست دسته‌بندی‌ها' })
  findAll(@CurrentCompany() companyId: string) {
    return this.categoriesService.findAll(companyId);
  }

  /**
   * دریافت درخت سلسله‌مراتبی دسته‌بندی‌ها
   * نیاز به مجوز: category:view
   */
  @Get('tree')
  @RequirePermissions('category:view')
  @ApiOperation({ summary: 'دریافت درخت دسته‌بندی‌ها' })
  @ApiResponse({ status: 200, description: 'درخت دسته‌بندی‌ها' })
  getTree(@CurrentCompany() companyId: string) {
    return this.categoriesService.getTree(companyId);
  }

  /**
   * دریافت دسته‌بندی با شناسه
   * نیاز به مجوز: category:view
   */
  @Get(':id')
  @RequirePermissions('category:view')
  @ApiOperation({ summary: 'دریافت دسته‌بندی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات دسته‌بندی' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.categoriesService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی دسته‌بندی کالا
   * نیاز به مجوز: category:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'INVENTORY_MANAGER')
  @RequirePermissions('category:update')
  @ApiOperation({ summary: 'به‌روزرسانی دسته‌بندی کالا' })
  @ApiResponse({ status: 200, description: 'دسته‌بندی به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateProductCategoryDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.categoriesService.update(id, updateDto, companyId, userId);
  }

  /**
   * غیرفعال‌سازی دسته‌بندی (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: category:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('category:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی دسته‌بندی (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'دسته‌بندی غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.categoriesService.remove(id, companyId, userId);
  }
}