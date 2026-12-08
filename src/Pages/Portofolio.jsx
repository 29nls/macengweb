import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import SwipeablePanels from "../components/SwipeablePanels";
import CardProject from "../components/CardProject";
import TechStackIcon from "../components/TechStackIcon";
import AOS from "aos";
import "aos/dist/aos.css";
import Certificate from "../components/Certificate";
import {
  PortfolioSkeleton,
  PortfolioEmpty,
  PortfolioError,
} from "../components/PortfolioState";
import { Code, Award, Boxes } from "lucide-react";

const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    onClick={onClick}
    className="px-3 py-1.5 text-slate-300 hover:text-white text-sm font-medium transition-all duration-300 ease-in-out flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-md border border-white/10 hover:border-white/20 backdrop-blur-sm group relative overflow-hidden"
  >
    <span className="relative z-10 flex items-center gap-2">
      {isShowingMore ? "See Less" : "See More"}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`transition-transform duration-300 ${
          isShowingMore ? "group-hover:-translate-y-0.5" : "group-hover:translate-y-0.5"
        }`}
      >
        <polyline points={isShowingMore ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
      </svg>
    </span>
    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-purple-500/50 transition-all duration-300 group-hover:w-full"></span>
  </button>
);

function TabPanel({ children, value, index }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
    >
      {value === index && <div className="p-2 sm:p-6">{children}</div>}
    </div>
  );
}

const TABS = [
  { label: "Projects", icon: Code },
  { label: "Certificates", icon: Award },
  { label: "Tech Stack", icon: Boxes },
];

const techStacks = [
  { icon: "html.svg", language: "HTML" },
  { icon: "css.svg", language: "CSS" },
  { icon: "javascript.svg", language: "JavaScript" },
  { icon: "tailwind.svg", language: "Tailwind CSS" },
  { icon: "reactjs.svg", language: "ReactJS" },
  { icon: "vite.svg", language: "Vite" },
  { icon: "nodejs.svg", language: "Node JS" },
  { icon: "bootstrap.svg", language: "Bootstrap" },
  { icon: "firebase.svg", language: "Firebase" },
  { icon: "MUI.svg", language: "Material UI" },
  { icon: "vercel.svg", language: "Vercel" },
  { icon: "SweetAlert.svg", language: "SweetAlert2" },
];

