import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import LessonViewer from "./components/LessonViewer.jsx";
import "./App.css";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/lesson/u1-l1" replace />} />
          <Route path="/lesson/:lessonId" element={<LessonViewer />} />
          <Route path="*" element={<Navigate to="/lesson/u1-l1" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
