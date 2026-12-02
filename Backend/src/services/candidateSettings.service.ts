import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type { CandidateSettingsUpdateInput } from '../validators/candidatePortal.validator.js'

async function getProfileId(userId: string): Promise<string> {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: { id: true },
  })
  if (!profile) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }
  return profile.id
}

export async function getCandidateSettings(userId: string) {
  const candidateProfileId = await getProfileId(userId)
  const settings = await prisma.candidateSettings.upsert({
    where: { candidateProfileId },
    create: { candidateProfileId },
    update: {},
  })
  return {
    emailNotifications: settings.emailNotifications,
    smsNotifications: settings.smsNotifications,
    phoneContact: settings.phoneContact,
    interviewUpdates: settings.interviewUpdates,
    applicationStatusUpdates: settings.applicationStatusUpdates,
    preferredIndustries: settings.preferredIndustries,
    preferredLocations: settings.preferredLocations,
    employmentTypes: settings.employmentTypes,
    experienceLevels: settings.experienceLevels,
    jobAlertsEnabled: settings.jobAlertsEnabled,
    profileVisible: settings.profileVisible,
    allowEmployerView: settings.allowEmployerView,
  }
}

export async function updateCandidateSettings(
  userId: string,
  input: CandidateSettingsUpdateInput,
) {
  const candidateProfileId = await getProfileId(userId)
  const settings = await prisma.candidateSettings.upsert({
    where: { candidateProfileId },
    create: { candidateProfileId, ...input },
    update: input,
  })
  return {
    emailNotifications: settings.emailNotifications,
    smsNotifications: settings.smsNotifications,
    phoneContact: settings.phoneContact,
    interviewUpdates: settings.interviewUpdates,
    applicationStatusUpdates: settings.applicationStatusUpdates,
    preferredIndustries: settings.preferredIndustries,
    preferredLocations: settings.preferredLocations,
    employmentTypes: settings.employmentTypes,
    experienceLevels: settings.experienceLevels,
    jobAlertsEnabled: settings.jobAlertsEnabled,
    profileVisible: settings.profileVisible,
    allowEmployerView: settings.allowEmployerView,
  }
}
