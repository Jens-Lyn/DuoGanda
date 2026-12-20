import { BrowserRouter, Route, Routes } from 'react-router-dom'

import LearnPath from './pages/LearnPath'
import LessonPage from './pages/LessonPage'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LearnPath />} />
        <Route path="/lesson/:slug" element={<LessonPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
