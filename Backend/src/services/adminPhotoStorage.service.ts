import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { env } from '../config/env.js'
import { HttpError } from '../utils/http-error.js'

const PHOTO_DIRECTORY = join(resolve(env.RESUME_STORAGE_PATH), 'admin-profile-photos')
const MAX_PHOTO_BYTES = 2 * 1024 * 1024

const extensionsByContentType: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

function safeOriginalName(fileName: string): string {
  return fileName
    .replace(/[\\/]/g, '_')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 255)
}

function validateImage(buffer: Buffer, contentType: string): void {
  if (buffer.length === 0 || buffer.length > MAX_PHOTO_BYTES) {
    throw new HttpError(400, 'INVALID_PHOTO_SIZE', 'Profile photo must be between 1 byte and 2 MB.')
  }

  const isValid =
    (contentType === 'image/jpeg' &&
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff) ||
    (contentType === 'image/png' &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (contentType === 'image/webp' &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP')

  if (!isValid) {
    throw new HttpError(400, 'INVALID_PHOTO_FILE', 'The selected image file is invalid.')
  }
}

function photoPath(objectKey: string): string {
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(objectKey)) {
    throw new HttpError(404, 'PROFILE_PHOTO_NOT_FOUND', 'The profile photo was not found.')
  }
  return join(PHOTO_DIRECTORY, objectKey)
}

export async function storeAdminPhoto(
  buffer: Buffer,
  fileName: string,
  contentType: string,
): Promise<{
  objectKey: string
  fileName: string
  contentType: string
  sizeBytes: number
  remove: () => Promise<void>
}> {
  const extension = extensionsByContentType[contentType]
  if (!extension) {
    throw new HttpError(
      400,
      'INVALID_PHOTO_TYPE',
      'Only JPG, PNG, and WEBP images are accepted.',
    )
  }

  const safeName = safeOriginalName(fileName)
  if (extname(safeName).toLowerCase() !== extension &&
      !(extension === '.jpg' && extname(safeName).toLowerCase() === '.jpeg')) {
    throw new HttpError(
      400,
      'INVALID_PHOTO_TYPE',
      'The selected image extension does not match its file type.',
    )
  }
  validateImage(buffer, contentType)

  const objectKey = `${randomUUID()}${extension}`
  const target = photoPath(objectKey)
  await mkdir(PHOTO_DIRECTORY, { recursive: true, mode: 0o700 })
  await writeFile(target, buffer, { flag: 'wx', mode: 0o600 })

  return {
    objectKey,
    fileName: safeName,
    contentType,
    sizeBytes: buffer.length,
    remove: () => rm(target, { force: true }),
  }
}

export async function readAdminPhoto(objectKey: string): Promise<{
  buffer: Buffer
  contentType: string
}> {
  const target = photoPath(objectKey)
  const extension = extname(target).toLowerCase()
  const contentType =
    extension === '.jpg'
      ? 'image/jpeg'
      : extension === '.png'
        ? 'image/png'
        : 'image/webp'

  try {
    return { buffer: await readFile(target), contentType }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new HttpError(404, 'PROFILE_PHOTO_NOT_FOUND', 'The profile photo was not found.')
    }
    throw error
  }
}

export async function removeAdminPhoto(objectKey: string): Promise<void> {
  await rm(photoPath(objectKey), { force: true })
}
