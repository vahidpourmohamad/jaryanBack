import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiConsumes,
  ApiResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateEmployeeDto } from '../dto/create-employee.dto';
import { UpdateEmployeeDto } from '../dto/update-employee.dto';
import { UploadDocumentDto } from '../dto/upload-document.dto';
import { EmployeeQueryDto } from '../dto/employee-filters.dto';
import { EmployeeService } from '../services/employees.service';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Employees')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  /**
   * جستجو و فیلتر کارمندان
   * نیاز به مجوز: payroll:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT', 'HR')
  @RequirePermissions('payroll:view')
  @ApiOperation({ summary: 'جستجو و فیلتر کارمندان' })
  @ApiResponse({ status: 200, description: 'لیست کارمندان' })
  async filter(
    @CurrentCompany() companyId: string,
    @Body() query: EmployeeQueryDto,
  ) {
    return this.employeeService.findAll(companyId, query);
  }

  /**
   * ایجاد کارمند جدید
   * نیاز به مجوز: payroll:create
   */
  @Post()
  @Roles('ADMIN', 'HR')
  @RequirePermissions('payroll:create')
  @ApiOperation({ summary: 'ایجاد کارمند جدید' })
  @ApiResponse({ status: 201, description: 'کارمند ایجاد شد' })
  create(
    @Body() dto: CreateEmployeeDto,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.create(dto, companyId);
  }

  /**
   * دریافت اطلاعات یک کارمند
   * نیاز به مجوز: payroll:view
   */
  @Get(':id')
  @Roles('ADMIN', 'ACCOUNTANT', 'HR')
  @RequirePermissions('payroll:view')
  @ApiOperation({ summary: 'دریافت اطلاعات یک کارمند' })
  @ApiResponse({ status: 200, description: 'اطلاعات کارمند' })
  findOne(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.findOne(id, companyId);
  }

  /**
   * ویرایش اطلاعات کارمند
   * نیاز به مجوز: payroll:update
   */
  @Put(':id')
  @Roles('ADMIN', 'HR')
  @RequirePermissions('payroll:update')
  @ApiOperation({ summary: 'ویرایش اطلاعات کارمند' })
  @ApiResponse({ status: 200, description: 'کارمند ویرایش شد' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.update(id, dto, companyId);
  }

  /**
   * حذف کارمند
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: payroll:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('payroll:delete')
  @ApiOperation({ summary: 'حذف کارمند' })
  @ApiResponse({ status: 200, description: 'کارمند حذف شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.remove(id, companyId);
  }

  /**
   * آپلود سند برای کارمند
   * نیاز به مجوز: payroll:update
   */
  @Post(':id/documents')
  @Roles('ADMIN', 'HR')
  @RequirePermissions('payroll:update')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'آپلود سند برای کارمند' })
  @ApiResponse({ status: 201, description: 'سند آپلود شد' })
  uploadDocument(
    @Param('id') employeeId: string,
    @Body() dto: UploadDocumentDto,
    @UploadedFile() file: any,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.uploadDocument(employeeId, dto, file, companyId);
  }

  /**
   * دریافت لیست اسناد کارمند
   * نیاز به مجوز: payroll:view
   */
  @Get(':id/documents')
  @Roles('ADMIN', 'ACCOUNTANT', 'HR')
  @RequirePermissions('payroll:view')
  @ApiOperation({ summary: 'لیست اسناد کارمند' })
  @ApiResponse({ status: 200, description: 'لیست اسناد' })
  getDocuments(
    @Param('id') employeeId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.getDocuments(employeeId, companyId);
  }

  /**
   * حذف یک سند کارمند
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: payroll:delete
   */
  @Delete(':id/documents/:docId')
  @Roles('ADMIN')
  @RequirePermissions('payroll:delete')
  @ApiOperation({ summary: 'حذف یک سند کارمند' })
  @ApiResponse({ status: 200, description: 'سند حذف شد' })
  deleteDocument(
    @Param('id') employeeId: string,
    @Param('docId') docId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.employeeService.deleteDocument(docId, employeeId, companyId);
  }
}