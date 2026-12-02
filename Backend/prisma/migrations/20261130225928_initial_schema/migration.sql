-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('CANDIDATE', 'EMPLOYER', 'ADMIN');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY');

-- CreateEnum
CREATE TYPE "CandidateExperienceType" AS ENUM ('FRESHER', 'EXPERIENCED');

-- CreateEnum
CREATE TYPE "CandidateStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PENDING_VERIFICATION', 'PROFILE_INCOMPLETE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "EmployerStatus" AS ENUM ('ACTIVE', 'PENDING_VERIFICATION', 'INACTIVE', 'SUSPENDED', 'REJECTED');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'APPRENTICESHIP', 'TEMPORARY');

-- CreateEnum
CREATE TYPE "WorkMode" AS ENUM ('ON_SITE', 'HYBRID', 'REMOTE');

-- CreateEnum
CREATE TYPE "SalaryType" AS ENUM ('MONTHLY', 'ANNUAL', 'NEGOTIABLE');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED', 'CLOSED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('NEW', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "RequirementStatus" AS ENUM ('SUBMITTED', 'PENDING_REVIEW', 'IN_PROGRESS', 'CANDIDATE_SOURCING', 'INTERVIEW_COORDINATION', 'COMPLETED', 'REJECTED', 'CLOSED');

-- CreateEnum
CREATE TYPE "RequirementPriority" AS ENUM ('NORMAL', 'URGENT');

-- CreateEnum
CREATE TYPE "EnquiryType" AS ENUM ('JOB_SEEKER', 'EMPLOYER', 'RECRUITMENT_SERVICES', 'GENERAL_ENQUIRY');

-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'AWAITING_RESPONSE', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "CatalogStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "AdminTheme" AS ENUM ('LIGHT', 'DARK', 'SYSTEM');

-- CreateEnum
CREATE TYPE "AdminDefaultPage" AS ENUM ('DASHBOARD', 'JOBS', 'APPLICATIONS', 'CANDIDATES');

-- CreateEnum
CREATE TYPE "AdminSidebarMode" AS ENUM ('EXPANDED', 'COLLAPSED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "mobile" VARCHAR(32),
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL,
    "termsAcceptedAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "fullName" VARCHAR(200) NOT NULL,
    "dateOfBirth" DATE,
    "gender" "Gender",
    "currentLocation" VARCHAR(200) NOT NULL,
    "preferredLocation" VARCHAR(200),
    "careerObjective" TEXT,
    "experienceType" "CandidateExperienceType" NOT NULL DEFAULT 'FRESHER',
    "status" "CandidateStatus" NOT NULL,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "resumeObjectKey" VARCHAR(512),
    "resumeFileName" VARCHAR(255),
    "resumeContentType" VARCHAR(127),
    "resumeSizeBytes" INTEGER,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "candidate_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_educations" (
    "id" UUID NOT NULL,
    "candidateProfileId" UUID NOT NULL,
    "qualification" VARCHAR(200) NOT NULL,
    "specialization" VARCHAR(200),
    "institution" VARCHAR(255),
    "university" VARCHAR(255),
    "graduationYear" VARCHAR(32),
    "score" VARCHAR(64),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "candidate_educations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_experiences" (
    "id" UUID NOT NULL,
    "candidateProfileId" UUID NOT NULL,
    "companyName" VARCHAR(255) NOT NULL,
    "jobTitle" VARCHAR(200) NOT NULL,
    "employmentType" VARCHAR(80) NOT NULL,
    "startDate" VARCHAR(64),
    "endDate" VARCHAR(64),
    "responsibilities" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "candidate_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_settings" (
    "id" UUID NOT NULL,
    "candidateProfileId" UUID NOT NULL,
    "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
    "smsNotifications" BOOLEAN NOT NULL DEFAULT false,
    "phoneContact" BOOLEAN NOT NULL DEFAULT true,
    "interviewUpdates" BOOLEAN NOT NULL DEFAULT true,
    "applicationStatusUpdates" BOOLEAN NOT NULL DEFAULT true,
    "preferredIndustries" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferredLocations" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "employmentTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "experienceLevels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "jobAlertsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "profileVisible" BOOLEAN NOT NULL DEFAULT false,
    "allowEmployerView" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "candidate_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employer_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "companyName" VARCHAR(255) NOT NULL,
    "companyLocation" VARCHAR(255) NOT NULL,
    "companyWebsite" VARCHAR(2048),
    "industry" VARCHAR(160),
    "companySize" VARCHAR(80),
    "yearEstablished" VARCHAR(32),
    "companyType" VARCHAR(100),
    "contactPerson" VARCHAR(200) NOT NULL,
    "designation" VARCHAR(160),
    "alternateMobile" VARCHAR(32),
    "country" VARCHAR(100),
    "state" VARCHAR(120),
    "city" VARCHAR(120),
    "locality" VARCHAR(160),
    "pinCode" VARCHAR(32),
    "completeAddress" TEXT,
    "aboutCompany" TEXT,
    "companyServices" TEXT,
    "hiringAreas" TEXT,
    "logoObjectKey" VARCHAR(512),
    "logoFileName" VARCHAR(255),
    "logoContentType" VARCHAR(127),
    "logoSizeBytes" INTEGER,
    "status" "EmployerStatus" NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "employer_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employer_settings" (
    "id" UUID NOT NULL,
    "employerProfileId" UUID NOT NULL,
    "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
    "smsNotifications" BOOLEAN NOT NULL DEFAULT false,
    "newApplicationAlerts" BOOLEAN NOT NULL DEFAULT true,
    "interviewUpdates" BOOLEAN NOT NULL DEFAULT true,
    "hiringRequirementUpdates" BOOLEAN NOT NULL DEFAULT true,
    "jobStatusUpdates" BOOLEAN NOT NULL DEFAULT true,
    "adnvUpdates" BOOLEAN NOT NULL DEFAULT false,
    "preferredIndustries" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferredExperience" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferredEmploymentTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "companyProfileVisible" BOOLEAN NOT NULL DEFAULT false,
    "allowCandidateContact" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "employer_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_profiles" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "fullName" VARCHAR(200) NOT NULL,
    "designation" VARCHAR(160),
    "department" VARCHAR(160),
    "photoObjectKey" VARCHAR(512),
    "photoFileName" VARCHAR(255),
    "photoContentType" VARCHAR(127),
    "photoSizeBytes" INTEGER,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_settings" (
    "id" UUID NOT NULL,
    "adminProfileId" UUID NOT NULL,
    "newCandidateRegistrations" BOOLEAN NOT NULL DEFAULT true,
    "newEmployerRegistrations" BOOLEAN NOT NULL DEFAULT true,
    "newJobSubmissions" BOOLEAN NOT NULL DEFAULT true,
    "newApplications" BOOLEAN NOT NULL DEFAULT true,
    "newHiringRequirements" BOOLEAN NOT NULL DEFAULT true,
    "newContactEnquiries" BOOLEAN NOT NULL DEFAULT true,
    "interviewUpdates" BOOLEAN NOT NULL DEFAULT true,
    "systemNotifications" BOOLEAN NOT NULL DEFAULT true,
    "websiteUpdates" BOOLEAN NOT NULL DEFAULT false,
    "emailChannel" BOOLEAN NOT NULL DEFAULT true,
    "smsChannel" BOOLEAN NOT NULL DEFAULT false,
    "inAppChannel" BOOLEAN NOT NULL DEFAULT true,
    "theme" "AdminTheme" NOT NULL DEFAULT 'LIGHT',
    "defaultPage" "AdminDefaultPage" NOT NULL DEFAULT 'DASHBOARD',
    "tableRows" INTEGER NOT NULL DEFAULT 10,
    "sidebarMode" "AdminSidebarMode" NOT NULL DEFAULT 'EXPANDED',
    "language" VARCHAR(32) NOT NULL DEFAULT 'English',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "admin_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jobs" (
    "id" UUID NOT NULL,
    "employerProfileId" UUID NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "jobCategory" VARCHAR(160) NOT NULL,
    "industry" VARCHAR(160) NOT NULL,
    "department" VARCHAR(160),
    "openings" INTEGER NOT NULL DEFAULT 1,
    "description" TEXT NOT NULL,
    "responsibilities" TEXT NOT NULL,
    "requiredSkills" TEXT NOT NULL,
    "minQualification" VARCHAR(200) NOT NULL,
    "preferredQualification" VARCHAR(200),
    "experienceLevel" VARCHAR(80) NOT NULL,
    "minExperience" DECIMAL(5,2),
    "maxExperience" DECIMAL(5,2),
    "genderPreference" VARCHAR(80) NOT NULL DEFAULT 'No Preference',
    "ageRequirement" VARCHAR(200),
    "employmentType" "EmploymentType" NOT NULL DEFAULT 'FULL_TIME',
    "workMode" "WorkMode" NOT NULL DEFAULT 'ON_SITE',
    "workLocation" VARCHAR(200) NOT NULL,
    "state" VARCHAR(120) NOT NULL,
    "city" VARCHAR(120) NOT NULL,
    "locality" VARCHAR(160),
    "salaryType" "SalaryType" NOT NULL DEFAULT 'MONTHLY',
    "minSalary" DECIMAL(12,2),
    "maxSalary" DECIMAL(12,2),
    "showSalary" BOOLEAN NOT NULL DEFAULT true,
    "benefits" TEXT,
    "workingDays" VARCHAR(160),
    "workingHours" VARCHAR(160),
    "applicationDeadline" DATE NOT NULL,
    "applicationEmail" VARCHAR(320),
    "contactPerson" VARCHAR(200) NOT NULL,
    "contactMobile" VARCHAR(32) NOT NULL,
    "instructions" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "status" "JobStatus" NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_applications" (
    "id" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "candidateProfileId" UUID,
    "applicantName" VARCHAR(200) NOT NULL,
    "applicantEmail" VARCHAR(320) NOT NULL,
    "applicantMobile" VARCHAR(32) NOT NULL,
    "dateOfBirth" DATE,
    "gender" "Gender",
    "currentLocation" VARCHAR(200) NOT NULL,
    "qualification" VARCHAR(200) NOT NULL,
    "specialization" VARCHAR(200),
    "institution" VARCHAR(255),
    "graduationYear" INTEGER,
    "experienceLevel" VARCHAR(80) NOT NULL,
    "totalExperience" VARCHAR(80),
    "previousEmployer" VARCHAR(255),
    "previousRole" VARCHAR(200),
    "skills" TEXT NOT NULL,
    "coverLetter" TEXT,
    "resumeObjectKey" VARCHAR(512) NOT NULL,
    "resumeFileName" VARCHAR(255) NOT NULL,
    "resumeContentType" VARCHAR(127) NOT NULL,
    "resumeSizeBytes" INTEGER NOT NULL,
    "consentAcceptedAt" TIMESTAMPTZ(6) NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "job_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_jobs" (
    "id" UUID NOT NULL,
    "candidateProfileId" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employer_requirements" (
    "id" UUID NOT NULL,
    "employerProfileId" UUID NOT NULL,
    "companyName" VARCHAR(255) NOT NULL,
    "contactPerson" VARCHAR(200) NOT NULL,
    "designation" VARCHAR(160),
    "officialEmail" VARCHAR(320) NOT NULL,
    "mobile" VARCHAR(32) NOT NULL,
    "companyLocation" VARCHAR(255) NOT NULL,
    "jobTitle" VARCHAR(200) NOT NULL,
    "industry" VARCHAR(160) NOT NULL,
    "department" VARCHAR(160),
    "openings" INTEGER NOT NULL DEFAULT 1,
    "employmentType" "EmploymentType" NOT NULL,
    "jobLocation" VARCHAR(200) NOT NULL,
    "workMode" "WorkMode" NOT NULL,
    "minQualification" VARCHAR(200) NOT NULL,
    "preferredQualification" VARCHAR(200),
    "experienceLevel" VARCHAR(80) NOT NULL,
    "minExperience" DECIMAL(5,2),
    "maxExperience" DECIMAL(5,2),
    "requiredSkills" TEXT NOT NULL,
    "preferredSkills" TEXT,
    "responsibilities" TEXT NOT NULL,
    "minSalary" DECIMAL(12,2),
    "maxSalary" DECIMAL(12,2),
    "salaryType" "SalaryType" NOT NULL DEFAULT 'MONTHLY',
    "benefits" TEXT,
    "expectedJoiningDate" DATE,
    "priority" "RequirementPriority" NOT NULL DEFAULT 'NORMAL',
    "requirementDescription" TEXT,
    "additionalMessage" TEXT,
    "consentAcceptedAt" TIMESTAMPTZ(6) NOT NULL,
    "status" "RequirementStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "employer_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public_hiring_requests" (
    "id" UUID NOT NULL,
    "companyName" VARCHAR(255) NOT NULL,
    "contactPerson" VARCHAR(200) NOT NULL,
    "officialEmail" VARCHAR(320) NOT NULL,
    "mobile" VARCHAR(32) NOT NULL,
    "companyLocation" VARCHAR(255) NOT NULL,
    "companyWebsite" VARCHAR(2048),
    "jobTitle" VARCHAR(200) NOT NULL,
    "industry" VARCHAR(160) NOT NULL,
    "openings" INTEGER NOT NULL,
    "employmentType" "EmploymentType" NOT NULL,
    "qualification" VARCHAR(200) NOT NULL,
    "experience" VARCHAR(80) NOT NULL,
    "salaryRange" VARCHAR(200),
    "jobLocation" VARCHAR(200) NOT NULL,
    "jobDescription" TEXT NOT NULL,
    "requiredSkills" TEXT,
    "additionalMessage" TEXT,
    "consentAcceptedAt" TIMESTAMPTZ(6) NOT NULL,
    "status" "RequirementStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "public_hiring_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_enquiries" (
    "id" UUID NOT NULL,
    "fullName" VARCHAR(200) NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "mobile" VARCHAR(32) NOT NULL,
    "enquiryType" "EnquiryType" NOT NULL,
    "subject" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "consentAcceptedAt" TIMESTAMPTZ(6) NOT NULL,
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "internalNotes" TEXT,
    "responseNotes" TEXT,
    "submittedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "contact_enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "industries" (
    "id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "description" VARCHAR(300) NOT NULL,
    "iconName" VARCHAR(80) NOT NULL,
    "exampleRoles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "displayOrder" INTEGER NOT NULL,
    "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "industries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "shortDescription" VARCHAR(250) NOT NULL,
    "fullDescription" VARCHAR(600),
    "iconName" VARCHAR(80) NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "status" "CatalogStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_profiles_userId_key" ON "candidate_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_profiles_resumeObjectKey_key" ON "candidate_profiles"("resumeObjectKey");

-- CreateIndex
CREATE INDEX "candidate_profiles_status_idx" ON "candidate_profiles"("status");

-- CreateIndex
CREATE INDEX "candidate_profiles_currentLocation_idx" ON "candidate_profiles"("currentLocation");

-- CreateIndex
CREATE INDEX "candidate_educations_candidateProfileId_idx" ON "candidate_educations"("candidateProfileId");

-- CreateIndex
CREATE INDEX "candidate_experiences_candidateProfileId_idx" ON "candidate_experiences"("candidateProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_settings_candidateProfileId_key" ON "candidate_settings"("candidateProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "employer_profiles_userId_key" ON "employer_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "employer_profiles_logoObjectKey_key" ON "employer_profiles"("logoObjectKey");

-- CreateIndex
CREATE INDEX "employer_profiles_status_idx" ON "employer_profiles"("status");

-- CreateIndex
CREATE INDEX "employer_profiles_industry_idx" ON "employer_profiles"("industry");

-- CreateIndex
CREATE UNIQUE INDEX "employer_settings_employerProfileId_key" ON "employer_settings"("employerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_profiles_userId_key" ON "admin_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_profiles_photoObjectKey_key" ON "admin_profiles"("photoObjectKey");

-- CreateIndex
CREATE UNIQUE INDEX "admin_settings_adminProfileId_key" ON "admin_settings"("adminProfileId");

-- CreateIndex
CREATE INDEX "jobs_employerProfileId_status_idx" ON "jobs"("employerProfileId", "status");

-- CreateIndex
CREATE INDEX "jobs_status_createdAt_idx" ON "jobs"("status", "createdAt");

-- CreateIndex
CREATE INDEX "jobs_industry_status_idx" ON "jobs"("industry", "status");

-- CreateIndex
CREATE INDEX "jobs_city_idx" ON "jobs"("city");

-- CreateIndex
CREATE INDEX "jobs_applicationDeadline_idx" ON "jobs"("applicationDeadline");

-- CreateIndex
CREATE UNIQUE INDEX "job_applications_resumeObjectKey_key" ON "job_applications"("resumeObjectKey");

-- CreateIndex
CREATE INDEX "job_applications_jobId_status_idx" ON "job_applications"("jobId", "status");

-- CreateIndex
CREATE INDEX "job_applications_candidateProfileId_createdAt_idx" ON "job_applications"("candidateProfileId", "createdAt");

-- CreateIndex
CREATE INDEX "job_applications_status_createdAt_idx" ON "job_applications"("status", "createdAt");

-- CreateIndex
CREATE INDEX "saved_jobs_jobId_idx" ON "saved_jobs"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "saved_jobs_candidateProfileId_jobId_key" ON "saved_jobs"("candidateProfileId", "jobId");

-- CreateIndex
CREATE INDEX "employer_requirements_employerProfileId_status_idx" ON "employer_requirements"("employerProfileId", "status");

-- CreateIndex
CREATE INDEX "employer_requirements_status_submittedAt_idx" ON "employer_requirements"("status", "submittedAt");

-- CreateIndex
CREATE INDEX "public_hiring_requests_status_submittedAt_idx" ON "public_hiring_requests"("status", "submittedAt");

-- CreateIndex
CREATE INDEX "contact_enquiries_status_submittedAt_idx" ON "contact_enquiries"("status", "submittedAt");

-- CreateIndex
CREATE UNIQUE INDEX "industries_slug_key" ON "industries"("slug");

-- CreateIndex
CREATE INDEX "industries_status_displayOrder_idx" ON "industries"("status", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "services_slug_key" ON "services"("slug");

-- CreateIndex
CREATE INDEX "services_status_displayOrder_idx" ON "services"("status", "displayOrder");

-- AddForeignKey
ALTER TABLE "candidate_profiles" ADD CONSTRAINT "candidate_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_educations" ADD CONSTRAINT "candidate_educations_candidateProfileId_fkey" FOREIGN KEY ("candidateProfileId") REFERENCES "candidate_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_experiences" ADD CONSTRAINT "candidate_experiences_candidateProfileId_fkey" FOREIGN KEY ("candidateProfileId") REFERENCES "candidate_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_settings" ADD CONSTRAINT "candidate_settings_candidateProfileId_fkey" FOREIGN KEY ("candidateProfileId") REFERENCES "candidate_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employer_profiles" ADD CONSTRAINT "employer_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employer_settings" ADD CONSTRAINT "employer_settings_employerProfileId_fkey" FOREIGN KEY ("employerProfileId") REFERENCES "employer_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_profiles" ADD CONSTRAINT "admin_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_settings" ADD CONSTRAINT "admin_settings_adminProfileId_fkey" FOREIGN KEY ("adminProfileId") REFERENCES "admin_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_employerProfileId_fkey" FOREIGN KEY ("employerProfileId") REFERENCES "employer_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_candidateProfileId_fkey" FOREIGN KEY ("candidateProfileId") REFERENCES "candidate_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_candidateProfileId_fkey" FOREIGN KEY ("candidateProfileId") REFERENCES "candidate_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employer_requirements" ADD CONSTRAINT "employer_requirements_employerProfileId_fkey" FOREIGN KEY ("employerProfileId") REFERENCES "employer_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
