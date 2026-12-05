import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Link2, RotateCcw, Upload } from 'lucide-react'
import { Button } from '../ui'

const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024
const MAX_DATA_URL_LENGTH = 700_000
const MAX_DIMENSION_WIDTH = 960
const MAX_DIMENSION_HEIGHT = 600

export interface CatalogImageFieldProps {
  id: string
  label?: string
  value: string | null
  fallbackImage: string
  onChange: (nextValue: string | null) => void
}

function readAndCompressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image file.'))
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      if (!result) {
        reject(new Error('Could not read the selected image file.'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('The selected file is not a valid image.'))
      image.onload = () => {
        const scale = Math.min(
          1,
          MAX_DIMENSION_WIDTH / image.naturalWidth,
          MAX_DIMENSION_HEIGHT / image.naturalHeight,
        )
        const targetWidth = Math.max(1, Math.round(image.naturalWidth * scale))
        const targetHeight = Math.max(1, Math.round(image.naturalHeight * scale))

        const canvas = document.createElement('canvas')
        canvas.width = targetWidth
        canvas.height = targetHeight
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Image processing is not supported in this browser.'))
          return
        }

        context.drawImage(image, 0, 0, targetWidth, targetHeight)

        // Preserve PNG transparency when uploading PNGs if small enough, otherwise encode as JPEG/WEBP.
        const preferredTypes =
          file.type === 'image/png'
            ? ['image/png', 'image/webp', 'image/jpeg']
            : ['image/webp', 'image/jpeg']

        for (const mimeType of preferredTypes) {
          for (const quality of [0.85, 0.72, 0.6]) {
            const encoded =
              mimeType === 'image/png'
                ? canvas.toDataURL('image/png')
                : canvas.toDataURL(mimeType, quality)
            if (encoded.length <= MAX_DATA_URL_LENGTH) {
              resolve(encoded)
              return
            }
            if (mimeType === 'image/png') break
          }
        }

        reject(
          new Error(
            'This image is still too large after compression. Please choose a smaller image.',
          ),
        )
      }
      image.src = result
    }
    reader.readAsDataURL(file)
  })
}

export function CatalogImageField({
  id,
  label = 'Display Picture',
  value,
  fallbackImage,
  onChange,
}: CatalogImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const isUploadedDataUrl = Boolean(value && value.startsWith('data:image/'))
  const [urlInput, setUrlInput] = useState(
    value && !value.startsWith('data:image/') ? value : '',
  )
  const [uploadError, setUploadError] = useState<string | undefined>(undefined)
  const [previewError, setPreviewError] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    setPreviewError(false)
    setUploadError(undefined)
    if (!value || value.startsWith('data:image/')) {
      setUrlInput('')
    } else if (urlInput.trim() !== value) {
      setUrlInput(value)
    }
  }, [value])

  const displayedUrlInput = isUploadedDataUrl ? '' : urlInput

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadError(undefined)
    setPreviewError(false)

    if (!ACCEPTED_MIME_TYPES.has(file.type)) {
      setUploadError('Please select a JPG, PNG, or WEBP image file.')
      return
    }
    if (file.size === 0 || file.size > MAX_RAW_FILE_BYTES) {
      setUploadError('Image file size must be 5 MB or less.')
      return
    }

    setIsProcessing(true)
    try {
      const encoded = await readAndCompressImage(file)
      setUrlInput('')
      onChange(encoded)
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Could not process the selected image.',
      )
    } finally {
      setIsProcessing(false)
    }
  }

  const handleUrlChange = (nextUrl: string) => {
    setUploadError(undefined)
    setPreviewError(false)
    setUrlInput(nextUrl)
    const trimmed = nextUrl.trim()
    onChange(trimmed || null)
  }

  const handleReset = () => {
    setUploadError(undefined)
    setPreviewError(false)
    setUrlInput('')
    onChange(null)
  }

  const previewSrc = value || fallbackImage

  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-background/40 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`${id}-url`}
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          {label} (Upload or URL)
        </label>
        {value && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset to Default</span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-surface sm:w-40">
          {!previewError ? (
            <img
              src={previewSrc}
              alt="Picture preview"
              onError={() => setPreviewError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-background px-2 text-center text-[11px] text-error">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
              <span>Preview unavailable</span>
            </div>
          )}
          <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
            {value ? (isUploadedDataUrl ? 'Uploaded' : 'Custom URL') : 'Default'}
          </span>
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              id={`${id}-file`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => void handleFileChange(event)}
              className="sr-only"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isProcessing
                  ? 'Processing…'
                  : value
                    ? 'Upload New Picture'
                    : 'Upload from PC'}
              </span>
            </Button>
            <span className="text-xs text-text-secondary">
              JPG, PNG, or WEBP (max 5 MB)
            </span>
          </div>

          <div className="relative">
            <Link2
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              id={`${id}-url`}
              type="url"
              value={displayedUrlInput}
              onChange={(event) => handleUrlChange(event.target.value)}
              placeholder={
                isUploadedDataUrl
                  ? 'Uploaded image active — paste URL to replace'
                  : 'Or paste an image URL (https://...)'
              }
              className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-error">
          {uploadError}
        </p>
      )}
    </div>
  )
}
