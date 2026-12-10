import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import Navbar from "./components/Navbar";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Footer from "./components/Footer";
import SiteIntro from "./components/SiteIntro";
import useSiteSettings from "./site/settingsStore";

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
    <SiteIntro />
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

// Favicon statis di index.html tetap dipakai crawler; ini hanya menimpanya
// setelah hidrasi kalau dashboard menyimpan favicon baru.
function FaviconSync() {
  const faviconUrl = useSiteSettings().brand.faviconUrl;

  useEffect(() => {
    const existing = document.querySelector('link[rel="icon"]');
    if (!faviconUrl) {
      if (existing) existing.remove();
      return;
    }
    const link = existing || document.createElement("link");
    link.rel = "icon";
    link.href = faviconUrl;
    if (!existing) document.head.appendChild(link);
  }, [faviconUrl]);

  return null;
}

function App() {
  return (
    <HelmetProvider>
      <FaviconSync />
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
