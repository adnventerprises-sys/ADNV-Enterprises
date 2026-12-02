import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Container } from '../components/ui'
import { AdminDashboardLayout } from '../layouts/AdminDashboardLayout'
import { CandidateDashboardLayout } from '../layouts/CandidateDashboardLayout'
import { EmployerDashboardLayout } from '../layouts/EmployerDashboardLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { RequireAdmin } from '../components/admin/RequireAdmin'
import { RequireCandidate } from '../components/candidate/RequireCandidate'
import { RequireEmployer } from '../components/employer/RequireEmployer'

const AdminApplications = lazy(() =>
  import('../pages/admin/AdminApplications').then(({ AdminApplications }) => ({ default: AdminApplications })),
)
const AdminCandidates = lazy(() =>
  import('../pages/admin/AdminCandidates').then(({ AdminCandidates }) => ({ default: AdminCandidates })),
)
const AdminDashboard = lazy(() =>
  import('../pages/admin/AdminDashboard').then(({ AdminDashboard }) => ({ default: AdminDashboard })),
)
const AdminEmployers = lazy(() =>
  import('../pages/admin/AdminEmployers').then(({ AdminEmployers }) => ({ default: AdminEmployers })),
)
const AdminEnquiries = lazy(() =>
  import('../pages/admin/AdminEnquiries').then(({ AdminEnquiries }) => ({ default: AdminEnquiries })),
)
const AdminIndustries = lazy(() =>
  import('../pages/admin/AdminIndustries').then(({ AdminIndustries }) => ({ default: AdminIndustries })),
)
const AdminLogin = lazy(() =>
  import('../pages/admin/AdminLogin').then(({ AdminLogin }) => ({ default: AdminLogin })),
)
const AdminJobs = lazy(() =>
  import('../pages/admin/AdminJobs').then(({ AdminJobs }) => ({ default: AdminJobs })),
)
const AdminReports = lazy(() =>
  import('../pages/admin/AdminReports').then(({ AdminReports }) => ({ default: AdminReports })),
)
const AdminRequirements = lazy(() =>
  import('../pages/admin/AdminRequirements').then(({ AdminRequirements }) => ({ default: AdminRequirements })),
)
const AdminServices = lazy(() =>
  import('../pages/admin/AdminServices').then(({ AdminServices }) => ({ default: AdminServices })),
)
const AdminSettings = lazy(() =>
  import('../pages/admin/AdminSettings').then(({ AdminSettings }) => ({ default: AdminSettings })),
)
const Register = lazy(() =>
  import('../pages/auth/Register').then(({ Register }) => ({ default: Register })),
)
const Login = lazy(() =>
  import('../pages/auth/Login').then(({ Login }) => ({ default: Login })),
)
const CandidateDashboard = lazy(() =>
  import('../pages/candidate/CandidateDashboard').then(({ CandidateDashboard }) => ({ default: CandidateDashboard })),
)
const CandidateProfile = lazy(() =>
  import('../pages/candidate/CandidateProfile').then(({ CandidateProfile }) => ({ default: CandidateProfile })),
)
const CandidateSettings = lazy(() =>
  import('../pages/candidate/CandidateSettings').then(({ CandidateSettings }) => ({ default: CandidateSettings })),
)
const MyApplications = lazy(() =>
  import('../pages/candidate/MyApplications').then(({ MyApplications }) => ({ default: MyApplications })),
)
const SavedJobs = lazy(() =>
  import('../pages/candidate/SavedJobs').then(({ SavedJobs }) => ({ default: SavedJobs })),
)
const EmployerApplications = lazy(() =>
  import('../pages/employer/EmployerApplications').then(({ EmployerApplications }) => ({ default: EmployerApplications })),
)
const EmployerDashboard = lazy(() =>
  import('../pages/employer/EmployerDashboard').then(({ EmployerDashboard }) => ({ default: EmployerDashboard })),
)
const EmployerProfile = lazy(() =>
  import('../pages/employer/EmployerProfile').then(({ EmployerProfile }) => ({ default: EmployerProfile })),
)
const EmployerSettings = lazy(() =>
  import('../pages/employer/EmployerSettings').then(({ EmployerSettings }) => ({ default: EmployerSettings })),
)
const FindCandidates = lazy(() =>
  import('../pages/employer/FindCandidates').then(({ FindCandidates }) => ({ default: FindCandidates })),
)
const HiringRequirements = lazy(() =>
  import('../pages/employer/HiringRequirements').then(({ HiringRequirements }) => ({ default: HiringRequirements })),
)
const ManageJobs = lazy(() =>
  import('../pages/employer/ManageJobs').then(({ ManageJobs }) => ({ default: ManageJobs })),
)
const PostJob = lazy(() =>
  import('../pages/employer/PostJob').then(({ PostJob }) => ({ default: PostJob })),
)
const JobApplication = lazy(() =>
  import('../pages/jobs/JobApplication').then(({ JobApplication }) => ({ default: JobApplication })),
)
const JobDetails = lazy(() =>
  import('../pages/jobs/JobDetails').then(({ JobDetails }) => ({ default: JobDetails })),
)
const Jobs = lazy(() =>
  import('../pages/jobs/Jobs').then(({ Jobs }) => ({ default: Jobs })),
)
const About = lazy(() =>
  import('../pages/public/About').then(({ About }) => ({ default: About })),
)
const Contact = lazy(() =>
  import('../pages/public/Contact').then(({ Contact }) => ({ default: Contact })),
)
const Employers = lazy(() =>
  import('../pages/public/Employers').then(({ Employers }) => ({ default: Employers })),
)
const Home = lazy(() =>
  import('../pages/public/Home').then(({ Home }) => ({ default: Home })),
)
const ServicesAndIndustries = lazy(() =>
  import('../pages/public/ServicesAndIndustries').then(({ ServicesAndIndustries }) => ({ default: ServicesAndIndustries })),
)

