import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesService } from './services/roles.service';
import { PermissionsService } from './services/permissions.service';
import { RolesController } from './controllers/roles.controller';
import { PermissionsController } from './controllers/permissions.controller';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { RolePermission } from './entities/role-permission.entity';
import { UserRole } from './entities/user-role.entity';
import { UserRolesController } from './controllers/user-roles.controller';
import { UserRolesService } from './services/user-roles.service';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { Company } from '../companies/company.entity';
import { UserPermission } from './entities/user-permission.entity';
import { UserInvitationController } from './controllers/user-invitation.controller';
import { UserInvitationService } from './services/user-invitation.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission, RolePermission, UserRole,User,Company,UserPermission])],
  controllers: [RolesController, PermissionsController,UserRolesController,UserInvitationController],
  providers: [RolesService, PermissionsService,UserRolesService,UsersService,UserInvitationService],
  exports: [RolesService, PermissionsService,UserRolesService,UserInvitationService],
})
export class RbacModule {}