export default function FullWidthTabs() {
  const [value, setValue] = useState(0);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [status, setStatus] = useState("idle");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);
  const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const initialItems = isMobile ? 4 : 6;

  useEffect(() => {
    AOS.init({
      once: false,
    });
  }, []);

  const fetchData = useCallback(async () => {
    setStatus((prev) =>
      prev === "error" || (projects.length === 0 && certificates.length === 0)
        ? "idle"
        : prev,
    );
    try {
      const [projectsData, certificatesData] = await Promise.all([
        api.get("/api/projects"),
        api.get("/api/certificates"),
      ]);
      const projectData = prepareProjects(
        projectsData
          .filter((p) => p.is_published !== false)
          .sort((a, b) => a.order_index - b.order_index || b.id - a.id),
      );
      const certificateData = certificatesData || [];

      setProjects(projectData);
      setCertificates(certificateData);
      setStatus("success");

      localStorage.setItem("projects", JSON.stringify(projectData));
      localStorage.setItem("certificates", JSON.stringify(certificateData));

      window.dispatchEvent(new Event("portfolioDataUpdated"));
    } catch (error) {
      console.error("Error fetching data from API:", error.message);
      setStatus("error");
    }
  }, [projects.length, certificates.length]);

  useEffect(() => {
    const cachedProjects = localStorage.getItem("projects");
    const cachedCertificates = localStorage.getItem("certificates");

    if (cachedProjects && cachedCertificates) {
      try {
        setProjects(prepareProjects(JSON.parse(cachedProjects)));
        setCertificates(JSON.parse(cachedCertificates));
      } catch {
        localStorage.removeItem("projects");
        localStorage.removeItem("certificates");
      }
    }

    fetchData();
  }, [fetchData]);

  const toggleShowMore = useCallback((type) => {
    if (type === "projects") {
      setShowAllProjects((prev) => !prev);
    } else {
      setShowAllCertificates((prev) => !prev);
    }
  }, []);

  const displayedProjects = showAllProjects ? projects : projects.slice(0, initialItems);
  const displayedCertificates = showAllCertificates
    ? certificates
    : certificates.slice(0, initialItems);

  return (
    <div
      className="md:px-[10%] px-[5%] w-full sm:mt-0 mt-[3rem] bg-[#030014] overflow-hidden"
      id="Portofolio"
    >
      <div className="text-center pb-10" data-aos="fade-up" data-aos-duration="1000">
        <h2 className="inline-block text-3xl md:text-5xl font-bold text-center mx-auto text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] to-[#a855f7]">
          <span
            style={{
              color: "#6366f1",
              backgroundImage: "linear-gradient(45deg, #6366f1 10%, #a855f7 93%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Portfolio Showcase
          </span>
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base mt-2">
          Explore my journey through projects, certifications, and technical expertise.
          Each section represents a milestone in my continuous learning path.
        </p>
      </div>

      <div className="w-full">
        {/* Accessible Tablist */}
        <div className="relative overflow-hidden rounded-[20px] border border-white/10 md:px-4">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-violet-500/[0.03] to-blue-500/[0.03] backdrop-blur-[10px] pointer-events-none"
          />
          <div
            role="tablist"
            aria-label="Portfolio sections"
            className="relative z-10 grid grid-cols-3 gap-2 min-h-[70px] p-2"
          >
            {TABS.map((tab, index) => {
              const Icon = tab.icon;
              const selected = value === index;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  id={`full-width-tab-${index}`}
                  aria-selected={selected}
                  aria-controls={`full-width-tabpanel-${index}`}
                  onClick={() => setValue(index)}
                  className={`relative group flex flex-col items-center justify-center py-4 px-2 rounded-xl text-sm md:text-base font-semibold transition-colors duration-300 ${
                    selected
                      ? "text-white"
                      : "text-slate-400 hover:text-white hover:bg-violet-500/10"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="portfolio-active-tab"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/25 to-blue-500/20 border border-indigo-400/25 shadow-[0_4px_15px_-3px_rgba(139,92,246,0.25)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 mb-2 w-5 h-5 transition-all duration-300 ${
                      selected
                        ? "text-[#a78bfa]"
                        : "group-hover:scale-110 group-hover:rotate-6"
                    }`}
                  />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <SwipeablePanels axis="x" index={value} onChangeIndex={setValue}>
          <TabPanel value={value} index={0}>
            {status === "idle" && projects.length === 0 && (
              <PortfolioSkeleton variant="projects" />
            )}
            {status === "error" && projects.length === 0 && (
              <PortfolioError variant="projects" onRetry={fetchData} />
            )}
            {status === "success" && projects.length === 0 && (
              <PortfolioEmpty variant="projects" />
            )}
            {projects.length > 0 && (
              <>
                <div className="container mx-auto flex justify-center items-center overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
                    {displayedProjects.map((project, index) => (
                      <div
                        key={project.id || index}
                        data-aos={
                          index % 3 === 0
                            ? "fade-up-right"
                            : index % 3 === 1
                              ? "fade-up"
                              : "fade-up-left"
                        }
                        data-aos-duration={index % 3 === 1 ? "1200" : "1000"}
                      >
                        <CardProject
                          Img={project.Img}
                          Title={project.Title}
                          Description={project.Description}
                          Link={project.Link}
                          id={project.id}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                {projects.length > initialItems && (
                  <div className="mt-6 w-full flex justify-start">
                    <ToggleButton
                      onClick={() => toggleShowMore("projects")}
                      isShowingMore={showAllProjects}
                    />
                  </div>
                )}
              </>
            )}
          </TabPanel>

          <TabPanel value={value} index={1}>
            {status === "idle" && certificates.length === 0 && (
              <PortfolioSkeleton variant="certificates" />
            )}
            {status === "error" && certificates.length === 0 && (
              <PortfolioError variant="certificates" onRetry={fetchData} />
            )}
            {status === "success" && certificates.length === 0 && (
              <PortfolioEmpty variant="certificates" />
            )}
            {certificates.length > 0 && (
              <>
                <div className="container mx-auto flex justify-center items-center overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-3 md:gap-5 gap-4">
                    {displayedCertificates.map((certificate, index) => (
                      <div
                        key={certificate.id || index}
                        data-aos={
                          index % 3 === 0
                            ? "fade-up-right"
                            : index % 3 === 1
                              ? "fade-up"
                              : "fade-up-left"
                        }
                        data-aos-duration={index % 3 === 1 ? "1200" : "1000"}
                      >
                        <Certificate ImgSertif={certificate.Img} />
                      </div>
                    ))}
                  </div>
                </div>
                {certificates.length > initialItems && (
                  <div className="mt-6 w-full flex justify-start">
                    <ToggleButton
                      onClick={() => toggleShowMore("certificates")}
                      isShowingMore={showAllCertificates}
                    />
                  </div>
                )}
              </>
            )}
          </TabPanel>

          <TabPanel value={value} index={2}>
            <div className="container mx-auto flex justify-center items-center overflow-hidden pb-[5%]">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 lg:gap-8 gap-5">
                {techStacks.map((stack, index) => (
                  <div
                    key={index}
                    data-aos={
                      index % 3 === 0
                        ? "fade-up-right"
                        : index % 3 === 1
                          ? "fade-up"
                          : "fade-up-left"
                    }
                    data-aos-duration={index % 3 === 1 ? "1200" : "1000"}
                  >
                    <TechStackIcon TechStackIcon={stack.icon} Language={stack.language} />
                  </div>
                ))}
              </div>
            </div>
          </TabPanel>
        </SwipeablePanels>
      </div>
    </div>
  );
}
