const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1')
  .trim()
  .replace(/\/+$/, '')
const ADMIN_TOKEN_KEY = 'adnv.admin.accessToken'
const CANDIDATE_TOKEN_KEY = 'adnv.candidate.accessToken'
const CANDIDATE_TOKEN_EXPIRY_KEY = 'adnv.candidate.accessTokenExpiresAt'
const EMPLOYER_TOKEN_KEY = 'adnv.employer.accessToken'
const EMPLOYER_TOKEN_EXPIRY_KEY = 'adnv.employer.accessTokenExpiresAt'

interface ApiEnvelope<T> {
  data: T
  error?: {
    code?: string
    message?: string
    details?: unknown
  }
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  authenticated?: boolean
  authAs?: 'admin' | 'candidate' | 'employer'
}

export class ApiError extends Error {
  public readonly status: number
  public readonly code?: string
  public readonly details?: unknown

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function getAdminToken(): string | null {
  return window.sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token: string): void {
  window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function clearAdminToken(): void {
  window.sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

export function getCandidateToken(): string | null {
  const sessionToken = window.sessionStorage.getItem(CANDIDATE_TOKEN_KEY)
  const token =
    sessionToken ??
    window.localStorage.getItem(CANDIDATE_TOKEN_KEY)
  const storage = sessionToken ? window.sessionStorage : window.localStorage
  const expiresAt = Number(storage.getItem(CANDIDATE_TOKEN_EXPIRY_KEY))

  if (!token || !Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    if (token) clearCandidateToken()
    return null
  }

  return token
}

export function setCandidateToken(
  token: string,
  rememberMe: boolean,
  expiresInSeconds: number,
): void {
  window.sessionStorage.removeItem(CANDIDATE_TOKEN_KEY)
  window.sessionStorage.removeItem(CANDIDATE_TOKEN_EXPIRY_KEY)
  window.localStorage.removeItem(CANDIDATE_TOKEN_KEY)
  window.localStorage.removeItem(CANDIDATE_TOKEN_EXPIRY_KEY)
  const storage = rememberMe ? window.localStorage : window.sessionStorage
  storage.setItem(CANDIDATE_TOKEN_KEY, token)
  storage.setItem(
    CANDIDATE_TOKEN_EXPIRY_KEY,
    String(Date.now() + expiresInSeconds * 1000),
  )
  window.dispatchEvent(new Event('adnv:candidate-auth-change'))
}

export function clearCandidateToken(): void {
  window.sessionStorage.removeItem(CANDIDATE_TOKEN_KEY)
  window.sessionStorage.removeItem(CANDIDATE_TOKEN_EXPIRY_KEY)
  window.localStorage.removeItem(CANDIDATE_TOKEN_KEY)
  window.localStorage.removeItem(CANDIDATE_TOKEN_EXPIRY_KEY)
  window.dispatchEvent(new Event('adnv:candidate-auth-change'))
}

export function getEmployerToken(): string | null {
  const sessionToken = window.sessionStorage.getItem(EMPLOYER_TOKEN_KEY)
  const token = sessionToken ?? window.localStorage.getItem(EMPLOYER_TOKEN_KEY)
  const storage = sessionToken ? window.sessionStorage : window.localStorage
  const expiresAt = Number(storage.getItem(EMPLOYER_TOKEN_EXPIRY_KEY))

  if (!token || !Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    if (token) clearEmployerToken()
    return null
  }
  return token
}

export function setEmployerToken(
  token: string,
  rememberMe: boolean,
  expiresInSeconds: number,
): void {
  window.sessionStorage.removeItem(EMPLOYER_TOKEN_KEY)
  window.sessionStorage.removeItem(EMPLOYER_TOKEN_EXPIRY_KEY)
  window.localStorage.removeItem(EMPLOYER_TOKEN_KEY)
  window.localStorage.removeItem(EMPLOYER_TOKEN_EXPIRY_KEY)
  const storage = rememberMe ? window.localStorage : window.sessionStorage
  storage.setItem(EMPLOYER_TOKEN_KEY, token)
  storage.setItem(
    EMPLOYER_TOKEN_EXPIRY_KEY,
    String(Date.now() + expiresInSeconds * 1000),
  )
}

export function clearEmployerToken(): void {
  window.sessionStorage.removeItem(EMPLOYER_TOKEN_KEY)
  window.sessionStorage.removeItem(EMPLOYER_TOKEN_EXPIRY_KEY)
  window.localStorage.removeItem(EMPLOYER_TOKEN_KEY)
  window.localStorage.removeItem(EMPLOYER_TOKEN_EXPIRY_KEY)
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const token =
    options.authenticated === false
      ? null
      : options.authAs === 'candidate'
        ? getCandidateToken()
        : options.authAs === 'employer'
          ? getEmployerToken()
        : getAdminToken()
  const headers = new Headers({ Accept: 'application/json' })

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    ...(options.signal ? { signal: options.signal } : {}),
  })
  let payload: ApiEnvelope<T> | undefined
  try {
    payload = (await response.json()) as ApiEnvelope<T>
  } catch {
    payload = undefined
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      if (options.authAs === 'candidate') {
        clearCandidateToken()
        if (window.location.pathname.startsWith('/candidate')) {
          window.location.assign('/candidate/login')
        }
      } else if (options.authAs === 'employer') {
        clearEmployerToken()
        if (window.location.pathname.startsWith('/employer')) {
          window.location.assign('/login?account=employer')
        }
      } else {
        clearAdminToken()
        if (window.location.pathname.startsWith('/admin')) {
          window.location.assign('/admin/login')
        }
      }
    }

    throw new ApiError(
      payload?.error?.message ?? 'The request could not be completed.',
      response.status,
      payload?.error?.code,
      payload?.error?.details,
    )
  }

