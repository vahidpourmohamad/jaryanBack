import { Controller, Get, Post, Body, Param, Delete, Query, Res } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { AuditLogsService } from '../services/audit-logs.service';
import { AuditFiltersDto } from '../dto/audit-filters.dto';
import { AuditStatisticsDto } from '../dto/audit-statistics.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get all audit logs with filters' })
  findAll(@Query() filters: AuditFiltersDto) {
    return this.auditLogsService.findAll(filters);
  }

  @Get('statistics')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get audit statistics' })
  getStatistics(@Query() filters: AuditStatisticsDto) {
    return this.auditLogsService.getStatistics(filters);
  }

  @Get('timeline')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get activity timeline' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  getTimeline(@Query('days') days?: string) {
    return this.auditLogsService.getActivityTimeline(days ? parseInt(days) : 30);
  }

  @Get('table/:tableName/recent')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get recent changes for a table' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getRecentChanges(
    @Param('tableName') tableName: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditLogsService.getRecentChanges(tableName, limit ? parseInt(limit) : 20);
  }

  @Get('table/:tableName/summary')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get activity summary for a table' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  getTableSummary(
    @Param('tableName') tableName: string,
    @Query('days') days?: string,
  ) {
    return this.auditLogsService.getTableActivitySummary(tableName, days ? parseInt(days) : 30);
  }

  @Get('record/:tableName/:recordId')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get audit history for a specific record' })
  getRecordHistory(
    @Param('tableName') tableName: string,
    @Param('recordId') recordId: string,
  ) {
    return this.auditLogsService.getRecordHistory(tableName, recordId);
  }

  @Get('user/:userId')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get audit logs by user' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findByUser(
    @Param('userId') userId: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditLogsService.findByUser(userId, limit ? parseInt(limit) : 100);
  }

  @Get('user/:userId/summary')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get user activity summary' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  getUserSummary(
    @Param('userId') userId: string,
    @Query('days') days?: string,
  ) {
    return this.auditLogsService.getUserActivitySummary(userId, days ? parseInt(days) : 30);
  }

  @Get('export')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Export audit logs' })
  async exportLogs(@Query() filters: AuditFiltersDto, @Res() res: Response) {
    const logs = await this.auditLogsService.exportLogs(filters);
    
    // Convert to CSV
    const csv = this.convertToCSV(logs);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=audit-logs-${new Date().toISOString()}.csv`);
    res.send(csv);
  }

  @Get(':id')
  @Roles('ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Get audit log by id' })
  findOne(@Param('id') id: string) {
    return this.auditLogsService.findOne(id);
  }

  @Post('cleanup')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Clean up old audit logs' })
  @ApiQuery({ name: 'daysToKeep', required: false, type: Number })
  cleanup(@Query('daysToKeep') daysToKeep?: string) {
    return this.auditLogsService.cleanupOldLogs(daysToKeep ? parseInt(daysToKeep) : 90);
  }

  private convertToCSV(logs: any[]): string {
    if (!logs.length) return '';
    
    const headers = ['id', 'table_name', 'record_id', 'action', 'changed_by', 'changed_at', 'ip_address', 'user_agent'];
    const rows = logs.map(log => 
      headers.map(header => {
        let value = log[header];
        if (typeof value === 'object') {
          value = JSON.stringify(value).replace(/,/g, ';');
        }
        return `"${value || ''}"`;
      }).join(',')
    );
    
    return [headers.join(','), ...rows].join('\n');
  }
}