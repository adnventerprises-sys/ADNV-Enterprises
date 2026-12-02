import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import {
  getCandidateProfile,
  updateCandidateProfile,
  type CandidateProfileData,
} from '../../services/candidatePortal'

interface EducationEntry {
  id: string
  qualification: string
  specialization: string
  institution: string
  university: string
  graduationYear: string
  score: string
}

interface ExperienceEntry {
  id: string
  companyName: string
  jobTitle: string
  employmentType: string
  startDate: string
  endDate: string
  responsibilities: string
}

interface ProfileState {
  fullName: string
  email: string
  mobile: string
  dob: string
  gender: string
  currentLocation: string
  preferredLocation: string
  careerObjective: string
  experienceType: 'Fresher' | 'Experienced'
  educations: EducationEntry[]
  experiences: ExperienceEntry[]
  skills: string[]
}

const INITIAL_PROFILE: ProfileState = {
  fullName: '',
  email: '',
  mobile: '',
  dob: '',
  gender: '',
  currentLocation: '',
  preferredLocation: '',
  careerObjective: '',
  experienceType: 'Fresher',
  educations: [],
  experiences: [],
  skills: [],
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx']

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error('Resume could not be read.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Resume could not be read.'))
        return
      }
      const separator = reader.result.indexOf(',')
      if (separator < 0) {
        reject(new Error('Resume could not be read.'))
        return
      }
      resolve(reader.result.slice(separator + 1))
    }
    reader.readAsDataURL(file)
  })
}

function toProfileState(data: CandidateProfileData): ProfileState {
  const genderLabels: Record<string, string> = {
    MALE: 'Male',
    FEMALE: 'Female',
    OTHER: 'Other',
    PREFER_NOT_TO_SAY: 'Prefer not to say',
  }
  return {
    fullName: data.fullName,
    email: data.email,
    mobile: data.mobile,
    dob: data.dateOfBirth,
    gender: genderLabels[data.gender] ?? '',
    currentLocation: data.currentLocation,
    preferredLocation: data.preferredLocation,
    careerObjective: data.careerObjective,
    experienceType: data.experienceType,
    skills: data.skills,
    educations: data.educations.map((education) => ({
      id: education.id,
      qualification: education.qualification,
      specialization: education.specialization ?? '',
      institution: education.institution ?? '',
      university: education.university ?? '',
      graduationYear: education.graduationYear ?? '',
      score: education.score ?? '',
    })),
    experiences: data.experiences.map((experience) => ({
      id: experience.id,
      companyName: experience.companyName,
      jobTitle: experience.jobTitle,
      employmentType: experience.employmentType,
      startDate: experience.startDate ?? '',
      endDate: experience.endDate ?? '',
      responsibilities: experience.responsibilities ?? '',
    })),
  }
}

