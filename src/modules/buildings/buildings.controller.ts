import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator.js';
import { BuildingsService } from './buildings.service.js';

@ApiTags('Buildings')
@Public()
@Controller('buildings')
export class BuildingsController {
  constructor(private readonly buildingsService: BuildingsService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar atau cari gedung tujuan di kampus' })
  @ApiQuery({ name: 'q', required: false, description: 'Kata kunci kode/nama gedung' })
  findAll(@Query('q') query?: string) {
    return this.buildingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail gedung berdasarkan ID' })
  findById(@Param('id') id: string) {
    return this.buildingsService.findById(id);
  }
}
