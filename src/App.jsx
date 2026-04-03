import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import CourseCatalog from './pages/student/CourseCatalog';
import Playground from './pages/student/Playground';
import Forum from './pages/student/Forum';
import Assessment from './pages/student/Assessment';
import Leaderboard from './pages/student/Leaderboard';
import Tests from './pages/student/Tests';
import Analytics from './pages/student/Analytics';
import Certificates from './pages/student/Certificates';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentManagement from './pages/teacher/StudentManagement';
import DoubtManagement from './pages/teacher/DoubtManagement';
import CourseManagement from './pages/teacher/CourseManagement';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AIChatbot from './components/AIChatbot';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/assessment" element={<Assessment />} />
        <Route path="/student/courses" element={<CourseCatalog />} />
        <Route path="/student/playground" element={<Playground />} />
        <Route path="/student/forum" element={<Forum />} />
        <Route path="/student/leaderboard" element={<Leaderboard />} />
        <Route path="/student/tests" element={<Tests />} />
        <Route path="/student/analytics" element={<Analytics />} />
        <Route path="/student/certificates" element={<Certificates />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher/students" element={<StudentManagement />} />
        <Route path="/teacher/doubts" element={<DoubtManagement />} />
        <Route path="/teacher/courses" element={<CourseManagement />} />
      </Routes>
      <AIChatbot />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App;
