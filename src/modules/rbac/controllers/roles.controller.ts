import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { RolesService } from '../services/roles.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RoleFiltersDto } from '../dto/role-filters.dto';
import { AssignPermissionsDto, AssignPermissionDto } from '../dto/assign-permission.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Roles & Permissions')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  /**
   * ایجاد نقش جدید
   * فقط SUPER_ADMIN می‌تواند نقش ایجاد کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Post()
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'ایجاد نقش جدید' })
  @ApiResponse({ status: 201, description: 'نقش با موفقیت ایجاد شد' })
  create(@Body() createDto: CreateRoleDto, @CurrentUser('id') userId: string) {
    return this.rolesService.create(createDto, userId);
  }

  /**
   * دریافت لیست نقش‌ها با فیلتر
   * SUPER_ADMIN و ADMIN می‌توانند نقش‌ها را مشاهده کنند
   * نیاز به مجوز: rbac:view
   */
  @Get()
  @Roles('SUPER_ADMIN', 'ADMIN')
  @RequirePermissions('rbac:view')
  @ApiOperation({ summary: 'دریافت لیست نقش‌ها' })
  findAll(@Query() filters: RoleFiltersDto) {
    return this.rolesService.findAll(filters);
  }

  /**
   * دریافت یک نقش با شناسه
   * SUPER_ADMIN و ADMIN می‌توانند نقش را مشاهده کنند
   * نیاز به مجوز: rbac:view
   */
  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @RequirePermissions('rbac:view')
  @ApiOperation({ summary: 'دریافت نقش با شناسه' })
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  /**
   * به‌روزرسانی اطلاعات نقش
   * فقط SUPER_ADMIN می‌تواند نقش را ویرایش کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Patch(':id')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'به‌روزرسانی نقش' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateRoleDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.rolesService.update(id, updateDto, userId);
  }

  /**
   * غیرفعال‌سازی نقش (حذف نرم)
   * فقط SUPER_ADMIN می‌تواند نقش را غیرفعال کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Delete(':id')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'غیرفعال‌سازی نقش (حذف نرم)' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.rolesService.remove(id, userId);
  }

  // ----- مدیریت مجوزهای نقش -----

  /**
   * دریافت لیست مجوزهای یک نقش
   * SUPER_ADMIN و ADMIN می‌توانند مجوزهای نقش را مشاهده کنند
   * نیاز به مجوز: rbac:view
   */
  @Get(':id/permissions')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @RequirePermissions('rbac:view')
  @ApiOperation({ summary: 'دریافت مجوزهای یک نقش' })
  getRolePermissions(@Param('id') id: string) {
    return this.rolesService.getRolePermissions(id);
  }

  /**
   * انتساب چند مجوز به نقش (جایگزینی کامل)
   * فقط SUPER_ADMIN می‌تواند مجوزها را مدیریت کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Post(':id/permissions')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'انتساب چند مجوز به نقش' })
  assignPermissions(
    @Param('id') id: string,
    @Body() dto: AssignPermissionsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.rolesService.assignPermissions(id, dto, userId);
  }

  /**
   * انتساب یک مجوز به نقش
   * فقط SUPER_ADMIN می‌تواند مجوز را مدیریت کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Post(':id/permissions/:permissionId')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'انتساب یک مجوز به نقش' })
  assignSinglePermission(
    @Param('id') id: string,
    @Param('permissionId') permissionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.rolesService.assignSinglePermission(id, permissionId, userId);
  }

  /**
   * حذف یک مجوز از نقش
   * فقط SUPER_ADMIN می‌تواند مجوز را حذف کند
   * نیاز به مجوز: rbac:manage-permissions
   */
  @Delete(':id/permissions/:permissionId')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('rbac:manage-permissions')
  @ApiOperation({ summary: 'حذف یک مجوز از نقش' })
  removePermission(
    @Param('id') id: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.rolesService.removePermission(id, permissionId);
  }
}