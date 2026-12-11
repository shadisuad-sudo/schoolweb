import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useSearchParams } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import HomePage from "./components/HomePage.jsx";
import LessonsPage from "./components/LessonsPage.jsx";
import LessonViewer from "./components/LessonViewer.jsx";
import Navbar from "./components/Navbar.jsx";
import { getAvailableGrades, subjectOptions } from "./curricula.js";
import "./App.css";

function AppLayout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const lessonsMatch = location.pathname.match(/^\/lessons\/(\d+)\/([^/]+)$/);
  const routeGrade = Number(lessonsMatch?.[1] || searchParams.get("grade") || "1");
  const requestedSubject = lessonsMatch?.[2] || searchParams.get("subject") || "math";
  const subject = subjectOptions.some((option) => option.value === requestedSubject) ? requestedSubject : "math";
  const availableGrades = getAvailableGrades(subject);
  const grade = availableGrades.includes(routeGrade) ? routeGrade : availableGrades[0];

  return (
    <>
      <Navbar grade={grade} subject={subject} />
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
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
