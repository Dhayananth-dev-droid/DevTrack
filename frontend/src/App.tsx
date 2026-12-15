import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { GuestRoute, ProtectedRoute } from './components/RouteGuards'
import { ScrollToTop } from './components/ScrollToTop'
import { AuthProvider } from './context/AuthContext'
import { DemoProvider } from './context/DemoContext'
import { ToastProvider } from './context/ToastContext'
import { AppLayout } from './layouts/AppLayout'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { AssessmentPage } from './pages/AssessmentPage'
import { CommunityPage } from './pages/CommunityPage'
import { DailyQuestPage } from './pages/DailyQuestPage'
import { DashboardPage } from './pages/DashboardPage'
import { DeveloperProfilePage } from './pages/DeveloperProfilePage'
import { LandingPage } from './pages/LandingPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LoginPage } from './pages/LoginPage'
import { MemoryPage } from './pages/MemoryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OptimizationPage } from './pages/OptimizationPage'
import { PracticePage } from './pages/PracticePage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { SkillTreePage } from './pages/SkillTreePage'
import { ThinkTracePage } from './pages/ThinkTracePage'

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <ToastProvider>
          <AuthProvider>
            <DemoProvider>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route
                  path="/login"
                  element={
                    <GuestRoute>
                      <LoginPage />
                    </GuestRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <GuestRoute>
                      <RegisterPage />
                    </GuestRoute>
                  }
                />

                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/practice" element={<PracticePage />} />
                    <Route path="/daily-quest" element={<DailyQuestPage />} />
                    <Route path="/skill-tree" element={<SkillTreePage />} />
                    <Route path="/assessment" element={<AssessmentPage />} />
                    <Route path="/thinktrace" element={<ThinkTracePage />} />
                    <Route path="/optimization" element={<OptimizationPage />} />
                    <Route path="/memory" element={<MemoryPage />} />
                    <Route path="/analytics" element={<AnalyticsPage />} />
                    <Route path="/community" element={<CommunityPage />} />
                    <Route path="/leaderboard" element={<LeaderboardPage />} />
                    <Route path="/developers/:username" element={<DeveloperProfilePage />} />
                  </Route>
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </DemoProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