  if (!payload || typeof payload !== 'object' || !('data' in payload)) {
    throw new ApiError('The server returned an invalid response.', response.status)
  }

  return payload.data
}

function handleAdminFileUnauthorized(status: number, token: string | null): void {
  if (status !== 401 || !token) return
  clearAdminToken()
  if (window.location.pathname.startsWith('/admin')) {
    window.location.assign('/admin/login')
  }
}

async function getAdminFileError(response: Response): Promise<ApiError> {
  let message = 'The file request could not be completed.'
  try {
    const payload = (await response.json()) as ApiEnvelope<unknown>
    message = payload.error?.message ?? message
  } catch {
    // Keep the generic error when the server does not return a JSON envelope.
  }
  return new ApiError(message, response.status)
}

export async function uploadAdminFile(path: string, file: File): Promise<void> {
  const token = getAdminToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': file.type,
      'X-File-Name': encodeURIComponent(file.name),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: file,
  })

  if (!response.ok) {
    handleAdminFileUnauthorized(response.status, token)
    throw await getAdminFileError(response)
  }
  try {
    const payload = (await response.json()) as ApiEnvelope<unknown>
    if (!payload || typeof payload !== 'object' || !('data' in payload)) {
      throw new ApiError('The server returned an invalid response.', response.status)
    }
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('The server returned an invalid response.', response.status)
  }
}

export async function getAdminFile(path: string): Promise<Blob> {
  const token = getAdminToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'image/*',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    handleAdminFileUnauthorized(response.status, token)
    throw await getAdminFileError(response)
  }
  return response.blob()
}

export async function downloadApiFile(path: string, fileName: string): Promise<void> {
  const token = getAdminToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/octet-stream',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    let message = 'The file could not be downloaded.'
    try {
      const payload = (await response.json()) as ApiEnvelope<unknown>
      message = payload.error?.message ?? message
    } catch {
      // Keep the generic download error if the response is not a JSON error envelope.
    }
    if (response.status === 401 && token) {
      clearAdminToken()
      if (window.location.pathname.startsWith('/admin')) {
        window.location.assign('/admin/login')
      }
    }
    throw new ApiError(message, response.status)
  }

  const url = URL.createObjectURL(await response.blob())
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}
