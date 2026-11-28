import { useState } from 'react'
import AppLayout from './components/layout/AppLayout'
import AppDataProvider from './context/AppDataProvider'
import ToastProvider from './context/ToastProvider'
import DashboardPage from './pages/DashboardPage'
import TasksPage from './pages/TasksPage'
import ProjectsPage from './pages/ProjectsPage'
import BoardPage from './pages/BoardPage'
import type { Page } from './navigation'

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  return (
    <ToastProvider>
      <AppDataProvider>
        <AppLayout currentPage={currentPage} onNavigate={setCurrentPage}>
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'tasks' && <TasksPage />}
          {currentPage === 'projects' && <ProjectsPage />}
          {currentPage === 'board' && <BoardPage />}
        </AppLayout>
      </AppDataProvider>
    </ToastProvider>
  )
}