import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { env } from '../config/env.js'
import { HttpError } from '../utils/http-error.js'

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const STORAGE_ROOT = resolve(env.RESUME_STORAGE_PATH)

interface ResumeUpload {
  fileName: string
  contentType: string
  dataBase64: string
}

function safeOriginalName(fileName: string): string {
  return fileName
    .replace(/[\\/]/g, '_')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 255)
}

function validateResume(buffer: Buffer, extension: string): string {
  if (buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    throw new HttpError(400, 'INVALID_RESUME_SIZE', 'Resume must be between 1 byte and 5 MB.')
  }

  if (extension === '.pdf') {
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new HttpError(400, 'INVALID_RESUME_FILE', 'The selected PDF file is invalid.')
    }
    return 'application/pdf'
  }

  const hasZipSignature = buffer[0] === 0x50 && buffer[1] === 0x4b
  const hasWordDocument = buffer.includes(Buffer.from('word/document.xml'))
  if (!hasZipSignature || !hasWordDocument) {
    throw new HttpError(400, 'INVALID_RESUME_FILE', 'The selected DOCX file is invalid.')
  }
  return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
}

export async function storeResume(upload: ResumeUpload): Promise<{
  objectKey: string
  fileName: string
  contentType: string
  sizeBytes: number
  remove: () => Promise<void>
}> {
  const fileName = safeOriginalName(upload.fileName)
  const extension = extname(fileName).toLowerCase()
  if (extension !== '.pdf' && extension !== '.docx') {
    throw new HttpError(400, 'INVALID_RESUME_TYPE', 'Resume must be a PDF or DOCX file.')
  }

  const encoded = upload.dataBase64.replace(/^data:[^,]*;base64,/i, '')
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new HttpError(400, 'INVALID_RESUME_ENCODING', 'The selected resume file is invalid.')
  }
  const buffer = Buffer.from(encoded, 'base64')
  const contentType = validateResume(buffer, extension)
  const objectKey = `${randomUUID()}${extension}`
  await mkdir(STORAGE_ROOT, { recursive: true })
  const storedPath = join(STORAGE_ROOT, objectKey)
  await writeFile(storedPath, buffer, { flag: 'wx', mode: 0o600 })

  return {
    objectKey,
    fileName,
    contentType,
    sizeBytes: buffer.length,
    remove: () => rm(storedPath, { force: true }),
  }
}

export async function readStoredResume(objectKey: string): Promise<Buffer> {
  if (!/^[0-9a-f-]{36}\.(pdf|docx)$/i.test(objectKey)) {
    throw new HttpError(404, 'RESUME_NOT_FOUND', 'The resume file was not found.')
  }
  try {
    return await readFile(join(STORAGE_ROOT, objectKey))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new HttpError(404, 'RESUME_NOT_FOUND', 'The resume file was not found.')
    }
    throw error
  }
}

export async function removeStoredResume(objectKey: string): Promise<void> {
  if (!/^[0-9a-f-]{36}\.(pdf|docx)$/i.test(objectKey)) {
    throw new HttpError(404, 'RESUME_NOT_FOUND', 'The resume file was not found.')
  }
  await rm(join(STORAGE_ROOT, objectKey), { force: true })
}
