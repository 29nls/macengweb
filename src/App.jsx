import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import Navbar from "./components/Navbar";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Footer from "./components/Footer";

const Login = lazy(() => import("./Pages/Login"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const CvPage = lazy(() => import("./Pages/Cv"));
const Portofolio = lazy(() => import("./Pages/Portofolio"));
const ContactPage = lazy(() => import("./Pages/Contact"));
const ProjectDetails = lazy(() => import("./components/ProjectDetail"));
const NotFoundPage = lazy(() => import("./Pages/404"));

const fallback = <div className="min-h-screen bg-surface" />;

const LandingPage = () => (
  <>
    <Navbar />
    <main>
      <Home />
      <About />
      <Suspense fallback={<div className="h-40 bg-surface" />}>
        <Portofolio />
        <ContactPage />
      </Suspense>
    </main>
    <Footer />
  </>
);

const ProjectPageLayout = () => (
  <>
    <Suspense fallback={fallback}>
      <ProjectDetails />
    </Suspense>
    <Footer />
  </>
);

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/project/:slug" element={<ProjectPageLayout />} />
          <Route
            path="/cv"
            element={<Suspense fallback={fallback}><CvPage /></Suspense>}
          />
          <Route
            path="/login"
            element={<Suspense fallback={fallback}><Login /></Suspense>}
          />
          <Route
            path="/dashboard/*"
            element={
              <Suspense fallback={fallback}>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </Suspense>
            }
          />
          <Route
            path="*"
            element={<Suspense fallback={fallback}><NotFoundPage /></Suspense>}
          />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
