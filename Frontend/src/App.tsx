import { WhatsAppButton } from './components/ui'
import { JobsProvider } from './context/JobsContext'
import { SavedJobsProvider } from './context/SavedJobsContext'
import { AppRouter } from './routes/AppRouter'

export function App() {
  return (
    <JobsProvider>
      <SavedJobsProvider>
        <AppRouter />
        <WhatsAppButton />
      </SavedJobsProvider>
    </JobsProvider>
  )
}

export default App
