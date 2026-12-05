import cors from 'cors'
import express from 'express'
import { createRequire } from 'node:module'
import type { RequestHandler } from 'express'
import type { HelmetOptions } from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env.js'
import { ADNV_LOGO_JPEG_BUFFER } from './assets/adnvLogo.js'
import { errorHandler } from './middlewares/error-handler.js'
import { adminAuthRouter } from './routes/adminAuth.routes.js'
import { adminDashboardRouter } from './routes/adminDashboard.routes.js'
import { adminApplicationsRouter } from './routes/adminApplications.routes.js'
import { adminCandidatesRouter } from './routes/adminCandidates.routes.js'
import { adminEmployersRouter } from './routes/adminEmployers.routes.js'
import { adminEnquiriesRouter } from './routes/adminEnquiries.routes.js'
import { adminJobsRouter } from './routes/adminJobs.routes.js'
import { adminRequirementsRouter } from './routes/adminRequirements.routes.js'
import { adminReportsRouter } from './routes/adminReports.routes.js'
import { adminSettingsRouter } from './routes/adminSettings.routes.js'
import { candidateSavedJobsRouter } from './routes/candidateSavedJobs.routes.js'
import { candidateDashboardRouter } from './routes/candidateDashboard.routes.js'
import { candidateApplicationsRouter } from './routes/candidateApplications.routes.js'
import { candidateProfileRouter } from './routes/candidateProfile.routes.js'
import { candidateSettingsRouter } from './routes/candidateSettings.routes.js'
import { employerJobsRouter } from './routes/employerJobs.routes.js'
import { employerRequirementsRouter } from './routes/employerRequirements.routes.js'
import { industryRouter } from './routes/industry.routes.js'
import { publicCatalogRouter } from './routes/publicCatalog.routes.js'
import { publicJobsRouter } from './routes/publicJobs.routes.js'
import { publicAuthRouter } from './routes/publicAuth.routes.js'
import { publicCandidatesRouter } from './routes/publicCandidates.routes.js'
import { publicEmployersRouter } from './routes/publicEmployers.routes.js'
import { publicEnquiriesRouter } from './routes/publicEnquiries.routes.js'
import { publicHiringRequestsRouter } from './routes/publicHiringRequests.routes.js'
import { serviceRouter } from './routes/service.routes.js'
import { HttpError } from './utils/http-error.js'

const require = createRequire(import.meta.url)
const helmet: (options?: HelmetOptions) => RequestHandler = require('helmet')

const app = express()

if (env.TRUST_PROXY_HOPS > 0) {
  app.set('trust proxy', env.TRUST_PROXY_HOPS)
}

app.use(helmet())
app.use(cors({ origin: env.CORS_ORIGIN }))

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again later.',
    },
  },
})
const authenticationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please try again later.',
    },
  },
})
const publicSubmissionRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many submissions. Please try again later.',
    },
  },
})

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.get('/brand/adnv-logo.jpg', (_request, response) => {
  response.setHeader('Content-Type', 'image/jpeg')
  response.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
  response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  response.status(200).send(ADNV_LOGO_JPEG_BUFFER)
})

app.use('/api/v1/admin/auth', authenticationRateLimiter)
app.use('/api/v1/public/auth', authenticationRateLimiter)
app.use('/api/v1', apiRateLimiter)
app.use('/api/v1/public/jobs/:jobId/applications', publicSubmissionRateLimiter)
app.use('/api/v1/public/candidates', publicSubmissionRateLimiter)
app.use('/api/v1/public/employers', publicSubmissionRateLimiter)
app.use('/api/v1/public/enquiries', publicSubmissionRateLimiter)
app.use('/api/v1/public/hiring-requests', publicSubmissionRateLimiter)

app.use('/api/v1/public/jobs', express.json({ limit: '8mb' }), publicJobsRouter)
app.use('/api/v1/candidate/profile', express.json({ limit: '8mb' }))
app.use(express.json({ limit: '1mb' }))
app.use('/api/v1/admin/auth', adminAuthRouter)
app.use('/api/v1/admin/dashboard', adminDashboardRouter)
app.use('/api/v1/admin/applications', adminApplicationsRouter)
app.use('/api/v1/admin/candidates', adminCandidatesRouter)
app.use('/api/v1/admin/employers', adminEmployersRouter)
app.use('/api/v1/admin/enquiries', adminEnquiriesRouter)
app.use('/api/v1/admin/jobs', adminJobsRouter)
app.use('/api/v1/admin/requirements', adminRequirementsRouter)
app.use('/api/v1/admin/reports', adminReportsRouter)
app.use('/api/v1/admin/settings', adminSettingsRouter)
app.use('/api/v1/admin/industries', industryRouter)
app.use('/api/v1/admin/services', serviceRouter)
app.use('/api/v1/candidate/dashboard', candidateDashboardRouter)
app.use('/api/v1/candidate/applications', candidateApplicationsRouter)
app.use('/api/v1/candidate/profile', candidateProfileRouter)
app.use('/api/v1/candidate/settings', candidateSettingsRouter)
app.use('/api/v1/candidate/saved-jobs', candidateSavedJobsRouter)
app.use('/api/v1/employer/jobs', employerJobsRouter)
app.use('/api/v1/employer/requirements', employerRequirementsRouter)
app.use('/api/v1/public/catalog', publicCatalogRouter)
app.use('/api/v1/public/auth', publicAuthRouter)
app.use('/api/v1/public/candidates', publicCandidatesRouter)
app.use('/api/v1/public/employers', publicEmployersRouter)
app.use('/api/v1/public/enquiries', publicEnquiriesRouter)
app.use('/api/v1/public/hiring-requests', publicHiringRequestsRouter)
app.use((_request, _response, next) => {
  next(new HttpError(404, 'ROUTE_NOT_FOUND', 'The requested route was not found.'))
})
app.use(errorHandler)

export default app
