import { Router } from 'express'
import {
  listPublicIndustries,
  listPublicServices,
} from '../controllers/publicCatalog.controller.js'

export const publicCatalogRouter = Router()

publicCatalogRouter.get('/industries', listPublicIndustries)
publicCatalogRouter.get('/services', listPublicServices)
