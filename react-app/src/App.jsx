import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useSearchParams } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import HomePage from "./components/HomePage.jsx";
import LessonsPage from "./components/LessonsPage.jsx";
import LessonViewer from "./components/LessonViewer.jsx";
import Navbar from "./components/Navbar.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import { getAvailableGrades, subjectOptions } from "./curricula.js";
import { useCustomLessons } from "./customLessons.js";
import "./App.css";

function AppLayout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { lessons: customLessons } = useCustomLessons();
  const lessonsMatch = location.pathname.match(/^\/lessons\/(\d+)\/([^/]+)$/);
  const routeGrade = Number(lessonsMatch?.[1] || searchParams.get("grade") || "1");
  const requestedSubject = lessonsMatch?.[2] || searchParams.get("subject") || "math";
  const subject = subjectOptions.some((option) => option.value === requestedSubject) ? requestedSubject : "math";
  const availableGrades = [...new Set([
    ...getAvailableGrades(subject),
    ...customLessons.filter((lesson) => lesson.subject === subject).map((lesson) => lesson.grade),
  ])];
  const grade = availableGrades.includes(routeGrade) ? routeGrade : availableGrades[0];

  return (
    <>
      <Navbar grade={grade || 1} subject={subject} customLessons={customLessons} />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/lessons/:grade/:subject" element={<LessonsPage />} />
            <Route path="/lesson/:lessonId" element={<LessonViewer />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
