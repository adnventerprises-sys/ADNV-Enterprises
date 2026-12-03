import type {
  AdminApplicationRecord,
  AdminApplicationStatus,
} from '../components/admin/AdminApplicationDetailsModal'
import { apiRequest } from './api'

export type ApplicationStatusEmailStatus =
  | 'sent'
  | 'not_configured'
  | 'failed'
  | 'skipped'

export interface AdminApplicationStatusUpdateResponse extends AdminApplicationRecord {
  emailNotification: {
    status: ApplicationStatusEmailStatus
    recipient: string
  }
}

export function updateAdminApplicationStatus(
  id: string,
  status: AdminApplicationStatus,
): Promise<AdminApplicationStatusUpdateResponse> {
  return apiRequest<AdminApplicationStatusUpdateResponse>(
    `/admin/applications/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}
