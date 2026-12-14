import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  type ApplicationDetailDto,
  type ApplicationDto,
} from './application.mapper';
import {
  type ApplicationListResult,
  ApplicationsService,
} from './applications.service';
import { ListApplicationsQueryDto } from './dto/list-applications-query.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { AdminTokenGuard } from './guards/admin-token.guard';

/**
 * 管理接口（契约 §4–§6）：全部要求请求头 x-admin-token: <ADMIN_TOKEN>；
 * 缺失/错误 → 401。
 */
@Controller('applications')
@UseGuards(AdminTokenGuard)
export class AdminApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  list(@Query() query: ListApplicationsQueryDto): Promise<ApplicationListResult> {
    return this.applicationsService.list(query);
  }

  @Get(':id')
  detail(@Param('id') id: string): Promise<ApplicationDetailDto> {
    return this.applicationsService.detail(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
  ): Promise<ApplicationDto> {
    return this.applicationsService.update(id, dto);
  }
}
