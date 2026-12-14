import { Controller, Get, Query } from '@nestjs/common';
import { MetaQueryDto } from './dto/meta-query.dto';
import {
  type CategoryMetaResult,
  MetaService,
} from './meta.service';

/** 公开接口：GET /meta/categories?site=cn|en（契约 §2） */
@Controller('meta')
export class MetaController {
  constructor(private readonly metaService: MetaService) {}

  @Get('categories')
  listCategories(@Query() query: MetaQueryDto): Promise<CategoryMetaResult> {
    return this.metaService.listCategories(query.site);
  }
}