export function CandidateProfile() {
  const [profile, setProfile] = useState<ProfileState>(INITIAL_PROFILE)
  const [existingResumeFileName, setExistingResumeFileName] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [removeExistingResume, setRemoveExistingResume] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const [skillError, setSkillError] = useState<string | undefined>(undefined)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeError, setResumeError] = useState<string | undefined>(undefined)
  const [formError, setFormError] = useState<string | undefined>(undefined)
  const [saveMessage, setSaveMessage] = useState<string | undefined>(undefined)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    void getCandidateProfile(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setProfile(toProfileState(data))
        setExistingResumeFileName(data.resumeFileName)
        setFormError(undefined)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setFormError(error instanceof Error ? error.message : 'Profile could not be loaded.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const completionPercentage = useMemo(() => {
    const checks = [
      Boolean(profile.fullName.trim()),
      Boolean(profile.email.trim()),
      Boolean(profile.mobile.trim()),
      Boolean(profile.currentLocation.trim()),
      Boolean(profile.careerObjective.trim()),
      profile.educations.length > 0 && Boolean(profile.educations[0].qualification.trim()),
      profile.experienceType === 'Fresher' || profile.experiences.length > 0,
      profile.skills.length > 0,
      Boolean(resumeFile || (existingResumeFileName && !removeExistingResume)),
    ]
    const completed = checks.filter(Boolean).length
    return Math.round((completed / checks.length) * 100)
  }, [profile, resumeFile, existingResumeFileName, removeExistingResume])

  const updateField = <K extends keyof ProfileState>(
    key: K,
    value: ProfileState[K]
  ) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
    setSaveMessage(undefined)
  }

  const addEducation = () => {
    setProfile((prev) => ({
      ...prev,
      educations: [
        ...prev.educations,
        {
          id: `edu-${Date.now()}`,
          qualification: '',
          specialization: '',
          institution: '',
          university: '',
          graduationYear: '',
          score: '',
        },
      ],
    }))
  }

  const updateEducation = (
    id: string,
    field: keyof EducationEntry,
    value: string
  ) => {
    setProfile((prev) => ({
      ...prev,
      educations: prev.educations.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }))
  }

  const removeEducation = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      educations: prev.educations.filter((edu) => edu.id !== id),
    }))
  }

  const addExperience = () => {
    setProfile((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          companyName: '',
          jobTitle: '',
          employmentType: 'Full-time',
          startDate: '',
          endDate: '',
          responsibilities: '',
        },
      ],
    }))
  }

  const updateExperience = (
    id: string,
    field: keyof ExperienceEntry,
    value: string
  ) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }))
  }

  const removeExperience = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== id),
    }))
  }

  const handleAddSkill = () => {
    const trimmed = newSkill.trim()
    if (!trimmed) return
    const exists = profile.skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    )
    if (exists) {
      setSkillError('This skill is already added.')
      return
    }
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }))
    setNewSkill('')
    setSkillError(undefined)
  }

  const removeSkill = (skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }))
  }

  const handleResumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const lower = file.name.toLowerCase()
    const validExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))
    if (!validExt) {
      setResumeFile(null)
      setResumeError('Only PDF and DOCX files are accepted.')
      return
    }
    if (file.size > MAX_RESUME_BYTES) {
      setResumeFile(null)
      setResumeError('Resume file size must be 5 MB or smaller.')
      return
    }
    setResumeFile(file)
    setRemoveExistingResume(false)
    setResumeError(undefined)
  }

  const removeResume = () => {
    setResumeFile(null)
    setResumeError(undefined)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!profile.fullName.trim()) {
      setFormError('Full Name is required.')
      return
    }
    if (
      profile.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
    ) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (
      profile.mobile.trim() &&
      !/^[6-9]\d{9}$/.test(profile.mobile.trim())
    ) {
      setFormError('Please enter a valid 10-digit Indian mobile number.')
      return
    }

    setFormError(undefined)
    setSaveMessage(undefined)
    setIsSaving(true)
    try {
      const resume = resumeFile
        ? {
            fileName: resumeFile.name,
            contentType: resumeFile.type,
            dataBase64: await readFileAsBase64(resumeFile),
          }
        : undefined
      const saved = await updateCandidateProfile({
        fullName: profile.fullName.trim(),
        mobile: profile.mobile.trim(),
        dateOfBirth: profile.dob || null,
        gender:
          profile.gender === 'Male'
            ? 'MALE'
            : profile.gender === 'Female'
              ? 'FEMALE'
              : profile.gender === 'Other'
                ? 'OTHER'
                : profile.gender === 'Prefer not to say'
                  ? 'PREFER_NOT_TO_SAY'
                  : null,
        currentLocation: profile.currentLocation.trim(),
        preferredLocation: profile.preferredLocation.trim() || null,
        careerObjective: profile.careerObjective.trim() || null,
        experienceType: profile.experienceType === 'Fresher' ? 'FRESHER' : 'EXPERIENCED',
        skills: profile.skills.map((skill) => skill.trim()).filter(Boolean),
        educations: profile.educations.map((education) => ({
          qualification: education.qualification.trim(),
          specialization: education.specialization.trim() || null,
          institution: education.institution.trim() || null,
          university: education.university.trim() || null,
          graduationYear: education.graduationYear.trim() || null,
          score: education.score.trim() || null,
        })),
        experiences: profile.experiences.map((experience) => ({
          companyName: experience.companyName.trim(),
          jobTitle: experience.jobTitle.trim(),
          employmentType: experience.employmentType.trim(),
          startDate: experience.startDate.trim() || null,
          endDate: experience.endDate.trim() || null,
          responsibilities: experience.responsibilities.trim() || null,
        })),
        ...(resume ? { resume } : {}),
        removeResume: removeExistingResume,
      })
      setProfile(toProfileState(saved))
      setExistingResumeFileName(saved.resumeFileName)
      setResumeFile(null)
      setRemoveExistingResume(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setSaveMessage('Your candidate profile was saved.')
      setIsEditing(false)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Profile could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = async () => {
    setFormError(undefined)
    setSaveMessage(undefined)
    setResumeFile(null)
    setResumeError(undefined)
    setRemoveExistingResume(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
    try {
      const saved = await getCandidateProfile()
      setProfile(toProfileState(saved))
      setExistingResumeFileName(saved.resumeFileName)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Profile could not be reloaded.')
    }
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 disabled:bg-background/60 disabled:text-text-secondary'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/candidate/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Profile Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="primary">Candidate Profile</Badge>
              <Badge variant="neutral">{profile.fullName || 'Your Profile'}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-primary">My Profile</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage your personal information, educational qualifications, skills, and
              career details.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditing((prev) => !prev)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>{isEditing ? 'Preview Mode' : 'Edit Profile'}</span>
          </Button>
        </div>
      </Card>

      {/* Profile Completion Indicator */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-primary">Profile Completion</span>
          <span className="font-bold text-secondary">{completionPercentage}%</span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-background">
          <div
            className="h-full rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-text-secondary">
          Calculated from your saved profile information.
        </p>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Personal Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profName" className={labelClass}>
                Full Name
              </label>
              <input
                id="profName"
                type="text"
                disabled={!isEditing}
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profEmail" className={labelClass}>
                Email Address
              </label>
              <input
                id="profEmail"
                type="email"
                disabled
                value={profile.email}
                placeholder="you@example.com"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-text-secondary">
                Email changes are unavailable until email verification is configured.
              </p>
            </div>

            <div>
              <label htmlFor="profMobile" className={labelClass}>
                Mobile Number
              </label>
              <input
                id="profMobile"
                type="tel"
                maxLength={10}
                disabled={!isEditing}
                value={profile.mobile}
                onChange={(e) =>
                  updateField('mobile', e.target.value.replace(/\D/g, ''))
                }
                placeholder="10-digit mobile number"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profDob" className={labelClass}>
                Date of Birth
              </label>
              <input
                id="profDob"
                type="date"
                disabled={!isEditing}
                value={profile.dob}
                onChange={(e) => updateField('dob', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profGender" className={labelClass}>
                Gender
              </label>
              <select
                id="profGender"
                disabled={!isEditing}
                value={profile.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                className={inputClass}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label htmlFor="profLocation" className={labelClass}>
                Current Location
              </label>
              <input
                id="profLocation"
                type="text"
                disabled={!isEditing}
                value={profile.currentLocation}
                onChange={(e) => updateField('currentLocation', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profPrefLocation" className={labelClass}>
                Preferred Job Location
              </label>
              <input
                id="profPrefLocation"
                type="text"
                disabled={!isEditing}
                value={profile.preferredLocation}
                onChange={(e) => updateField('preferredLocation', e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="profObjective" className={labelClass}>
                Career Objective
              </label>
              <textarea
                id="profObjective"
                rows={3}
                disabled={!isEditing}
                value={profile.careerObjective}
                onChange={(e) => updateField('careerObjective', e.target.value)}
                placeholder="Briefly describe your career goals"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 disabled:bg-background/60"
              />
            </div>
          </div>
        </Card>

        {/* Educational Information */}
        <Card hoverable={false}>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-primary">
              Educational Information
            </h2>
            {isEditing && (
              <Button type="button" variant="outline" size="sm" onClick={addEducation}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Education</span>
              </Button>
            )}
          </div>

          <div className="mt-5 space-y-5">
            {profile.educations.map((edu, index) => (
              <div
                key={edu.id}
                className="rounded-xl border border-border bg-background/50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-primary">
                    Education #{index + 1}
                  </span>
                  {isEditing && profile.educations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.qualification}
                    onChange={(e) =>
                      updateEducation(edu.id, 'qualification', e.target.value)
                    }
                    placeholder="Qualification (e.g. Diploma, B.Tech)"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.specialization}
                    onChange={(e) =>
                      updateEducation(edu.id, 'specialization', e.target.value)
                    }
                    placeholder="Specialization"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.institution}
                    onChange={(e) =>
                      updateEducation(edu.id, 'institution', e.target.value)
                    }
                    placeholder="College / Institution"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.university}
                    onChange={(e) =>
                      updateEducation(edu.id, 'university', e.target.value)
                    }
                    placeholder="University"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.graduationYear}
                    onChange={(e) =>
                      updateEducation(edu.id, 'graduationYear', e.target.value)
                    }
                    placeholder="Graduation Year"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={edu.score}
                    onChange={(e) =>
                      updateEducation(edu.id, 'score', e.target.value)
                    }
                    placeholder="Percentage / CGPA"
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Work Experience */}
        <Card hoverable={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h2 className="text-lg font-bold text-primary">Work Experience</h2>
            <div className="flex items-center gap-2">
              {(['Fresher', 'Experienced'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  disabled={!isEditing}
                  onClick={() => updateField('experienceType', type)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    profile.experienceType === type
                      ? 'bg-primary text-white'
                      : 'border border-border bg-surface text-text-secondary'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {profile.experienceType === 'Fresher' ? (
            <p className="mt-4 text-sm text-text-secondary">
              You have selected <strong>Fresher</strong>. You can switch to
              Experienced above if you have prior work experience to add.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addExperience}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Experience</span>
                </Button>
              )}

              {profile.experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-border bg-background/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-primary">
                      Experience #{index + 1}
                    </span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={exp.companyName}
                      onChange={(e) =>
                        updateExperience(exp.id, 'companyName', e.target.value)
                      }
                      placeholder="Company Name"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={exp.jobTitle}
                      onChange={(e) =>
                        updateExperience(exp.id, 'jobTitle', e.target.value)
                      }
                      placeholder="Job Title"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={exp.startDate}
                      onChange={(e) =>
                        updateExperience(exp.id, 'startDate', e.target.value)
                      }
                      placeholder="Start Date (e.g. Jan 2023)"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={exp.endDate}
                      onChange={(e) =>
                        updateExperience(exp.id, 'endDate', e.target.value)
                      }
                      placeholder="End Date (or Present)"
                      className={inputClass}
                    />
                    <textarea
                      rows={2}
                      disabled={!isEditing}
                      value={exp.responsibilities}
                      onChange={(e) =>
                        updateExperience(exp.id, 'responsibilities', e.target.value)
                      }
                      placeholder="Job Responsibilities"
                      className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark sm:col-span-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Skills Section */}
        <Card hoverable={false}>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-primary">Skills</h2>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {skill}
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full p-0.5 hover:bg-primary/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          {isEditing && (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => {
                  setNewSkill(e.target.value)
                  if (skillError) setSkillError(undefined)
                }}
                placeholder="Add a skill"
                className="h-10 flex-1 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleAddSkill}>
                Add Skill
              </Button>
            </div>
          )}
          {skillError && <p className="mt-1.5 text-xs text-error">{skillError}</p>}
        </Card>

        {/* Resume Section */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Resume
          </h2>
          <p className="mt-2 text-xs text-text-secondary">
            Accepted formats: PDF, DOCX. Maximum file size: 5 MB.
          </p>

          <div className="mt-4">
            {!resumeFile && (!existingResumeFileName || removeExistingResume) ? (
              <label
                htmlFor="profileResume"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/60 p-6 text-center hover:border-secondary"
              >
                <Upload className="h-7 w-7 text-secondary" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-primary">
                  Select Resume File
                </span>
                <input
                  ref={fileInputRef}
                  id="profileResume"
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-secondary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-text-dark">
                    {resumeFile?.name ?? existingResumeFileName}
                    </p>
                    <p className="text-xs text-text-secondary">
                    {resumeFile
                      ? `${resumeFile.type || 'Document'} · ${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB`
                      : 'Saved resume'}
                    </p>
                  </div>
                </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (resumeFile) {
                    removeResume()
                  } else {
                    setRemoveExistingResume(true)
                  }
                }}
              >
                  Remove
                </Button>
              </div>
            )}
            {removeExistingResume && (
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-text-secondary">
              <span>The saved resume will be removed when you save your profile.</span>
              <button
                type="button"
                className="font-semibold text-secondary"
                onClick={() => setRemoveExistingResume(false)}
              >
                Undo
              </button>
              </div>
            )}
            {resumeError && <p className="mt-2 text-xs text-error">{resumeError}</p>}
          </div>
        </Card>

        {/* Feedback & Actions */}
        {formError && (
          <p role="alert" className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error">
            {formError}
          </p>
        )}
        {saveMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button type="button" variant="outline" size="md" onClick={() => void handleCancel()} disabled={isLoading || isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" isLoading={isSaving} disabled={isLoading}>
            {isLoading ? 'Loading Profile...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