function PlaceholderPage({ title }: { title: string }) {
  return (
    <Container className="py-16">
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      <p className="mt-2 text-sm text-text-secondary">
        This page is ready for content implementation.
      </p>
    </Container>
  )
}

function PageLoading() {
  return (
    <Container className="py-16">
      <p role="status" className="text-sm text-text-secondary">
        Loading page...
      </p>
    </Container>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services-industries" element={<ServicesAndIndustries />} />
          <Route path="/services" element={<ServicesAndIndustries />} />

          {/* Services */}
          <Route path="/services/permanent-recruitment" element={<ServicesAndIndustries />} />
          <Route path="/services/contract-staffing" element={<ServicesAndIndustries />} />
          <Route path="/services/payroll-staffing" element={<ServicesAndIndustries />} />
          <Route path="/services/manpower-outsourcing" element={<ServicesAndIndustries />} />
          <Route path="/services/apprentice-recruitment" element={<ServicesAndIndustries />} />
          <Route path="/services/industry-specific-recruitment" element={<ServicesAndIndustries />} />

          {/* Industries */}
          <Route path="/industries" element={<ServicesAndIndustries />} />
          <Route path="/industries/pharmaceutical" element={<ServicesAndIndustries />} />
          <Route path="/industries/chemical" element={<ServicesAndIndustries />} />
          <Route path="/industries/manufacturing" element={<ServicesAndIndustries />} />
          <Route path="/industries/bpo" element={<ServicesAndIndustries />} />
          <Route path="/industries/hr-and-non-it" element={<ServicesAndIndustries />} />

          {/* Core Public & Action Routes */}
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/jobs/:id/apply" element={<JobApplication />} />
          <Route path="/employers" element={<Employers />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
        </Route>

        {/* Candidate Dashboard Routes */}
        <Route
          element={
            <RequireCandidate>
              <CandidateDashboardLayout />
            </RequireCandidate>
          }
        >
          <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
          <Route path="/candidate/profile" element={<CandidateProfile />} />
          <Route path="/candidate/applications" element={<MyApplications />} />
          <Route path="/candidate/saved-jobs" element={<SavedJobs />} />
          <Route path="/candidate/settings" element={<CandidateSettings />} />
        </Route>

        {/* Employer Dashboard Routes */}
        <Route
          element={
            <RequireEmployer>
              <EmployerDashboardLayout />
            </RequireEmployer>
          }
        >
          <Route path="/employer/dashboard" element={<EmployerDashboard />} />
          <Route path="/employer/profile" element={<EmployerProfile />} />
          <Route path="/employer/post-job" element={<PostJob />} />
          <Route path="/employer/jobs" element={<ManageJobs />} />
          <Route path="/employer/applications" element={<EmployerApplications />} />
          <Route path="/employer/candidates" element={<FindCandidates />} />
          <Route path="/employer/requirements" element={<HiringRequirements />} />
          <Route path="/employer/settings" element={<EmployerSettings />} />
        </Route>

        {/* Admin Portal Routes */}
        <Route element={<AdminDashboardLayout />}>
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <RequireAdmin>
                <AdminJobs />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/jobs/new"
            element={
              <RequireAdmin>
                <PostJob mode="admin" />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/jobs/:id/edit"
            element={
              <RequireAdmin>
                <PostJob mode="admin" />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/candidates"
            element={
              <RequireAdmin>
                <AdminCandidates />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/employers"
            element={
              <RequireAdmin>
                <AdminEmployers />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/applications"
            element={
              <RequireAdmin>
                <AdminApplications />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/industries"
            element={
              <RequireAdmin>
                <AdminIndustries />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/services"
            element={
              <RequireAdmin>
                <AdminServices />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/requirements"
            element={
              <RequireAdmin>
                <AdminRequirements />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/enquiries"
            element={
              <RequireAdmin>
                <AdminEnquiries />
              </RequireAdmin>
            }
          />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route
            path="/admin/settings"
            element={
              <RequireAdmin>
                <AdminSettings />
              </RequireAdmin>
            }
          />
        </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
