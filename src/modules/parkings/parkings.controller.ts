import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUser,
} from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard.js';
import {
  listParkingsQuerySchema,
  recommendParkingsQuerySchema,
  updateOccupancySchema,
  type ListParkingsQueryDto,
  type RecommendParkingsQueryDto,
  type UpdateOccupancyDto,
} from './dto/parkings.dto.js';
import { ParkingsService } from './parkings.service.js';

@ApiTags('Parkings')
@Public()
@Controller('parkings')
export class ParkingsController {
  constructor(private readonly parkingsService: ParkingsService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Daftar seluruh lokasi parkir kampus (opsional filter kendaraan)' })
  @ApiQuery({ name: 'vehicleType', required: false, enum: ['motor', 'mobil'] })
  findAll(
    @Query({ schema: listParkingsQuerySchema }) query: ListParkingsQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.parkingsService.findAll(query.vehicleType, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @Get('recommendations')
  @ApiOperation({
    summary: 'Rekomendasi kantong parkir terbaik & alternatif berdasarkan gedung tujuan',
  })
  recommend(
    @Query({ schema: recommendParkingsQuerySchema })
    query: RecommendParkingsQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.parkingsService.recommend(query, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Detail lokasi parkir beserta jarak ke gedung terdekat' })
  findById(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.parkingsService.findById(id, user?.id);
  }

  @Patch(':id/occupancy')
  @ApiOperation({
    summary: 'Update data keterisian slot parkir (endpoint sensor IoT / simulasi)',
  })
  updateOccupancy(
    @Param('id') id: string,
    @Body({ schema: updateOccupancySchema }) dto: UpdateOccupancyDto,
  ) {
    return this.parkingsService.updateOccupancy(id, dto);
  }
}
