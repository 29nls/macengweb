import { useEffect, useState, useCallback } from "react";
import { api } from "../api";
import { prepareProjects } from "../utils/projects";
import SwipeablePanels from "../components/SwipeablePanels";
import CardProject from "../components/CardProject";
import TechStackIcon from "../components/TechStackIcon";
import Certificate from "../components/Certificate";
import {
  PortfolioSkeleton,
  PortfolioEmpty,
  PortfolioError,
} from "../components/PortfolioState";
import { Code, Award, Boxes } from "lucide-react";
import useSiteSettings from "../hooks/useSiteSettings";

const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-10 items-center gap-2 border border-line px-4 text-xs uppercase tracking-[0.12em] text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
  >
    {isShowingMore ? "See Less" : "See More"}
  </button>
);

function TabPanel({ children, value, index }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      className="pt-6"
    >
      {value === index && children}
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
  const showcase = useSiteSettings().showcase;
  const [value, setValue] = useState(0);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [status, setStatus] = useState("idle");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);
  const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const initialItems = isMobile ? 4 : 6;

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
      const projectData = prepareProjects(projectsData || []);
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
    <section
      className="bg-surface px-[5%] lg:px-[10%] py-20 border-t border-line"
      id="Portofolio"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="space-y-4">
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            Work
          </p>
          {showcase.heading && (
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tightest">
              {showcase.heading}
            </h2>
          )}
          {showcase.subheading && (
            <p className="max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
              {showcase.subheading}
            </p>
          )}
        </div>

        <div>
          <div
            role="tablist"
            aria-label="Portfolio sections"
            className="flex flex-wrap gap-1 border-b border-line"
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
                  className={`-mb-px inline-flex h-11 items-center gap-2 border-b px-4 text-sm font-medium transition-colors duration-200 ease-craft ${
                    selected
                      ? "border-accent text-ink"
                      : "border-transparent text-quiet hover:text-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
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
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {displayedProjects.map((project) => (
                      <CardProject
                        key={project.id}
                        Img={project.Img}
                        Title={project.Title}
                        Description={project.Description}
                        Link={project.Link}
                        id={project.id}
                      />
                    ))}
                  </div>
                  {projects.length > initialItems && (
                    <div className="mt-6 flex justify-start">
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
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {displayedCertificates.map((certificate) => (
                      <Certificate key={certificate.id} ImgSertif={certificate.Img} />
                    ))}
                  </div>
                  {certificates.length > initialItems && (
                    <div className="mt-6 flex justify-start">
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
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {techStacks.map((stack) => (
                  <TechStackIcon
                    key={stack.language}
                    TechStackIcon={stack.icon}
                    Language={stack.language}
                  />
                ))}
              </div>
            </TabPanel>
          </SwipeablePanels>
        </div>
      </div>
    </section>
  );
}
