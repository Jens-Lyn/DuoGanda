import { BrowserRouter, Route, Routes } from 'react-router-dom'

import LearnPath from './pages/LearnPath'
import LessonPage from './pages/LessonPage'
import PhrasebookPage from './pages/PhrasebookPage'
import ProfilePage from './pages/ProfilePage'
import ReviewPage from './pages/ReviewPage'
import ReviewSessionPage from './pages/ReviewSessionPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LearnPath />} />
        <Route path="/lesson/:slug" element={<LessonPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/review/session" element={<ReviewSessionPage />} />
        <Route path="/words" element={<PhrasebookPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
