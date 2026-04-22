import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import type { StorageProvider, UploadFileAsStreamInput } from '../storage.js'
import { env } from '../../env.js'

export class R2StorageProvider implements StorageProvider {
  private client: S3Client

  constructor() {
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
        secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
      },
    })
  }

  async uploadFileAsStream({ path, body, contentType }: UploadFileAsStreamInput) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: env.CLOUDFLARE_BUCKET,
        Key: path,
        Body: body,
        ContentType: contentType,
        ContentLength: Buffer.isBuffer(body) ? body.byteLength : undefined,
      }),
    )

    return {
      url: new URL(path, env.CLOUDFLARE_PUBLIC_URL).toString(),
    }
  }
}
