import { useEffect, useState, useCallback, useRef } from "react";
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
import useSiteSettings from "../site/settingsStore";

const ToggleButton = ({ onClick, isShowingMore }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-11 items-center gap-2 border border-line-control px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink"
  >
    {isShowingMore ? "Show Less" : "Show More"}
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

export default function FullWidthTabs() {
  const settings = useSiteSettings();
  const showcase = settings.showcase;
  // Daftar ini berasal dari skrip build yang membaca bahasa repo GitHub 29nls.
  const techStackItems = Array.isArray(settings.techstack?.items) ? settings.techstack.items : [];
  const [value, setValue] = useState(0);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [status, setStatus] = useState("idle");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);
  const tabRefs = useRef([]);
  const handleTabKeyDown = useCallback((event, index) => {
    let next = null;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setValue(next);
    tabRefs.current[next]?.focus();
  }, []);
  const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const initialItems = isMobile ? 4 : 6;

  const fetchData = useCallback(async () => {
    setStatus((prev) => (prev === "error" ? "idle" : prev));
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
  }, []);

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
      className="bg-surface px-[3%] lg:px-[14%] py-20 border-t border-line"
      id="Portofolio"
    >
      <div className="space-y-8">
        <div className="space-y-4">
          <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            Work
          </p>
          {showcase.heading && (
            <h2 className="font-display text-3xl font-black uppercase leading-heading tracking-tighter sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]">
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
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`full-width-tab-${index}`}
                  aria-selected={selected}
                  aria-controls={`full-width-tabpanel-${index}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setValue(index)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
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
                  <div
                    className={
                      displayedProjects.length === 1
                        ? ""
                        : "grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
                    }
                  >
                    {displayedProjects.map((project) => (
                      <CardProject
                        key={project.id}
                        featured={displayedProjects.length === 1}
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
                  <div
                    className={
                      displayedCertificates.length === 1
                        ? "max-w-md"
                        : "grid grid-cols-1 gap-4 md:grid-cols-3"
                    }
                  >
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
              {techStackItems.length === 0 ? (
                <p className="border border-line bg-surface p-6 text-xs text-quiet">
                  Tech stack is not available yet. Run the GitHub sync at build time.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
                    {techStackItems.map((stack) => (
                      <TechStackIcon
                        key={stack.language || stack.label}
                        TechStackIcon={stack.icon}
                        Language={stack.label || stack.language}
                        count={stack.repos}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] uppercase tracking-tight2 text-quiet">
                    Source: github.com/{settings.techstack?.user || "29nls"}
                  </p>
                </>
              )}
            </TabPanel>
          </SwipeablePanels>
        </div>
      </div>
    </section>
  );
}
