import { Suspense, lazy } from 'react'

import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { OfflineBanner } from './components/OfflineBanner'
import { Skeleton } from './components/Skeleton'

import LearnPath from './pages/LearnPath'

const LessonPage = lazy(() => import('./pages/LessonPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ReviewPage = lazy(() => import('./pages/ReviewPage'))
const ReviewSessionPage = lazy(() => import('./pages/ReviewSessionPage'))
const PhrasebookPage = lazy(() => import('./pages/PhrasebookPage'))

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-uganda-white">
      <div className="w-full max-w-md p-4">
        <Skeleton className="mx-auto mb-4 h-8 w-32" />
        <Skeleton className="mb-2 h-4 w-full" />
        <Skeleton className="mb-2 h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <OfflineBanner />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LearnPath />} />
          <Route path="/lesson/:slug" element={<LessonPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/review/session" element={<ReviewSessionPage />} />
          <Route path="/words" element={<PhrasebookPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
