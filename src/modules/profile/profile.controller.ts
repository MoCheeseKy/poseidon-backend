import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUser,
} from '../../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import {
  createVehicleSchema,
  updateNotificationPrefsSchema,
  updateProfileSchema,
  updateVehicleSchema,
  type CreateVehicleDto,
  type UpdateNotificationPrefsDto,
  type UpdateProfileDto,
  type UpdateVehicleDto,
} from './dto/profile.dto.js';
import { ProfileService } from './profile.service.js';

@ApiTags('Profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({
    summary: 'Ambil profil lengkap, kendaraan, favorit, dan preferensi notifikasi',
  })
  getProfile(@CurrentUser() user: AuthUser) {
    return this.profileService.getFullProfile(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Perbarui profil mahasiswa' })
  updateProfile(
    @CurrentUser() user: AuthUser,
    @Body({ schema: updateProfileSchema }) dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(user.id, dto);
  }

  @Get('vehicles')
  @ApiOperation({ summary: 'Daftar kendaraan terdaftar milik pengguna' })
  listVehicles(@CurrentUser() user: AuthUser) {
    return this.profileService.listVehicles(user.id);
  }

  @Post('vehicles')
  @ApiOperation({ summary: 'Tambah kendaraan baru' })
  addVehicle(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createVehicleSchema }) dto: CreateVehicleDto,
  ) {
    return this.profileService.addVehicle(user.id, dto);
  }

  @Patch('vehicles/:id')
  @ApiOperation({ summary: 'Perbarui data kendaraan terdaftar' })
  updateVehicle(
    @CurrentUser() user: AuthUser,
    @Param('id') vehicleId: string,
    @Body({ schema: updateVehicleSchema }) dto: UpdateVehicleDto,
  ) {
    return this.profileService.updateVehicle(user.id, vehicleId, dto);
  }

  @Patch('vehicles/:id/primary')
  @ApiOperation({ summary: 'Jadikan kendaraan sebagai kendaraan utama' })
  setPrimaryVehicle(
    @CurrentUser() user: AuthUser,
    @Param('id') vehicleId: string,
  ) {
    return this.profileService.setPrimaryVehicle(user.id, vehicleId);
  }

  @Delete('vehicles/:id')
  @ApiOperation({ summary: 'Hapus kendaraan terdaftar' })
  removeVehicle(
    @CurrentUser() user: AuthUser,
    @Param('id') vehicleId: string,
  ) {
    return this.profileService.removeVehicle(user.id, vehicleId);
  }

  @Get('favorites')
  @ApiOperation({ summary: 'Ambil daftar lokasi parkir favorit pengguna' })
  getFavorites(@CurrentUser() user: AuthUser) {
    return this.profileService.getFavoriteParkings(user.id);
  }

  @Post('favorites/:parkingId/toggle')
  @ApiOperation({ summary: 'Toggle simpan/hapus lokasi parkir favorit' })
  toggleFavorite(
    @CurrentUser() user: AuthUser,
    @Param('parkingId') parkingId: string,
  ) {
    return this.profileService.toggleFavoriteParking(user.id, parkingId);
  }

  @Patch('notification-preferences')
  @ApiOperation({ summary: 'Perbarui pengaturan notifikasi pengguna' })
  updateNotificationPrefs(
    @CurrentUser() user: AuthUser,
    @Body({ schema: updateNotificationPrefsSchema })
    dto: UpdateNotificationPrefsDto,
  ) {
    return this.profileService.updateNotificationPreferences(user.id, dto);
  }
}
