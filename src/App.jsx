import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import Navbar from "./components/Navbar";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import { ProcessSection, ServicesSection, StandardsSection } from "./components/HomeSections";
import useSiteSettings from "./site/settingsStore";

const Login = lazy(() => import("./Pages/Login"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const CvPage = lazy(() => import("./Pages/Cv"));
const Portofolio = lazy(() => import("./Pages/Portofolio"));
const ContactPage = lazy(() => import("./Pages/Contact"));
const ProjectDetails = lazy(() => import("./components/ProjectDetail"));
const NotFoundPage = lazy(() => import("./Pages/404"));
const InfoPages = lazy(() => import("./Pages/InfoPages"));

const fallback = <div className="min-h-screen bg-surface" />;

const LandingPage = () => (
  <>
    <Navbar />
    <main id="main-content">
      <Home />
      <About />
      <ServicesSection />
      <Suspense fallback={<div className="h-40 bg-surface" />}>
        <Portofolio />
        <ProcessSection />
        <StandardsSection />
        <Faq />
        <ContactPage />
      </Suspense>
    </main>
    <Footer />
  </>
);

const ProjectPageLayout = () => (
  <>
    <main id="main-content">
      <Suspense fallback={fallback}>
        <ProjectDetails />
      </Suspense>
    </main>
    <Footer />
  </>
);

const InfoPageRoute = ({ page }) => (
  <Suspense fallback={fallback}>
    <InfoPages page={page} />
  </Suspense>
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:border focus:border-accent focus:bg-surface-deep focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Lewati ke konten utama
      </a>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/project/:slug" element={<ProjectPageLayout />} />
          <Route path="/about" element={<InfoPageRoute page="about" />} />
          <Route path="/privacy-policy" element={<InfoPageRoute page="privacy" />} />
          <Route path="/terms-of-service" element={<InfoPageRoute page="terms" />} />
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
