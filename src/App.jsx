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
import CvPage from "./Pages/Cv";
import Portofolio from "./Pages/Portofolio";
import ContactPage from "./Pages/Contact";
import ProjectDetails from "./components/ProjectDetail";
import NotFoundPage from "./Pages/404";
import InfoPages from "./Pages/InfoPages";

const Login = lazy(() => import("./Pages/Login"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));

const fallback = <div className="min-h-screen bg-surface" />;

const LandingPage = () => (
  <>
    <Navbar />
    <main id="main-content" tabIndex={-1}>
      <Home />
      <About />
      <ServicesSection />
      <Portofolio />
      <ProcessSection />
      <StandardsSection />
      <Faq />
      <ContactPage />
    </main>
    <Footer />
  </>
);

const ProjectPageLayout = () => (
  <>
    <main id="main-content" tabIndex={-1}>
      <ProjectDetails />
    </main>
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:border focus:border-accent focus:bg-surface-deep focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to main content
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
          <Route path="/about" element={<InfoPages page="about" />} />
          <Route path="/privacy-policy" element={<InfoPages page="privacy" />} />
          <Route path="/terms-of-service" element={<InfoPages page="terms" />} />
          <Route path="/cv" element={<CvPage />} />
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
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
