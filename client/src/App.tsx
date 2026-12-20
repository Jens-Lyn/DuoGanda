import { BrowserRouter, Route, Routes } from 'react-router-dom'

import LearnPath from './pages/LearnPath'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LearnPath />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
