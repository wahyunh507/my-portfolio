import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import Navbar from "./components/Navbar";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Resume from "./Pages/Resume";
import AnimatedBackground from "./components/Background";
import Footer from "./components/Footer";

import Login from "./Pages/Login";
import Dashboard from "./Pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

const Portofolio = lazy(() => import("./Pages/Portofolio"));
const ContactPage = lazy(() => import("./Pages/Contact"));
const ProjectDetails = lazy(() => import("./components/ProjectDetail"));
const NotFoundPage = lazy(() => import("./Pages/404"));

const LandingPage = () => (
  <div className="relative min-h-screen bg-[#0B1120] text-[#F8FAFC]">
    <Navbar />
    <main>
      <Home />
      <About />
      <Resume />
      <Suspense fallback={<div className="h-24" />}>
        <Portofolio />
        <ContactPage />
      </Suspense>
    </main>
    <Footer />
  </div>
);

const ProjectPageLayout = () => (
  <div className="relative min-h-screen bg-[#0B1120] text-[#F8FAFC]">
    <Suspense fallback={<div className="min-h-screen bg-[#0B1120]" />}>
      <ProjectDetails />
    </Suspense>
    <Footer />
  </div>
);

function App() {
  return (
    <HelmetProvider>
      <div className="pointer-events-none">
        <AnimatedBackground />
      </div>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/project/:slug" element={<ProjectPageLayout />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={null}>
                <NotFoundPage />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
