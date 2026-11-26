import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema/index.js';
import type {
  BusyTimeSlotJson,
  OccupancyBarDataJson,
} from './schema/analytics.schema.js';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch {
    // Ignore if .env is not present and env vars are already set
  }
}

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DIRECT_URL or DATABASE_URL must be defined');
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const db = drizzle(pool, { schema });

export async function runSeed(): Promise<void> {
  console.log('Seeding Poseidon NeonDB database...');

  // 1. Seed 11 Campus Buildings (from MockBuildingData)
  const buildingRows: (typeof schema.buildings.$inferInsert)[] = [
    {
      id: 'tult',
      name: 'Gedung TULT',
      code: 'TULT',
      area: 'Telkom University Landmark Tower',
      latitude: -6.96925,
      longitude: 107.62885,
      entranceLatitude: -6.96951,
      entranceLongitude: 107.62892,
    },
    {
      id: 'gku',
      name: 'Gedung Kuliah Umum (GKU)',
      code: 'GKU',
      area: 'Gedung Tokong Nanas',
      latitude: -6.97305,
      longitude: 107.62995,
      entranceLatitude: -6.97262,
      entranceLongitude: 107.62982,
    },
    {
      id: 'fit',
      name: 'Gedung Selaru (FIT)',
      code: 'FIT',
      area: 'Fakultas Ilmu Terapan',
      latitude: -6.97278,
      longitude: 107.63235,
      entranceLatitude: -6.97249,
      entranceLongitude: 107.63191,
    },
    {
      id: 'feb',
      name: 'Gedung Miossu (FEB)',
      code: 'FEB',
      area: 'Fakultas Ekonomi dan Bisnis',
      latitude: -6.97148,
      longitude: 107.63205,
      entranceLatitude: -6.97132,
      entranceLongitude: 107.63182,
    },
    {
      id: 'rektorat',
      name: 'Gedung Rektorat',
      code: 'REKTORAT',
      area: 'Gedung Bangkit Telkom University',
      latitude: -6.97542,
      longitude: 107.63068,
      entranceLatitude: -6.97558,
      entranceLongitude: 107.63051,
    },
    {
      id: 'cacuk',
      name: 'Gedung Cacuk Sudarijanto',
      code: 'CACUK',
      area: 'Fakultas Rekayasa Industri (FRI)',
      latitude: -6.97435,
      longitude: 107.63195,
      entranceLatitude: -6.97449,
      entranceLongitude: 107.63176,
    },
    {
      id: 'fks',
      name: 'Gedung Kawung (FKS)',
      code: 'FKS',
      area: 'Fakultas Komunikasi dan Ilmu Sosial',
      latitude: -6.97252,
      longitude: 107.63345,
      entranceLatitude: -6.97244,
      entranceLongitude: 107.63326,
    },
    {
      id: 'damar',
      name: 'Gedung Damar',
      code: 'DAMAR',
      area: 'Open Library & Ruang Kuliah Umum',
      latitude: -6.97495,
      longitude: 107.63012,
      entranceLatitude: -6.97509,
      entranceLongitude: 107.63002,
    },
    {
      id: 'btp',
      name: 'Bandung Techno Park',
      code: 'BTP',
      area: 'Kawasan Riset & Inovasi BTP',
      latitude: -6.97032,
      longitude: 107.63115,
      entranceLatitude: -6.97041,
      entranceLongitude: 107.63092,
    },
    {
      id: 'tuch',
      name: 'Gedung TUCH',
      code: 'TUCH',
      area: 'Telkom University Convention Hall',
      latitude: -6.97082,
      longitude: 107.63152,
      entranceLatitude: -6.97095,
      entranceLongitude: 107.63139,
    },
    {
      id: 'msu',
      name: 'Masjid Syamsul Ulum',
      code: 'MSU',
      area: 'Masjid Kampus & Student Center',
      latitude: -6.97605,
      longitude: 107.63242,
      entranceLatitude: -6.97614,
      entranceLongitude: 107.63223,
    },
  ];

  for (const building of buildingRows) {
    await db
      .insert(schema.buildings)
      .values(building)
      .onConflictDoUpdate({
        target: schema.buildings.id,
        set: {
          name: building.name,
          code: building.code,
          area: building.area,
          latitude: building.latitude,
          longitude: building.longitude,
          entranceLatitude: building.entranceLatitude,
          entranceLongitude: building.entranceLongitude,
        },
      });
  }

  // 2. Seed 18 Parking Locations (from MockParkingData)
  const parkingRows: (typeof schema.parkingLocations.$inferInsert)[] = [
    // Motor (9)
    {
      id: 'gku_motor',
      name: 'Parkiran GKU (Motor)',
      mapName: 'GKU',
      subArea: 'Kawasan Gedung Kuliah Umum (Tokong Nanas)',
      gateInfo: 'Masuk Dari Gate Barat',
      vehicleType: 'motor',
      availableSlots: 46,
      occupiedSlots: 154,
      totalSlots: 200,
      status: 'available',
      latitude: -6.971657,
      longitude: 107.629751,
    },
    {
      id: 'tult_motor',
      name: 'Parkiran TULT (Motor)',
      mapName: 'TULT',
      subArea: 'Kawasan Fakultas Informatika (FIF) & Fakultas Kedokteran (FK)',
      gateInfo: 'Masuk Dari Gate 1',
      vehicleType: 'motor',
      availableSlots: 84,
      occupiedSlots: 166,
      totalSlots: 250,
      status: 'available',
      latitude: -6.969603,
      longitude: 107.629208,
    },
    {
      id: 'asrama_putra_motor',
      name: 'Parkiran Asrama Putra (Motor)',
      mapName: 'Asrama Putra',
      subArea: 'Kawasan Asrama Putra Telkom University',
      gateInfo: 'Masuk Dari Akses Asrama',
      vehicleType: 'motor',
      availableSlots: 62,
      occupiedSlots: 118,
      totalSlots: 180,
      status: 'available',
      latitude: -6.970072,
      longitude: 107.627462,
    },
    {
      id: 'tj_mart_motor',
      name: 'Parkiran TJ Mart (Motor)',
      mapName: 'TJ Mart',
      subArea: 'Area TJ Mart & Kantin Asrama',
      gateInfo: 'Masuk Dari Gate Barat',
      vehicleType: 'motor',
      availableSlots: 14,
      occupiedSlots: 86,
      totalSlots: 100,
      status: 'warning',
      latitude: -6.971123,
      longitude: 107.628762,
    },
    {
      id: 'msu_motor',
      name: 'Parkiran MSU (Motor)',
      mapName: 'MSU',
      subArea: 'Kawasan Masjid Syamsul Ulum & Student Center',
      gateInfo: 'Masuk Dari Gate Utama (Gate 1)',
      vehicleType: 'motor',
      availableSlots: 28,
      occupiedSlots: 112,
      totalSlots: 140,
      status: 'available',
      latitude: -6.97622,
      longitude: 107.632143,
    },
    {
      id: 'fit_motor',
      name: 'Parkiran FIT (Motor)',
      mapName: 'FIT',
      subArea: 'Kawasan Fakultas Ilmu Terapan (Selaru)',
      gateInfo: 'Masuk Dari Gate Utama FIT',
      vehicleType: 'motor',
      availableSlots: 52,
      occupiedSlots: 108,
      totalSlots: 160,
      status: 'available',
      latitude: -6.972555,
      longitude: 107.632042,
    },
    {
      id: 'fks_motor',
      name: 'Parkiran FKS (Motor)',
      mapName: 'FKS',
      subArea: 'Kawasan Fakultas Komunikasi dan Ilmu Sosial',
      gateInfo: 'Masuk Dari Gate Timur',
      vehicleType: 'motor',
      availableSlots: 0,
      occupiedSlots: 120,
      totalSlots: 120,
      status: 'full',
      customStatusText: 'Penuh',
      latitude: -6.972404,
      longitude: 107.633192,
    },
    {
      id: 'feb_motor',
      name: 'Parkiran FEB (Motor)',
      mapName: 'FEB',
      subArea: 'Kawasan Fakultas Ekonomi dan Bisnis (FEB)',
      gateInfo: 'Masuk Dari Gate Utara',
      vehicleType: 'motor',
      availableSlots: 18,
      occupiedSlots: 132,
      totalSlots: 150,
      status: 'warning',
      latitude: -6.971208,
      longitude: 107.6317,
    },
    {
      id: 'btp_motor',
      name: 'Parkiran BTP (Motor)',
      mapName: 'BTP',
      subArea: 'Kawasan Bandung Techno Park (BTP)',
      gateInfo: 'Masuk Dari Gate BTP',
      vehicleType: 'motor',
      availableSlots: 55,
      occupiedSlots: 95,
      totalSlots: 150,
      status: 'available',
      latitude: -6.970146,
      longitude: 107.630744,
    },
    // Mobil (9)
    {
      id: 'gku_mobil',
      name: 'Parkiran GKU (Mobil)',
      mapName: 'GKU',
      subArea: 'Kawasan Gedung Kuliah Umum (Tokong Nanas)',
      gateInfo: 'Masuk Dari Gate Barat',
      vehicleType: 'mobil',
      availableSlots: 12,
      occupiedSlots: 78,
      totalSlots: 90,
      status: 'warning',
      latitude: -6.972302,
      longitude: 107.629696,
    },
    {
      id: 'tult_mobil',
      name: 'Parkiran TULT (Mobil)',
      mapName: 'TULT',
      subArea: 'Kawasan Telkom University Landmark Tower',
      gateInfo: 'Masuk Dari Gate 1',
      vehicleType: 'mobil',
      availableSlots: 34,
      occupiedSlots: 86,
      totalSlots: 120,
      status: 'available',
      latitude: -6.969427,
      longitude: 107.628468,
    },
    {
      id: 'tuch_mobil',
      name: 'Parkiran TUCH (Mobil)',
      mapName: 'TUCH',
      subArea: 'Kawasan Telkom University Convention Hall',
      gateInfo: 'Masuk Dari Gate Utara',
      vehicleType: 'mobil',
      availableSlots: 45,
      occupiedSlots: 65,
      totalSlots: 110,
      status: 'available',
      latitude: -6.971005,
      longitude: 107.631325,
    },
    {
      id: 'cacuk_mobil',
      name: 'Parkiran Cacuk (Mobil)',
      mapName: 'Cacuk',
      subArea: 'Kawasan Fakultas Rekayasa Industri (FRI)',
      gateInfo: 'Masuk Dari Gate Utama (Gate 1)',
      vehicleType: 'mobil',
      availableSlots: 42,
      occupiedSlots: 58,
      totalSlots: 100,
      status: 'available',
      latitude: -6.9746,
      longitude: 107.631629,
    },
    {
      id: 'fit_mobil',
      name: 'Parkiran FIT (Mobil)',
      mapName: 'FIT',
      subArea: 'Kawasan Fakultas Ilmu Terapan (FIT)',
      gateInfo: 'Masuk Dari Gate Utama FIT',
      vehicleType: 'mobil',
      availableSlots: 8,
      occupiedSlots: 52,
      totalSlots: 60,
      status: 'warning',
      latitude: -6.972073,
      longitude: 107.631579,
    },
    {
      id: 'btp_mobil',
      name: 'Parkiran BTP (Mobil)',
      mapName: 'BTP',
      subArea: 'Kawasan Bandung Techno Park (BTP)',
      gateInfo: 'Masuk Dari Gate BTP',
      vehicleType: 'mobil',
      availableSlots: 29,
      occupiedSlots: 51,
      totalSlots: 80,
      status: 'available',
      latitude: -6.970586,
      longitude: 107.630887,
    },
    {
      id: 'penambulai_mobil',
      name: 'Parkiran Penambulai (Mobil)',
      mapName: 'Penambulai',
      subArea: 'Kawasan Gedung Penambulai & Rektorat',
      gateInfo: 'Masuk Dari Gate Selatan',
      vehicleType: 'mobil',
      availableSlots: 16,
      occupiedSlots: 44,
      totalSlots: 60,
      status: 'available',
      latitude: -6.975767,
      longitude: 107.63029,
    },
    {
      id: 'damar_mobil',
      name: 'Parkiran Gedung Damar (Mobil)',
      mapName: 'Damar',
      subArea: 'Kawasan Gedung Damar & Open Library',
      gateInfo: 'Masuk Dari Gate Selatan',
      vehicleType: 'mobil',
      availableSlots: 0,
      occupiedSlots: 65,
      totalSlots: 65,
      status: 'full',
      customStatusText: 'Penuh',
      latitude: -6.975159,
      longitude: 107.629929,
    },
    {
      id: 'gedung_ef_mobil',
      name: 'Parkiran Gedung E & F (Mobil)',
      mapName: 'Gedung E & F',
      subArea: 'Kawasan Gedung Kuliah E & F',
      gateInfo: 'Masuk Dari Gate Selatan (Gate 3)',
      vehicleType: 'mobil',
      availableSlots: 19,
      occupiedSlots: 51,
      totalSlots: 70,
      status: 'available',
      latitude: -6.976591,
      longitude: 107.630792,
    },
  ];

  for (const parking of parkingRows) {
    await db
      .insert(schema.parkingLocations)
      .values(parking)
      .onConflictDoNothing({ target: schema.parkingLocations.id });
  }

  // 3. Seed Demo User (from MockUserProfileData & LoginScreen)
  const demoEmail = 'rifkymuhammad@student.telkomuniversity.ac.id';
  const passwordHash = await bcrypt.hash('TelkomPark2026!', 10);

  await db
    .insert(schema.users)
    .values({
      email: demoEmail,
      passwordHash,
      fullName: 'Rifky Muhammad Prayudhi',
      nim: '103022400003',
      faculty: 'Fakultas Informatika (FIF)',
      studyProgram: 'S1 Rekayasa Perangkat Lunak',
      phoneNumber: '+6281210714320',
      isSsoVerified: true,
      role: 'student',
    })
    .onConflictDoNothing({ target: schema.users.email });

  const [demoUser] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, demoEmail));

  if (!demoUser) {
    throw new Error('Failed to retrieve seeded demo user');
  }

  // Seed default Notification Preferences
  await db
    .insert(schema.userNotificationPreferences)
    .values({
      userId: demoUser.id,
      reportStatusUpdates: true,
      parkingFullAlerts: true,
      sensorOfflineAlerts: true,
      campusTrafficInfo: true,
      quietHoursEnabled: false,
    })
    .onConflictDoNothing({ target: schema.userNotificationPreferences.userId });

  // Seed Registered Vehicles (only if user has none)
  const existingVehicles = await db
    .select()
    .from(schema.userVehicles)
    .where(eq(schema.userVehicles.userId, demoUser.id));

  if (existingVehicles.length === 0) {
    await db.insert(schema.userVehicles).values([
      {
        userId: demoUser.id,
        name: 'Honda Vario 160',
        plateNumber: 'D 1945 TEL',
        vehicleType: 'motor',
        colorLabel: 'Hitam Matte',
        isPrimary: true,
      },
      {
        userId: demoUser.id,
        name: 'Toyota Raize GR',
        plateNumber: 'D 1024 TLU',
        vehicleType: 'mobil',
        colorLabel: 'Putih',
        isPrimary: false,
      },
    ]);
  }

  // Seed Favorite Parkings
  const defaultFavorites = ['tult_motor', 'gku_motor', 'tult_mobil'];
  for (const parkingLocationId of defaultFavorites) {
    await db
      .insert(schema.userFavoriteParkings)
      .values({
        userId: demoUser.id,
        parkingLocationId,
      })
      .onConflictDoNothing();
  }

  // 4. Seed Initial Reports (from MockReportData)
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const reportRows: (typeof schema.parkingReports.$inferInsert)[] = [
    {
      reportNumber: '#R-00001-020326',
      reporterId: demoUser.id,
      parkingLocationId: 'tult_motor',
      locationName: 'Gedung Parkir TULT (Lantai 1)',
      specificLocation: 'Blok B3 dekat akses tangga keluar darurat barat',
      category: 'Parkir menghalangi akses',
      title: 'Parkir Menghalangi Akses Keluar Parkiran',
      description:
        'Satu unit sepeda motor diparkir melintang tepat di depan jalur keluar darurat lorong barat, menghambat akses pejalan kaki.',
      status: 'selesai',
      imageUrl: null,
      attachmentFileName: 'parking_evidence.jpg',
      attachmentBadge: '1 Lampiran (JPG)',
      notes:
        'Petugas keamanan telah memindahkan kendaraan dari depan pintu darurat.',
      createdAt: yesterday,
      updatedAt: yesterday,
    },
    {
      reportNumber: '#R-00002-020326',
      reporterId: demoUser.id,
      parkingLocationId: 'gku_motor',
      locationName: 'Lot Parkir GKU Selaru (Lantai Dasar)',
      specificLocation: 'Area samping tangga gedung Selaru',
      category: 'Parkir di luar marka',
      title: 'Parkir di Luar Marka',
      description:
        'Kendaraan roda dua terparkir menyerong melewati dua kotak marka parkir motor.',
      status: 'sedangDitinjau',
      imageUrl: null,
      attachmentFileName: 'parking_evidence.jpg',
      attachmentBadge: '1 Lampiran (JPG)',
      notes: 'Laporan telah diteruskan ke petugas patroli shift siang.',
      createdAt: twoHoursAgo,
      updatedAt: twoHoursAgo,
    },
    {
      reportNumber: '#R-00003-020326',
      reporterId: demoUser.id,
      parkingLocationId: 'cacuk_mobil',
      locationName: 'Parkir Gedung Cacuk (FRI)',
      specificLocation: 'Blok depan lobi utama gedung Cacuk',
      category: 'Parkir sembarangan',
      title: 'Parkir di Luar Marka',
      description:
        'Terdapat mobil yang terparkir di zona drop-off gedung tanpa pengemudi.',
      status: 'ditindaklanjuti',
      imageUrl: null,
      attachmentFileName: 'parking_evidence.jpg',
      attachmentBadge: '1 Lampiran (JPG)',
      notes: 'Petugas pengatur parkir sedang menghubungi pemilik kendaraan.',
      createdAt: oneHourAgo,
      updatedAt: oneHourAgo,
    },
  ];

  for (const report of reportRows) {
    await db
      .insert(schema.parkingReports)
      .values(report)
      .onConflictDoNothing({ target: schema.parkingReports.reportNumber });
  }

  // 5. Seed Notifications (from MockNotificationData)
  const existingNotifications = await db.select().from(schema.notifications);
  if (existingNotifications.length === 0) {
    const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    await db.insert(schema.notifications).values([
      {
        userId: demoUser.id,
        title: 'Laporan Sedang Ditinjau Petugas',
        message:
          'Petugas pos TULT telah bergerak ke Gedung Parkir TULT (Lantai 1) untuk menindaklanjuti laporan akses keluar.',
        fullDetail:
          'Petugas keamanan pos TULT telah bergerak menuju Gedung Parkir TULT (Lantai 1) untuk memeriksa kendaraan yang dilaporkan menghalangi jalur keluar darurat barat. Pembaruan status akan dikirimkan setelah penertiban selesai.',
        categoryLabel: 'Laporan Parkir',
        categoryType: 'parkingReportPending',
        isUnread: true,
        createdAt: tenMinutesAgo,
      },
      {
        userId: null, // Campus broadcast
        title: 'Sensor Offline — Parkir Nanas',
        message:
          'Koneksi gateway sensor di Gedung Parkir Nanas mengalami kendala teknis.',
        fullDetail:
          'Koneksi gateway IoT sensor parkir di area Parkir Nanas mengalami gangguan jaringan sejak pukul 08:15 WIB. Tim teknis sedang melakukan pengecekan perangkat di lapangan. Selama pemeliharaan berlangsung, kapasitas ditampilkan sesuai Epistemic Sensor Logic.',
        categoryLabel: 'Kondisi Sensor',
        categoryType: 'sensorStatus',
        isUnread: true,
        createdAt: threeHoursAgo,
      },
      {
        userId: null, // Campus broadcast
        title: 'Rekayasa Arus Parkir Wisuda Periode I',
        message:
          'Akses gerbang timur FIT dialihkan khusus tamu wisuda mulai Sabtu, 26 Okt',
        fullDetail:
          'Sehubungan dengan pelaksanaan Wisuda Telkom University, akses gerbang timur Fakultas Ilmu Terapan (FIT) dialihkan khusus kendaraan tamu undangan mulai Sabtu, 26 Oktober pukul 06.00 – 15.00 WIB. Mahasiswa disarankan menggunakan kantong parkir TULT, GKU, atau MSU.',
        categoryLabel: 'Info Kampus',
        categoryType: 'campusInfo',
        isUnread: false,
        createdAt: yesterday,
      },
      {
        userId: demoUser.id,
        title: 'Laporan Selesai Ditangani',
        message:
          'Kendaraan di selasar GKU Selaru telah ditertibkan oleh tim keamanan kampus pada pukul 14:20 WIB.',
        fullDetail:
          'Laporan ketertiban parkir Anda untuk area selasar GKU – Selaru telah selesai ditindaklanjuti oleh tim keamanan kampus. Akses pejalan kaki kini kembali normal. Terima kasih atas kontribusi Anda menjaga ketertiban parkir kampus.',
        categoryLabel: 'Laporan Parkir',
        categoryType: 'parkingReportResolved',
        isUnread: false,
        createdAt: twoDaysAgo,
      },
    ]);
  }

  // 6. Seed Activity Analytics Snapshots (from MockActivityData)
  const analyticsSnapshots: {
    vehicleType: 'motor' | 'mobil';
    timeRange: 'days7' | 'days30';
    avgOccupancy: number;
    avgOccupancyUnit: string;
    avgOccupancySub: string;
    monitoredAreas: number;
    monitoredAreasUnit: string;
    monitoredAreasSub: string;
    peakTime: string;
    peakTimeSub: string;
    chartTitle: string;
    chartSubtitle: string;
    bars: OccupancyBarDataJson[];
    busySlots: BusyTimeSlotJson[];
  }[] = [
    {
      vehicleType: 'motor',
      timeRange: 'days7',
      avgOccupancy: 73,
      avgOccupancyUnit: '%',
      avgOccupancySub: 'Hari kerja / Jam kuliah aktif',
      monitoredAreas: 5,
      monitoredAreasUnit: 'Lokasi',
      monitoredAreasSub: 'Sensor valid & terkalibrasi',
      peakTime: '09.30 – 11.30',
      peakTimeSub: 'WIB (Zona Kuliah Sesi 1 & 2)',
      chartTitle: 'Tren Okupansi Harian',
      chartSubtitle: 'Pola rata-rata keterisian slot parkir motor',
      bars: [
        { time: '07:00', percentage: 0.34, isPeak: false, barColorHex: '#8896A6' },
        { time: '09:00', percentage: 0.78, isPeak: false, barColorHex: '#C07D2B' },
        {
          time: '11:00',
          percentage: 0.86,
          isPeak: true,
          peakBadgeText: 'Puncak 10.00 WIB, 86% Keterisian',
          barColorHex: '#E53935',
        },
        { time: '13:00', percentage: 0.72, isPeak: false, barColorHex: '#C07D2B' },
        { time: '15:00', percentage: 0.52, isPeak: false, barColorHex: '#8896A6' },
        { time: '17:00', percentage: 0.28, isPeak: false, barColorHex: '#48A868' },
      ],
      busySlots: [
        {
          number: '01',
          title: 'Pagi (08.30 – 11.30 WIB)',
          subtitle: 'Kedatangan kuliah sesi 1 & 2',
          level: 'padat',
          progress: 0.82,
        },
        {
          number: '02',
          title: 'Siang (12.00 – 14.30 WIB)',
          subtitle: 'Rotasi jam istirahat & praktikum',
          level: 'menengah',
          progress: 0.65,
        },
        {
          number: '03',
          title: 'Sore (15.00 – 17.30 WIB)',
          subtitle: 'Sebagian mahasiswa telah selesai perkuliahan',
          level: 'rendah',
          progress: 0.44,
        },
      ],
    },
    {
      vehicleType: 'motor',
      timeRange: 'days30',
      avgOccupancy: 69,
      avgOccupancyUnit: '%',
      avgOccupancySub: 'Rata-rata 30 hari kalender',
      monitoredAreas: 5,
      monitoredAreasUnit: 'Lokasi',
      monitoredAreasSub: 'Sensor valid & terkalibrasi',
      peakTime: '10.00 – 12.00',
      peakTimeSub: 'WIB (Zona Kuliah Sesi 1 & 2)',
      chartTitle: 'Tren Okupansi Bulanan',
      chartSubtitle: 'Pola rata-rata keterisian slot parkir motor',
      bars: [
        { time: '07:00', percentage: 0.3, isPeak: false, barColorHex: '#8896A6' },
        { time: '09:00', percentage: 0.75, isPeak: false, barColorHex: '#C07D2B' },
        {
          time: '11:00',
          percentage: 0.83,
          isPeak: true,
          peakBadgeText: 'Puncak 10.30 WIB, 83% Keterisian',
          barColorHex: '#E53935',
        },
        { time: '13:00', percentage: 0.7, isPeak: false, barColorHex: '#C07D2B' },
        { time: '15:00', percentage: 0.48, isPeak: false, barColorHex: '#8896A6' },
        { time: '17:00', percentage: 0.25, isPeak: false, barColorHex: '#48A868' },
      ],
      busySlots: [
        {
          number: '01',
          title: 'Pagi (08.30 – 11.30 WIB)',
          subtitle: 'Puncak mobilitas mahasiswa harian',
          level: 'padat',
          progress: 0.8,
        },
        {
          number: '02',
          title: 'Siang (12.00 – 14.30 WIB)',
          subtitle: 'Pergantian jadwal kuliah & rapat',
          level: 'menengah',
          progress: 0.62,
        },
        {
          number: '03',
          title: 'Sore (15.00 – 17.30 WIB)',
          subtitle: 'Aktivitas UKM & kepulangan',
          level: 'rendah',
          progress: 0.4,
        },
      ],
    },
    {
      vehicleType: 'mobil',
      timeRange: 'days7',
      avgOccupancy: 61,
      avgOccupancyUnit: '%',
      avgOccupancySub: 'Hari kerja / Dosen & Civitas',
      monitoredAreas: 4,
      monitoredAreasUnit: 'Lokasi',
      monitoredAreasSub: 'Sensor valid & terkalibrasi',
      peakTime: '10.00 – 13.00',
      peakTimeSub: 'WIB (Zona Parkir Mobil Gedung Utama)',
      chartTitle: 'Tren Okupansi Mobil',
      chartSubtitle: 'Pola rata-rata keterisian slot parkir mobil',
      bars: [
        { time: '07:00', percentage: 0.25, isPeak: false, barColorHex: '#8896A6' },
        { time: '09:00', percentage: 0.65, isPeak: false, barColorHex: '#C07D2B' },
        {
          time: '11:00',
          percentage: 0.81,
          isPeak: true,
          peakBadgeText: 'Puncak 11.00 WIB, 81% Keterisian',
          barColorHex: '#E53935',
        },
        { time: '13:00', percentage: 0.68, isPeak: false, barColorHex: '#C07D2B' },
        { time: '15:00', percentage: 0.45, isPeak: false, barColorHex: '#8896A6' },
        { time: '17:00', percentage: 0.2, isPeak: false, barColorHex: '#48A868' },
      ],
      busySlots: [
        {
          number: '01',
          title: 'Pagi (08.30 – 11.30 WIB)',
          subtitle: 'Kedatangan dosen dan staf universitas',
          level: 'padat',
          progress: 0.78,
        },
        {
          number: '02',
          title: 'Siang (12.00 – 14.30 WIB)',
          subtitle: 'Kunjungan eksternal & tamu kampus',
          level: 'menengah',
          progress: 0.58,
        },
        {
          number: '03',
          title: 'Sore (15.00 – 17.30 WIB)',
          subtitle: 'Kepulangan pegawai',
          level: 'rendah',
          progress: 0.35,
        },
      ],
    },
    {
      vehicleType: 'mobil',
      timeRange: 'days30',
      avgOccupancy: 58,
      avgOccupancyUnit: '%',
      avgOccupancySub: 'Rata-rata 30 hari kalender',
      monitoredAreas: 4,
      monitoredAreasUnit: 'Lokasi',
      monitoredAreasSub: 'Sensor valid & terkalibrasi',
      peakTime: '10.00 – 12.30',
      peakTimeSub: 'WIB (Zona Parkir Mobil Gedung Utama)',
      chartTitle: 'Tren Okupansi Mobil Bulanan',
      chartSubtitle: 'Pola rata-rata keterisian slot parkir mobil',
      bars: [
        { time: '07:00', percentage: 0.22, isPeak: false, barColorHex: '#8896A6' },
        { time: '09:00', percentage: 0.6, isPeak: false, barColorHex: '#C07D2B' },
        {
          time: '11:00',
          percentage: 0.78,
          isPeak: true,
          peakBadgeText: 'Puncak 10.45 WIB, 78% Keterisian',
          barColorHex: '#C07D2B',
        },
        { time: '13:00', percentage: 0.65, isPeak: false, barColorHex: '#C07D2B' },
        { time: '15:00', percentage: 0.4, isPeak: false, barColorHex: '#8896A6' },
        { time: '17:00', percentage: 0.18, isPeak: false, barColorHex: '#48A868' },
      ],
      busySlots: [
        {
          number: '01',
          title: 'Pagi (08.30 – 11.30 WIB)',
          subtitle: 'Kedatangan dosen dan staf universitas',
          level: 'padat',
          progress: 0.74,
        },
        {
          number: '02',
          title: 'Siang (12.00 – 14.30 WIB)',
          subtitle: 'Kunjungan eksternal & tamu kampus',
          level: 'menengah',
          progress: 0.54,
        },
        {
          number: '03',
          title: 'Sore (15.00 – 17.30 WIB)',
          subtitle: 'Kepulangan pegawai',
          level: 'rendah',
          progress: 0.32,
        },
      ],
    },
  ];

  for (const snap of analyticsSnapshots) {
    await db
      .insert(schema.activityAnalyticsSnapshots)
      .values(snap)
      .onConflictDoUpdate({
        target: [
          schema.activityAnalyticsSnapshots.vehicleType,
          schema.activityAnalyticsSnapshots.timeRange,
        ],
        set: {
          avgOccupancy: snap.avgOccupancy,
          avgOccupancySub: snap.avgOccupancySub,
          monitoredAreas: snap.monitoredAreas,
          monitoredAreasSub: snap.monitoredAreasSub,
          peakTime: snap.peakTime,
          peakTimeSub: snap.peakTimeSub,
          chartTitle: snap.chartTitle,
          chartSubtitle: snap.chartSubtitle,
          bars: snap.bars,
          busySlots: snap.busySlots,
        },
      });
  }

  // Seed initial occupancy log entries
  const existingLogs = await db.select().from(schema.parkingOccupancyLogs);
  if (existingLogs.length === 0) {
    await db.insert(schema.parkingOccupancyLogs).values(
      parkingRows.map((p) => ({
        parkingLocationId: p.id,
        vehicleType: p.vehicleType,
        occupiedSlots: p.occupiedSlots,
        totalSlots: p.totalSlots,
        occupancyRatio: p.totalSlots > 0 ? p.occupiedSlots / p.totalSlots : 0,
      })),
    );
  }

  console.log('Seed completed successfully!');
}

runSeed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
