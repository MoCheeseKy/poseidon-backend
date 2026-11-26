import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { extname } from 'node:path';
import type { EnvConfig } from '../../config/env.config.js';

export interface UploadedReportImage {
  key: string;
  url: string;
  fileName: string;
  badgeLabel: string;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly endpointUrl: string;

  constructor(private readonly configService: ConfigService<EnvConfig, true>) {
    this.endpointUrl = this.configService.get('AWS_ENDPOINT_URL_S3', {
      infer: true,
    });
    this.bucketName = this.configService.get('STORAGE_BUCKET_NAME', {
      infer: true,
    });

    this.s3Client = new S3Client({
      region: this.configService.get('AWS_REGION', { infer: true }),
      endpoint: this.endpointUrl,
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID', {
          infer: true,
        }),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY', {
          infer: true,
        }),
      },
      forcePathStyle: true,
    });
  }

  async uploadReportImage(
    file: Express.Multer.File,
  ): Promise<UploadedReportImage> {
    const rawExt = extname(file.originalname || '').replace('.', '').toUpperCase();
    const normalizedExt =
      !rawExt || rawExt === 'JPEG' ? 'JPG' : rawExt;
    const safeFileName = (file.originalname || `evidence-${Date.now()}.jpg`)
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .toLowerCase();
    const key = `reports/${Date.now()}-${safeFileName}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype || 'image/jpeg',
      }),
    );

    const url = await this.getSignedReadUrl(key);

    return {
      key,
      url,
      fileName: file.originalname || safeFileName,
      badgeLabel: `1 Lampiran (${normalizedExt})`,
    };
  }

  async getSignedReadUrl(key: string, expiresInSeconds = 604800): Promise<string> {
    try {
      return await getSignedUrl(
        this.s3Client,
        new GetObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
        { expiresIn: expiresInSeconds },
      );
    } catch (err) {
      this.logger.warn(
        `Falling back to direct S3 object URL for ${key}: ${(err as Error).message}`,
      );
      return `${this.endpointUrl.replace(/\/$/, '')}/${this.bucketName}/${key}`;
    }
  }

  async deleteObject(key: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
      );
    } catch (err) {
      this.logger.warn(
        `Failed to delete S3 object ${key}: ${(err as Error).message}`,
      );
    }
  }
}
