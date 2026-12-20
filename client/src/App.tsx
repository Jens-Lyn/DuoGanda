import { BrowserRouter, Route, Routes } from 'react-router-dom'

import LearnPath from './pages/LearnPath'
import LessonPage from './pages/LessonPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LearnPath />} />
        <Route path="/lesson/:slug" element={<LessonPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
