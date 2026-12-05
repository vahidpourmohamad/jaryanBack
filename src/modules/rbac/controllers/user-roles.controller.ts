import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UserRolesService } from '../services/user-roles.service';
import { AssignUserRoleDto, AssignUserRolesBulkDto } from '../dto/assign-user-role.dto';
import { SetUserPermissionsDto } from '../dto/set-user-permissions.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('User Roles & Permissions')
@ApiBearerAuth()
@Controller('user-roles')
export class UserRolesController {
  constructor(private readonly userRolesService: UserRolesService) {}

  @Post('assign')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'انتساب یک نقش به کاربر در شرکت جاری' })
  @ApiResponse({ status: 201, description: 'نقش با موفقیت انتساب یافت' })
  assignRole(
    @Body() dto: AssignUserRoleDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.userRolesService.assignRole(dto, companyId, actorId);
  }

  @Post('assign-bulk')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'انتساب چند نقش به کاربر در شرکت جاری' })
  assignRolesBulk(
    @Body() dto: AssignUserRolesBulkDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.userRolesService.assignRolesBulk(dto, companyId, actorId);
  }

  @Post('custom-permissions')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'تنظیم مجوزهای سفارشی برای کاربر در شرکت جاری' })
  setCustomPermissions(
    @Body() dto: SetUserPermissionsDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.userRolesService.setCustomPermissions(dto, companyId, actorId);
  }

  @Get('my-permissions')
  @ApiOperation({ summary: 'دریافت مجوزهای کاربر جاری در شرکت جاری' })
  getMyPermissions(
    @CurrentUser('id') userId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.userRolesService.getEffectivePermissions(userId, companyId);
  }

  @Get('my-roles')
  @ApiOperation({ summary: 'دریافت نقش‌های کاربر جاری در شرکت جاری' })
  getMyRoles(
    @CurrentUser('id') userId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.userRolesService.getUserRolesInCompany(userId, companyId);
  }

  @Get('user/:userId')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'دریافت نقش‌های یک کاربر (با فیلتر شرکت اختیاری)' })
  findByUser(
    @Param('userId') userId: string,
    @Query('companyId') companyId?: string,
  ) {
    return this.userRolesService.findByUser(userId, companyId);
  }

  @Get('company/:companyId')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'دریافت همه انتساب‌های یک شرکت' })
  findByCompany(@Param('companyId') companyId: string) {
    return this.userRolesService.findByCompany(companyId);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'دریافت یک انتساب با شناسه' })
  findOne(@Param('id') id: string) {
    return this.userRolesService.findOne(id);
  }
 /**
   * دریافت مجوزهای مؤثر یک کاربر در شرکت جاری
   * فقط ADMIN و SUPER_ADMIN می‌توانند مجوزهای دیگران را ببینند
   * نیاز به مجوز: rbac:view
   */
  @Get('effective-permissions/:userId')
@Public()
  @ApiOperation({ summary: 'دریافت مجوزهای مؤثر کاربر در شرکت' })
  @ApiResponse({ status: 200, description: 'آرایه‌ای از کد مجوزها' })
  async getEffectivePermissions(
    @Param('userId') userId: string,
    @CurrentCompany() companyId: string,
  ): Promise<string[]> {
    return this.userRolesService.getEffectivePermissions(userId, companyId);
  }
  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiOperation({ summary: 'حذف نرم انتساب نقش' })
  remove(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.userRolesService.remove(id, actorId);
  }

  @Delete(':id/permanent')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'حذف دائمی انتساب نقش' })
  deletePermanent(@Param('id') id: string) {
    return this.userRolesService.deletePermanent(id);
  }
}