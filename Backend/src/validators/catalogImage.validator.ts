import { z } from 'zod'

const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i
const MAX_DATA_IMAGE_LENGTH = 700_000
const MAX_HTTP_URL_LENGTH = 2048

function isValidCatalogImage(value: string): boolean {
  if (DATA_IMAGE_REGEX.test(value)) {
    return value.length <= MAX_DATA_IMAGE_LENGTH
  }
  if (value.length > MAX_HTTP_URL_LENGTH) {
    return false
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export const catalogImageUrlSchema = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z
    .string()
    .trim()
    .refine(isValidCatalogImage, {
      message:
        'Image must be a valid http(s) URL or a JPG, PNG, or WEBP upload (max ~500 KB encoded).',
    })
    .nullable()
    .optional(),
)
