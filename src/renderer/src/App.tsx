import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Browse from './pages/Browse'

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/browse" replace />} />
        <Route path="/browse" element={<Browse />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
