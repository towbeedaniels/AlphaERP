import {
  Controller, Get, Post, Put, Body, Param, Query, Headers,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';

@ApiTags('Assets')
@Controller({ path: 'assets', version: '1' })
export class AssetsController {
  constructor(private readonly service: AssetsService) {}

  @Post()
  @ApiOperation({ summary: 'Create an asset' })
  create(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: CreateAssetDto) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List assets' })
  findAll(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get asset by ID' })
  findOne(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update asset' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAssetDto,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Get(':id/hierarchy')
  @ApiOperation({ summary: 'Get asset hierarchy' })
  getHierarchy(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getHierarchy(tenantId, id);
  }
}
