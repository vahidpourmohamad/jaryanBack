// src/modules/rbac/controllers/user-invitation.controller.ts
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { UserInvitationService } from '../services/user-invitation.service';
import { InviteUserDto } from '../dto/invite-user.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('User Invitation')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('user-invitations')
export class UserInvitationController {
  constructor(private readonly userInvitationService: UserInvitationService) {}

  /**
   * دعوت کاربر جدید به شرکت
   * نیاز به مجوز: rbac:assign-role
   */
  @Post('invite')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @RequirePermissions('rbac:assign-role')
  @ApiOperation({ summary: 'دعوت کاربر جدید به شرکت' })
  @ApiResponse({ status: 201, description: 'کاربر با موفقیت دعوت شد' })
  async inviteUser(
    @Body() inviteDto: InviteUserDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') actorId: string,
  ) {
    return this.userInvitationService.inviteUser(
      inviteDto,
      companyId,
      actorId,
    );
  }

  /**
   * دریافت لیست کاربران شرکت
   * نیاز به مجوز: rbac:view
   */
  @Get('company-users')
  @Public()
  // @Roles('SUPER_ADMIN', 'ADMIN')
  // @RequirePermissions('rbac:view')
  @ApiOperation({ summary: 'دریافت لیست کاربران شرکت' })
  async getCompanyUsers(@CurrentCompany() companyId: string) {
    return this.userInvitationService.getCompanyUsers(companyId);
  }

  /**
   * حذف کاربر از شرکت (غیرفعال‌سازی)
   * نیاز به مجوز: rbac:assign-role
   */
  @Delete('remove-user/:userId')
  @Roles('SUPER_ADMIN', 'ADMIN')
  @RequirePermissions('rbac:assign-role')
  @ApiOperation({ summary: 'حذف کاربر از شرکت' })
  async removeUserFromCompany(
    @Param('userId', ParseUUIDPipe) userId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') actorId: string,
  ) {
    await this.userInvitationService.removeUserFromCompany(
      userId,
      companyId,
      actorId,
    );
    return { message: 'کاربر از شرکت حذف شد' };
  }
}