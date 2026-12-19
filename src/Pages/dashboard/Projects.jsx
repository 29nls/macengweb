import { useEffect, useId, useRef, useState } from "react";
import { api } from "../../api";
import { isProjectPublished } from "../../utils/projects";
import { responsiveImageProps } from "../../utils/imageUpload";
import { uploadImage } from "../../utils/uploadImage";
import { InputField, TextAreaField, labelClass } from "../../components/ui/Field";
import { Plus, Trash2, Upload, FolderGit2, X, ImageIcon, ExternalLink, Github, Pencil, Eye, EyeOff, ClipboardList } from "lucide-react";

const Card = ({ children, className = "" }) => (
  <div className={`border border-line bg-surface ${className}`}>{children}</div>
);

const SkeletonCard = () => (
  <div className="border border-line bg-surface p-4 space-y-3">
    <div className="w-full aspect-[16/8] bg-line-soft animate-pulse" />
    <div className="h-4 w-2/3 bg-line-soft animate-pulse" />
    <div className="h-3 w-full bg-line-soft animate-pulse" />
    <div className="h-3 w-4/5 bg-line-soft animate-pulse" />
  </div>
);

const ProjectCard = ({ project, onDelete, onEdit, onTogglePublish }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const published = isProjectPublished(project);

  return (
    <Card className="flex flex-col">
      <div className="p-4 flex flex-col h-full gap-3">
        {project.Img && imgOk && (
          <div className="w-full aspect-[16/8] border border-line-soft overflow-hidden bg-surface-deep">
            {!imgLoaded && <div className="w-full h-full animate-pulse bg-line-soft" />}
            <img
              {...responsiveImageProps(project.Img)}
              alt={project.Title}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgOk(false)}
              className={`w-full h-full object-cover ${imgLoaded ? "opacity-100" : "opacity-0 absolute"}`}
            />
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-sm font-medium text-ink">{project.Title}</h3>
          <button
            type="button"
            onClick={() => onTogglePublish(project)}
            aria-pressed={published}
            title={published ? "Unpublish project" : "Publish project"}
            className={`inline-flex h-11 items-center gap-1.5 border px-2.5 text-[10px] uppercase tracking-tight2 transition-colors duration-200 ${
              published
                ? "border-line-control text-muted hover:border-ink/70 hover:text-ink"
                : "border-accent text-accent hover:bg-accentbright hover:border-accentbright hover:text-white"
            }`}
          >
            {published ? <Eye className="w-3 h-3" aria-hidden="true" /> : <EyeOff className="w-3 h-3" aria-hidden="true" />}
            {published ? "Published" : "Draft"}
          </button>
          <span className="ml-auto text-[10px] text-quiet tabular-nums">
            Order {project.order_index ?? 0}
          </span>
        </div>

        {project.Description && (
          <p className="text-xs text-muted leading-relaxed line-clamp-2">{project.Description}</p>
        )}

        {project.TechStack?.length > 0 && (
          <p className="text-[11px] text-quiet">{project.TechStack.join(", ")}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line-soft pt-3">
          <div className="flex gap-1.5">
            {project.Link && (
              <a
                href={project.Link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open live demo"
                className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-quiet transition-colors duration-200 hover:border-ink/70 hover:text-ink"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {project.Github && (
              <a
                href={project.Github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open repository"
                className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-quiet transition-colors duration-200 hover:border-ink/70 hover:text-ink"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="inline-flex h-11 items-center gap-1.5 border border-line-control px-2.5 text-xs text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(project.id)}
              className="inline-flex h-11 items-center gap-1.5 border border-line-control px-2.5 text-xs text-quiet transition-colors duration-200 hover:border-accent hover:text-accent"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" /> Delete
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

const Modal = ({ title, onClose, children }) => {
  const titleId = useId();
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const previouslyFocused = document.activeElement;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]):not([type="file"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusable = () =>
      [...dialog.querySelectorAll(focusableSelector)].filter((el) => el.offsetParent !== null);

    const firstField = dialog.querySelector(
      'input:not([type="hidden"]):not([type="file"]), select, textarea',
    );
    (firstField || getFocusable()[0] || dialog).focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = getFocusable();
      if (items.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-surface-deep/90" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 flex w-full max-w-2xl flex-col border border-line bg-surface"
        style={{ maxHeight: "calc(100vh - 24px)" }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-sm font-medium text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-quiet transition-colors duration-200 hover:border-ink/70 hover:text-ink"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const ProjectForm = ({ initial, onSubmit, onCancel, submitLabel = "Save Project", uploading }) => {
  const [form, setForm] = useState({
    Title: initial?.Title || "",
    Description: initial?.Description || "",
    TechStack: Array.isArray(initial?.TechStack) ? initial.TechStack.join(", ") : initial?.TechStack || "",
    Features: Array.isArray(initial?.Features) ? initial.Features.join(", ") : initial?.Features || "",
    Problem: initial?.Problem || "",
    Role: initial?.Role || "",
    Impact: initial?.Impact || "",
    Link: initial?.Link || "",
    Github: initial?.Github || "",
    is_published: initial ? isProjectPublished(initial) : true,
    order_index: initial?.order_index ?? 0,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial?.Img || null);
  const previewUrlRef = useRef(null);

  const replacePreview = (nextUrl) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = nextUrl;
    setPreview(nextUrl);
  };

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const fillCaseStudyTemplate = () => {
    setForm((f) => ({
      ...f,
      Problem: f.Problem || "Explain the technical challenge or user need that prompted this project.",
      Role: f.Role || "Your specific role: UI architecture, API integration, performance optimization, or deployment.",
      Impact: f.Impact || "What changed for users after this project shipped.",
      Features: f.Features || "Responsive UI, Role-based access, Automated testing",
    }));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    replacePreview(URL.createObjectURL(f));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form, file);
      }}
      className="p-5 sm:p-6 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <InputField label="Project Title" value={form.Title} onChange={set("Title")} placeholder="e.g. My Portfolio Website" required />
        </div>

        <div className="sm:col-span-2">
          <TextAreaField label="Description" value={form.Description} onChange={set("Description")} placeholder="Describe what this project does, its purpose, and impact" rows={3} />
        </div>

        <InputField label="Tech Stack (comma separated)" value={form.TechStack} onChange={set("TechStack")} placeholder="e.g. React, Tailwind, Supabase" />
        <InputField label="Key Features (comma separated)" value={form.Features} onChange={set("Features")} placeholder="e.g. Auth, Dark mode, REST API" />
        <InputField label="Live URL" value={form.Link} onChange={set("Link")} placeholder="https://yourproject.com" />
        <InputField label="GitHub URL" value={form.Github} onChange={set("Github")} placeholder="https://github.com/username/repo" />

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          <span className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Case Study (optional)</span>
          <button
            type="button"
            onClick={fillCaseStudyTemplate}
            className="inline-flex h-11 items-center gap-1.5 border border-line-control px-2.5 text-xs text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
          >
            <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
            Fill Case Study Template
          </button>
        </div>

        <div className="sm:col-span-2">
          <TextAreaField label="Challenge / Problem" value={form.Problem} onChange={set("Problem")} placeholder="What problem did this project solve" />
        </div>
        <TextAreaField label="My Role" value={form.Role} onChange={set("Role")} placeholder="Your responsibilities and technical ownership" />
          <TextAreaField label="Result / Impact" value={form.Impact} onChange={set("Impact")} placeholder="What changed for users after release" hint="Write qualitative outcomes. Do not display numbers or private data." />

        <div className="space-y-2">
          <label className={labelClass}>Publish Status</label>
          <button
            type="button"
            role="switch"
            aria-checked={form.is_published}
            onClick={() => setForm((f) => ({ ...f, is_published: !f.is_published }))}
            className={`flex min-h-11 w-full items-center justify-between gap-3 border px-4 py-2.5 text-sm transition-colors duration-200 ease-craft ${
              form.is_published
                ? "border-accent text-accent hover:bg-accentbright hover:border-accentbright hover:text-white"
                : "border-line-control text-muted hover:border-ink/70 hover:text-ink"
            }`}
          >
            <span className="flex items-center gap-2">
              {form.is_published ? <Eye className="w-4 h-4" aria-hidden="true" /> : <EyeOff className="w-4 h-4" aria-hidden="true" />}
              {form.is_published ? "Published" : "Draft (hidden)"}
            </span>
            <span className={`relative h-4 w-8 border ${form.is_published ? "border-accent" : "border-line-control"}`}>
              <span
                className={`absolute top-0.5 h-2.5 w-2.5 bg-current transition-transform duration-200 ${
                  form.is_published ? "left-4" : "left-0.5"
                }`}
              />
            </span>
          </button>
        </div>

        <InputField label="Order (order_index)" type="number" value={form.order_index} onChange={set("order_index")} placeholder="0" />

        <div className="sm:col-span-2 space-y-2">
          <label className={labelClass} htmlFor="project-image">Project Image</label>
          <label className="flex w-full cursor-pointer items-center gap-4 border border-line-control bg-surface-deep px-4 py-4 transition-colors duration-200 hover:border-ink/70">
            {preview ? (
              <img src={preview} alt="Project image preview" width={96} height={64} className="h-16 w-24 border border-line object-cover" />
            ) : (
              <span className="flex h-16 w-24 items-center justify-center border border-line text-quiet">
                <ImageIcon className="w-5 h-5" aria-hidden="true" />
              </span>
            )}
            <span>
              <span className="block text-sm text-muted">{preview ? "Change image" : "Click to upload image"}</span>
              <span className="mt-0.5 block text-xs text-quiet">PNG, JPG, WEBP supported</span>
            </span>
            <input
              id="project-image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center border border-line-control px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex h-11 items-center gap-2 border border-accent px-4 text-xs uppercase font-medium leading-none tracking-tighter text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {uploading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border border-line-control border-t-accent" /> : <Upload className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{uploading ? "Saving" : submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await api.get("/api/admin/projects");
      setProjects(data || []);
    } catch (error) {
      console.error("Failed to load projects:", error.message);
      setError(`Failed to load projects: ${error.message}`);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (form, file) => {
    setUploading(true);
    setError("");
    try {
      let imgUrl = "";
      if (file) imgUrl = await uploadImage(file);
      await api.post("/api/projects", {
        Title: form.Title,
        Description: form.Description,
        Img: imgUrl,
        TechStack: form.TechStack.split(",").map((s) => s.trim()).filter(Boolean),
        Features: form.Features.split(",").map((s) => s.trim()).filter(Boolean),
        Problem: form.Problem,
        Role: form.Role,
        Impact: form.Impact,
        Link: form.Link,
        Github: form.Github,
        is_published: form.is_published,
        order_index: Number(form.order_index) || 0,
      });
      setShowCreate(false);
    } catch (error) {
      console.error("Failed to save project:", error);
      setError(`Failed to save project: ${error.message}`);
    } finally {
      setUploading(false);
      fetchProjects();
    }
  };

  const handleEdit = async (form, file) => {
    setUploading(true);
    setError("");
    try {
      let imgUrl = editProject.Img || "";
      if (file) imgUrl = await uploadImage(file);
      await api.put(`/api/projects/${editProject.id}`, {
        Title: form.Title,
        Description: form.Description,
        Img: imgUrl,
        TechStack: form.TechStack.split(",").map((s) => s.trim()).filter(Boolean),
        Features: form.Features.split(",").map((s) => s.trim()).filter(Boolean),
        Problem: form.Problem,
        Role: form.Role,
        Impact: form.Impact,
        Link: form.Link,
        Github: form.Github,
        is_published: form.is_published,
        order_index: Number(form.order_index) || 0,
      });
      setEditProject(null);
    } catch (error) {
      console.error("Failed to update project:", error);
      setError(`Failed to update project: ${error.message}`);
    } finally {
      setUploading(false);
      fetchProjects();
    }
  };

  const deleteProject = async (id) => {
    if (!confirm("Delete this project?")) return;
    setError("");
    try {
      await api.del(`/api/projects/${id}`);
    } catch (error) {
      console.error("Failed to delete project:", error);
      setError(`Failed to delete project: ${error.message}`);
    }
    fetchProjects();
  };

  const handleTogglePublish = async (project) => {
    const is_published = !isProjectPublished(project);
    setError("");
    setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, is_published } : p)));
    try {
      await api.patch(`/api/projects/${project.id}/publish`, { is_published });
    } catch (error) {
      console.error("Failed to update publish status:", error);
      setError(`Failed to update publish status: ${error.message}`);
      fetchProjects();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-xl font-medium tracking-tight2 text-ink">Projects</h1>
          <p className="mt-1 text-xs text-quiet tabular-nums">
            {loading ? "Loading" : `${projects.length} projects total`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex h-11 items-center gap-2 border border-accent px-4 text-xs uppercase font-medium leading-none tracking-tighter text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          New Project
        </button>
      </div>

      {error && (
        <p role="alert" className="border border-accent p-3 text-xs text-accent">
          {error}
        </p>
      )}

      {showCreate && (
        <Modal title="Add New Project" onClose={() => setShowCreate(false)}>
          <ProjectForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Save Project"
            uploading={uploading}
          />
        </Modal>
      )}

      {editProject && (
        <Modal title="Edit Project" onClose={() => setEditProject(null)}>
          <ProjectForm
            initial={editProject}
            onSubmit={handleEdit}
            onCancel={() => setEditProject(null)}
            submitLabel="Update Project"
            uploading={uploading}
          />
        </Modal>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <FolderGit2 className="mx-auto mb-3 h-8 w-8 text-quiet" aria-hidden="true" />
            <p className="text-xs text-quiet">No projects yet. Create the first one.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={deleteProject}
              onEdit={setEditProject}
              onTogglePublish={handleTogglePublish}
            />
          ))}
        </div>
      )}
    </div>
  );
}
