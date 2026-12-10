import { useEffect, useRef, useState } from "react";
import { Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { api } from "../../api";
import { mergeSettings } from "../../site/settings";
import { applySiteSettings, replaceSiteSettings } from "../../site/settingsStore";
import { uploadImage } from "../../utils/uploadImage";
import { InputField, TextAreaField } from "../../components/ui/Field";

const CONNECT_NAMES = ["Discord", "Instagram", "YouTube", "GitHub"];

// Baris yang hilang dilengkapi di sini, bukan saat render: hasil simpan tidak boleh
// berisi objek kosong yang tidak bisa diedit lagi.
const normalizeDraft = (settings) => {
  const links = Array.isArray(settings.connect.links) ? settings.connect.links : [];
  const skills = Array.isArray(settings.cv.skills) ? settings.cv.skills : [];

  return {
    ...settings,
    connect: {
      ...settings.connect,
      links: CONNECT_NAMES.map((name, index) => {
        const saved = links[index];
        return saved
          ? { name, label: saved.label ?? name, handle: saved.handle ?? "", url: saved.url ?? "" }
          : { name, label: name, handle: "", url: "" };
      }),
    },
    techstack: {
      user: settings.techstack?.user || "29nls",
      generatedAt: settings.techstack?.generatedAt || "",
      items: Array.isArray(settings.techstack?.items) ? settings.techstack.items : [],
    },
    cv: {
      ...settings.cv,
      skills: [0, 1, 2].map((index) => {
        const saved = skills[index];
        return {
          group: saved?.group ?? "",
          items: Array.isArray(saved?.items) ? saved.items : [],
        };
      }),
    },
  };
};

const splitList = (value) =>
  String(value || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

const joinList = (value) => (Array.isArray(value) ? value.join("\n") : "");

const buttonBase =
  "inline-flex h-11 items-center gap-2 border px-4 text-xs uppercase font-medium leading-none tracking-tighter transition-colors duration-200 ease-craft disabled:cursor-not-allowed disabled:opacity-40";
const buttonPrimary = `${buttonBase} border-accent text-accentbright hover:border-accent-warm hover:text-accent-warm`;
const buttonLine = `${buttonBase} border-line text-muted hover:border-ink/40 hover:text-ink`;
const clearButton =
  "inline-flex h-11 items-center gap-1 border border-line px-2 text-[11px] text-quiet transition-colors duration-200 hover:border-accent hover:text-accentbright";

function Panel({ title, description, onSave, onReset, saving, children }) {
  return (
    <section className="space-y-4 border border-line bg-surface p-5 sm:p-6">
      <div className="space-y-1">
        <h2 className="text-sm font-medium uppercase tracking-tight2 text-ink">{title}</h2>
        {description && <p className="text-xs text-quiet">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={onReset} disabled={saving} className={buttonLine}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset to defaults
        </button>
        <button type="button" onClick={onSave} disabled={saving} className={buttonPrimary}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Saving" : "Save"}
        </button>
      </div>
    </section>
  );
}

function ClearRow({ onClear, disabled }) {
  return (
    <button type="button" onClick={onClear} disabled={disabled} className={clearButton}>
      <Trash2 className="h-3 w-3" aria-hidden="true" />
      Clear
    </button>
  );
}

function ImageField({ label, value, onChange, onUploading }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    onUploading?.(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      onUploading?.(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <img
            src={value}
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 border border-line object-cover"
            decoding="async"
          />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center border border-dashed border-line text-[10px] uppercase text-quiet">
            Empty
          </span>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className={buttonLine}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? "Uploading" : "Upload"}
          </button>
          <ClearRow onClear={() => onChange("")} disabled={busy || !value} />
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          aria-label={`${label} file`}
          className="sr-only"
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-accentbright">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Site() {
  const [draft, setDraft] = useState(() => normalizeDraft(mergeSettings({})));
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [savingGroup, setSavingGroup] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = async () => {
    setStatus("loading");
    setError("");
    try {
      const data = await api.get("/api/settings");
      const merged = normalizeDraft(mergeSettings(data));
      setDraft(merged);
      replaceSiteSettings(merged);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const patch = (group, field, value) =>
    setDraft((prev) => ({ ...prev, [group]: { ...prev[group], [field]: value } }));

  const patchNested = (group, field, index, value) =>
    setDraft((prev) => {
      const current = Array.isArray(prev[group][field]) ? [...prev[group][field]] : [];
      // Array tersimpan bisa lebih pendek dari jumlah baris yang dirender; isi dulu
      // supaya baris kosong tetap bisa diedit.
      while (current.length <= index) current.push({});
      current[index] = value;
      return { ...prev, [group]: { ...prev[group], [field]: current } };
    });

  const patchObjectField = (group, objectField, field, value) =>
    setDraft((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [objectField]: { ...prev[group][objectField], [field]: value },
      },
    }));

  // Efek samping harus di luar updater: updater bisa dipanggil dua kali oleh StrictMode.
  const applyServerGroup = (group, groupValue) => {
    setDraft((prev) => ({ ...prev, [group]: groupValue }));
    applySiteSettings(group, groupValue);
  };

  const save = async (group) => {
    setSavingGroup(group);
    setFeedback(null);
    try {
      const res = await api.put(`/api/admin/settings/${group}`, draft[group]);
      applyServerGroup(group, res[group]);
      setFeedback({ type: "success", group, text: "Saved." });
    } catch (err) {
      setFeedback({ type: "error", group, text: err.message });
    } finally {
      setSavingGroup("");
    }
  };

  const reset = async (group) => {
    if (!confirm(`Reset ${group} to the default content?`)) return;
    setSavingGroup(group);
    setFeedback(null);
    try {
      const res = await api.del(`/api/admin/settings/${group}`);
      applyServerGroup(group, res[group]);
      setFeedback({ type: "success", group, text: "Reset to defaults." });
    } catch (err) {
      setFeedback({ type: "error", group, text: err.message });
    } finally {
      setSavingGroup("");
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-20">
        <span
          className="h-6 w-6 animate-spin rounded-full border border-line border-t-accent"
          role="status"
          aria-label="Loading site settings"
        />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="space-y-3 border border-accent p-5">
        <p role="alert" className="text-sm text-accentbright">
          {error}
        </p>
        <button type="button" onClick={load} className={buttonLine}>
          Try again
        </button>
      </div>
    );
  }

  const hero = draft.hero;
  const about = draft.about;
  const cv = draft.cv;
  const connect = draft.connect;
  const showcase = draft.showcase;
  const brand = draft.brand;
  const techstack = draft.techstack || {};
  const techStackItems = Array.isArray(techstack.items) ? techstack.items : [];
  const experience = cv.experience || {};
  const education = cv.education || {};
  const skills = Array.isArray(cv.skills) ? cv.skills : [];
  const links = connect.links;

  const groupFeedback = (group) =>
    feedback?.group === group ? (
      <p
        role={feedback.type === "error" ? "alert" : "status"}
        className={`border p-3 text-xs ${feedback.type === "error" ? "border-accent text-accentbright" : "border-line text-ink"}`}
      >
        {feedback.text}
      </p>
    ) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-xl font-medium tracking-tight2 text-ink">Site</h1>
          <p className="mt-1 text-xs text-quiet">
            Edit or clear the page content. Saving an empty field hides that part of the page.
          </p>
        </div>
        {uploading && (
          <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet" role="status">
            Uploading image
          </p>
        )}
      </div>

      <Panel
        title="Hero"
        description="Home headline, tagline, typing roles, and tech stack chips."
        onSave={() => save("hero")}
        onReset={() => reset("hero")}
        saving={savingGroup === "hero"}
      >
        {groupFeedback("hero")}
        <InputField
          label="Eyebrow"
          value={hero.eyebrow}
          onChange={(e) => patch("hero", "eyebrow", e.target.value)}
          placeholder="Portfolio / 2026"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Title line 1"
            value={hero.titleTop}
            onChange={(e) => patch("hero", "titleTop", e.target.value)}
          />
          <InputField
            label="Title line 2"
            value={hero.titleBottom}
            onChange={(e) => patch("hero", "titleBottom", e.target.value)}
          />
        </div>
        <TextAreaField
          label="Tagline"
          value={hero.tagline}
          onChange={(e) => patch("hero", "tagline", e.target.value)}
          rows={3}
        />
        <ClearRow onClear={() => patch("hero", "tagline", "")} />
        <TextAreaField
          label="Typing roles, one per line"
          value={joinList(hero.roles)}
          onChange={(e) => patch("hero", "roles", splitList(e.target.value))}
          rows={3}
        />
        <TextAreaField
          label="Tech stack, one per line"
          value={joinList(hero.techStack)}
          onChange={(e) => patch("hero", "techStack", splitList(e.target.value))}
          rows={3}
        />
        <ClearRow onClear={() => patch("hero", "techStack", [])} />
      </Panel>

      <Panel
        title="About"
        description="Heading, summary, quote, and profile photo."
        onSave={() => save("about")}
        onReset={() => reset("about")}
        saving={savingGroup === "about"}
      >
        {groupFeedback("about")}
        <TextAreaField
          label="Heading"
          value={about.heading}
          onChange={(e) => patch("about", "heading", e.target.value)}
          rows={2}
        />
        <TextAreaField
          label="Summary"
          value={about.summary}
          onChange={(e) => patch("about", "summary", e.target.value)}
          rows={4}
        />
        <ClearRow onClear={() => patch("about", "summary", "")} />
        <InputField
          label="Quote"
          value={about.quote}
          onChange={(e) => patch("about", "quote", e.target.value)}
        />
        <ClearRow onClear={() => patch("about", "quote", "")} />
        <ImageField
          label="Profile photo"
          value={about.photoUrl}
          onChange={(url) => patch("about", "photoUrl", url)}
          onUploading={setUploading}
        />
        <InputField
          label="Profile photo 640w variant"
          value={about.photoThumbUrl}
          onChange={(e) => patch("about", "photoThumbUrl", e.target.value)}
        />
        <ClearRow onClear={() => patch("about", "photoThumbUrl", "")} />
      </Panel>

      <Panel
        title="CV"
        description="Profile summary, skills, experience, education, and the certificate archive link."
        onSave={() => save("cv")}
        onReset={() => reset("cv")}
        saving={savingGroup === "cv"}
      >
        {groupFeedback("cv")}
        <TextAreaField
          label="Profile summary"
          value={cv.summary}
          onChange={(e) => patch("cv", "summary", e.target.value)}
          rows={4}
        />
        <ClearRow onClear={() => patch("cv", "summary", "")} />

        {skills.map((skill, index) => (
          <div key={`skill-${index}`} className="space-y-2 border border-line-soft p-3">
            <InputField
              label={`Skill group ${index + 1}`}
              value={skill.group}
              onChange={(e) => patchNested("cv", "skills", index, { ...skill, group: e.target.value })}
            />
            <TextAreaField
              label="Items, one per line"
              value={joinList(skill.items)}
              onChange={(e) =>
                patchNested("cv", "skills", index, { ...skill, items: splitList(e.target.value) })
              }
              rows={3}
            />
          </div>
        ))}

        <div className="space-y-2 border border-line-soft p-3">
          <InputField
            label="Experience role"
            value={experience.role || ""}
            onChange={(e) => patchObjectField("cv", "experience", "role", e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Period"
              value={experience.period || ""}
              onChange={(e) => patchObjectField("cv", "experience", "period", e.target.value)}
            />
            <InputField
              label="Organization"
              value={experience.org || ""}
              onChange={(e) => patchObjectField("cv", "experience", "org", e.target.value)}
            />
          </div>
          <TextAreaField
            label="Experience bullets, one per line"
            value={joinList(experience.bullets)}
            onChange={(e) => patchObjectField("cv", "experience", "bullets", splitList(e.target.value))}
            rows={3}
          />
        </div>

        <div className="space-y-2 border border-line-soft p-3">
          <InputField
            label="Education school"
            value={education.school || ""}
            onChange={(e) => patchObjectField("cv", "education", "school", e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Status"
              value={education.status || ""}
              onChange={(e) => patchObjectField("cv", "education", "status", e.target.value)}
            />
            <InputField
              label="Note"
              value={education.note || ""}
              onChange={(e) => patchObjectField("cv", "education", "note", e.target.value)}
            />
          </div>
        </div>

        <InputField
          label="Certificate archive URL"
          value={cv.archiveUrl}
          onChange={(e) => patch("cv", "archiveUrl", e.target.value)}
          placeholder="https://drive.google.com/..."
        />
        <ClearRow onClear={() => patch("cv", "archiveUrl", "")} />
      </Panel>

      <Panel
        title="Connect"
        description="Contact form destination email and the four connect links."
        onSave={() => save("connect")}
        onReset={() => reset("connect")}
        saving={savingGroup === "connect"}
      >
        {groupFeedback("connect")}
        <InputField
          label="Contact form email"
          value={connect.contactEmail}
          onChange={(e) => patch("connect", "contactEmail", e.target.value)}
          placeholder="name@example.com"
        />
        <ClearRow onClear={() => patch("connect", "contactEmail", "")} />

        {CONNECT_NAMES.map((name, index) => {
          const link = links[index];
          return (
            <div key={name} className="space-y-2 border border-line-soft p-3">
              <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">{name}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Label"
                  value={link.label}
                  onChange={(e) => patchNested("connect", "links", index, { ...link, name, label: e.target.value })}
                />
                <InputField
                  label="Handle"
                  value={link.handle}
                  onChange={(e) => patchNested("connect", "links", index, { ...link, name, handle: e.target.value })}
                />
              </div>
              <InputField
                label="URL"
                value={link.url}
                onChange={(e) => patchNested("connect", "links", index, { ...link, name, url: e.target.value })}
                placeholder="https://..."
              />
            </div>
          );
        })}
      </Panel>

      <Panel
        title="Showcase"
        description="Heading and subheading for the Portfolio Showcase section."
        onSave={() => save("showcase")}
        onReset={() => reset("showcase")}
        saving={savingGroup === "showcase"}
      >
        {groupFeedback("showcase")}
        <InputField
          label="Heading"
          value={showcase.heading}
          onChange={(e) => patch("showcase", "heading", e.target.value)}
        />
        <ClearRow onClear={() => patch("showcase", "heading", "")} />
        <TextAreaField
          label="Subheading"
          value={showcase.subheading}
          onChange={(e) => patch("showcase", "subheading", e.target.value)}
          rows={2}
        />
        <ClearRow onClear={() => patch("showcase", "subheading", "")} />
      </Panel>

      <Panel
        title="Tech Stack"
        description="Synced from github.com at build time. Reset restores the last synced list."
        onSave={() => save("techstack")}
        onReset={() => reset("techstack")}
        saving={savingGroup === "techstack"}
      >
        {groupFeedback("techstack")}
        <p className="text-xs text-quiet">
          Source: github.com/{techstack.user || "29nls"}
          {techstack.generatedAt
            ? `, synced ${new Date(techstack.generatedAt).toLocaleString("en-GB")}`
            : ""}
        </p>
        {techStackItems.length === 0 ? (
          <p className="border border-line bg-surface-deep p-3 text-xs text-quiet">
            No entries yet. Run npm run sync:techstack, then rebuild.
          </p>
        ) : (
          <ul className="divide-y divide-line border border-line">
            {techStackItems.map((item, index) => (
              <li key={item.language || index} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-sm text-ink">{item.label || item.language}</span>
                <span className="text-xs tabular-nums text-quiet">
                  {typeof item.repos === "number" ? `${item.repos} repos` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel
        title="Brand"
        description="Site name in the navbar and footer, plus the favicon."
        onSave={() => save("brand")}
        onReset={() => reset("brand")}
        saving={savingGroup === "brand"}
      >
        {groupFeedback("brand")}
        <InputField
          label="Site name"
          value={brand.siteName}
          onChange={(e) => patch("brand", "siteName", e.target.value)}
        />
        <ClearRow onClear={() => patch("brand", "siteName", "")} />
        <ImageField
          label="Favicon"
          value={brand.faviconUrl}
          onChange={(url) => patch("brand", "faviconUrl", url)}
          onUploading={setUploading}
        />
      </Panel>

      <p className="flex items-center gap-2 text-xs text-quiet">
        <Plus className="h-3 w-3" aria-hidden="true" />
        Defaults live in src/site/settings.js; reset restores them.
      </p>
    </div>
  );
}
