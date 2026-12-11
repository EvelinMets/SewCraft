import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import MeasurementsPage from './pages/Measurements'
import ProjectsPage from './pages/Projects'
import EquipmentPage from './pages/Equipment'
import FabricsPage from './pages/Fabrics'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="measurements" element={<MeasurementsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="equipment" element={<EquipmentPage />} />
          <Route path="fabrics" element={<FabricsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
