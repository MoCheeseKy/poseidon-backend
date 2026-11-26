import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import {
  CurrentUser,
  type AuthUser,
} from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard.js';
import { StorageService } from '../storage/storage.service.js';
import {
  createReportSchema,
  updateReportStatusSchema,
  type CreateReportDto,
  type UpdateReportStatusDto,
} from './dto/reports.dto.js';
import { ReportsService } from './reports.service.js';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly storageService: StorageService,
  ) {}

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Daftar riwayat laporan kendala parkir' })
  @ApiQuery({ name: 'mine', required: false, type: Boolean })
  findAll(@Query('mine') mine?: string, @CurrentUser() user?: AuthUser) {
    return this.reportsService.findAll(user?.id, mine === 'true');
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Detail laporan kendala parkir berdasarkan ID' })
  findById(@Param('id') id: string) {
    return this.reportsService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('upload-photo')
  @ApiOperation({ summary: 'Unggah foto bukti laporan ke S3 Neon Storage' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        photo: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadPhoto(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File foto bukti wajib dilampirkan.');
    }
    return this.storageService.uploadReportImage(file);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({
    summary: 'Buat laporan kendala parkir baru (opsional foto multipart)',
  })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createReportSchema }) dto: CreateReportDto,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    return this.reportsService.create(user.id, dto, photo);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id/status')
  @ApiOperation({ summary: 'Perbarui status tindak lanjut laporan parkir' })
  updateStatus(
    @Param('id') id: string,
    @Body({ schema: updateReportStatusSchema }) dto: UpdateReportStatusDto,
  ) {
    return this.reportsService.updateStatus(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Batalkan / hapus laporan kendala parkir' })
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.reportsService.remove(id, user.id, user.role);
  }
}
