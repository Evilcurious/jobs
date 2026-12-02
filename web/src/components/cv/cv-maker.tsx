"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User, Briefcase, GraduationCap, Wrench, FolderKanban, FileText,
  Plus, Trash2, Sparkles, Layers, Loader2, Check, ArrowRight, Wand2, ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/cn";
import { CV_TEMPLATES } from "@/lib/cv-templates.mjs";

type Exp = { company: string; role: string; location: string; start: string; end: string; bullets: string[] };
type Edu = { school: string; degree: string; location: string; start: string; end: string; details: string };
type SkillGroup = { category: string; items: string };
type Project = { name: string; link: string; description: string };

const STEPS = [
  { id: "info", label: "About you", icon: User },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "exp", label: "Experience", icon: Briefcase },
  { id: "edu", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "review", label: "Generate", icon: Sparkles },
] as const;

function emptyExp(): Exp { return { company: "", role: "", location: "", start: "", end: "", bullets: [""] }; }
function emptyEdu(): Edu { return { school: "", degree: "", location: "", start: "", end: "", details: "" }; }

export function CvMaker() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [website, setWebsite] = useState("");
  const [github, setGithub] = useState("");
  const [summary, setSummary] = useState("");
  const [exps, setExps] = useState<Exp[]>([emptyExp()]);
  const [edus, setEdus] = useState<Edu[]>([]);
  const [skills, setSkills] = useState<SkillGroup[]>([{ category: "Languages", items: "" }]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [templateId, setTemplateId] = useState("devzard-clean");
  const [useAI, setUseAI] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");

  const cur = STEPS[step];

  async function generate() {
    setBusy(true); setError(""); setResult(null);
    const payload = {
      useAI,
      data: {
        fullName, title, email, phone, location, linkedin, website, github, summary,
        experiences: exps.filter(e => e.company || e.role).map(e => ({ ...e, bullets: e.bullets.filter(b => b.trim()) })),
        education: edus.filter(e => e.school || e.degree),
        skills: skills.filter(s => s.category || s.items).map(s => ({ category: s.category, items: s.items.split(",").map(x => x.trim()).filter(Boolean) })),
        projects: projects.filter(p => p.name),
        templateId,
      },
    };
    try {
      const r = await fetch("/api/cv/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "failed");
      setResult(j.markdown);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00C7E8] text-[#04131A] shadow-[0_4px_16px_rgba(0,199,232,0.3)]">
          <Wand2 className="size-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">CV Maker — Auto CV Builder</h1>
          <p className="text-sm text-muted">Answer step-by-step. Generate with <span className="font-medium text-foreground">or without AI</span> — your choice.</p>
        </div>
        <span className="ml-auto hidden items-center gap-1 rounded-full border border-brand/20 bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand md:inline-flex">
          <Layers className="size-3.5" /> {CV_TEMPLATES.length} templates
        </span>
      </div>

      {/* stepper */}
      <div className="mb-6 flex flex-wrap gap-1.5">
        {STEPS.map((s, i) => {
          const active = i === step;
          const done = i < step;
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                active ? "border-[#00C7E8] bg-[#00C7E8] text-[#04131A] shadow-[0_2px_10px_rgba(0,199,232,0.25)]"
                  : done ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-border bg-surface text-muted hover:bg-surface-hover",
              )}
            >
              {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="devzard-card p-6">
          {/* Step content */}
          {cur.id === "info" && (
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><User className="size-4 text-brand" /> Personal info</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name *" value={fullName} onChange={setFullName} placeholder="Jane Smith" required />
                <Field label="Professional title" value={title} onChange={setTitle} placeholder="Senior Backend Engineer" />
                <Field label="Email *" value={email} onChange={setEmail} placeholder="jane@example.com" type="email" />
                <Field label="Phone" value={phone} onChange={setPhone} placeholder="+1-555-0123" />
                <Field label="Location" value={location} onChange={setLocation} placeholder="San Francisco, CA" />
                <Field label="LinkedIn" value={linkedin} onChange={setLinkedin} placeholder="linkedin.com/in/jane" />
                <Field label="Website / Portfolio" value={website} onChange={setWebsite} placeholder="https://janesmith.dev" />
                <Field label="GitHub" value={github} onChange={setGithub} placeholder="github.com/janesmith" />
              </div>
            </div>
          )}

          {cur.id === "summary" && (
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><FileText className="size-4 text-brand" /> Professional summary</h2>
              <p className="text-xs text-muted">2–4 lines: who you are, what you build, impact. AI can polish this if enabled.</p>
              <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={5} placeholder="ML Engineer with 6 years building AI products..." className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15" />
              <div className="rounded-lg bg-[#00C7E8]/10 px-3 py-2 text-xs text-muted dark:bg-[#00C7E8]/[0.08]">Tip: write raw facts — AI mode will turn bullets into strong, quantified statements.</div>
            </div>
          )}

          {cur.id === "exp" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Briefcase className="size-4 text-brand" /> Experience</h2>
                <button type="button" onClick={() => setExps(s => [...s, emptyExp()])} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium hover:bg-surface-hover"><Plus className="size-3.5" /> Add role</button>
              </div>
              {exps.map((exp, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-surface/60 p-4">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted">Role #{idx + 1}</span>
                    {exps.length > 1 && (
                      <button type="button" onClick={() => setExps(s => s.filter((_, i) => i !== idx))} className="text-faint hover:text-red-500"><Trash2 className="size-4" /></button>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Company" value={exp.company} onChange={v => setExps(s => s.map((e, i) => i === idx ? { ...e, company: v } : e))} placeholder="Acme Inc." />
                    <Field label="Role" value={exp.role} onChange={v => setExps(s => s.map((e, i) => i === idx ? { ...e, role: v } : e))} placeholder="Senior Engineer" />
                    <Field label="Location" value={exp.location} onChange={v => setExps(s => s.map((e, i) => i === idx ? { ...e, location: v } : e))} placeholder="Remote · SF" />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Start" value={exp.start} onChange={v => setExps(s => s.map((e, i) => i === idx ? { ...e, start: v } : e))} placeholder="Jan 2022" />
                      <Field label="End" value={exp.end} onChange={v => setExps(s => s.map((e, i) => i === idx ? { ...e, end: v } : e))} placeholder="Present" />
                    </div>
                  </div>
                  <label className="mt-3 block text-xs font-medium text-muted">Bullets (one per line — impact + numbers)</label>
                  {exp.bullets.map((b, bi) => (
                    <div key={bi} className="mt-1.5 flex gap-2">
                      <input value={b} onChange={e => setExps(s => s.map((ee, i) => i === idx ? { ...ee, bullets: ee.bullets.map((bb, j) => j === bi ? e.target.value : bb) } : ee))} placeholder="Shipped X, improving Y by 30%..." className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand/50" />
                      {exp.bullets.length > 1 && (
                        <button type="button" onClick={() => setExps(s => s.map((ee, i) => i === idx ? { ...ee, bullets: ee.bullets.filter((_, j) => j !== bi) } : ee))} className="rounded-lg border border-border px-2 text-faint hover:text-red-500"><Trash2 className="size-4" /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => setExps(s => s.map((e, i) => i === idx ? { ...e, bullets: [...e.bullets, ""] } : e))} className="mt-2 inline-flex items-center gap-1 text-xs text-brand hover:underline"><Plus className="size-3" /> bullet</button>
                </div>
              ))}
            </div>
          )}

          {cur.id === "edu" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><GraduationCap className="size-4 text-brand" /> Education</h2>
                <button type="button" onClick={() => setEdus(s => [...s, emptyEdu()])} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium hover:bg-surface-hover"><Plus className="size-3.5" /> Add</button>
              </div>
              {edus.length === 0 && <p className="rounded-xl border border-dashed border-border bg-surface/30 p-4 text-sm text-muted">No education yet — add one or skip.</p>}
              {edus.map((ed, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-surface/60 p-4">
                  <div className="flex justify-end"><button type="button" onClick={() => setEdus(s => s.filter((_, i) => i !== idx))} className="text-faint hover:text-red-500"><Trash2 className="size-4" /></button></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="School" value={ed.school} onChange={v => setEdus(s => s.map((e, i) => i === idx ? { ...e, school: v } : e))} placeholder="Stanford University" />
                    <Field label="Degree" value={ed.degree} onChange={v => setEdus(s => s.map((e, i) => i === idx ? { ...e, degree: v } : e))} placeholder="BS Computer Science" />
                    <Field label="Start" value={ed.start} onChange={v => setEdus(s => s.map((e, i) => i === idx ? { ...e, start: v } : e))} placeholder="2016" />
                    <Field label="End" value={ed.end} onChange={v => setEdus(s => s.map((e, i) => i === idx ? { ...e, end: v } : e))} placeholder="2020" />
                    <div className="sm:col-span-2"><Field label="Details" value={ed.details} onChange={v => setEdus(s => s.map((e, i) => i === idx ? { ...e, details: v } : e))} placeholder="GPA 3.9, honors..." /></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cur.id === "skills" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Wrench className="size-4 text-brand" /> Skills</h2>
                <button type="button" onClick={() => setSkills(s => [...s, { category: "", items: "" }])} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium hover:bg-surface-hover"><Plus className="size-3.5" /> Group</button>
              </div>
              {skills.map((sg, idx) => (
                <div key={idx} className="flex gap-2">
                  <input value={sg.category} onChange={e => setSkills(s => s.map((x, i) => i === idx ? { ...x, category: e.target.value } : x))} placeholder="Category (e.g. Languages)" className="w-[160px] rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand/50" />
                  <input value={sg.items} onChange={e => setSkills(s => s.map((x, i) => i === idx ? { ...x, items: e.target.value } : x))} placeholder="Python, TypeScript, Go (comma-separated)" className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand/50" />
                  {skills.length > 1 && <button type="button" onClick={() => setSkills(s => s.filter((_, i) => i !== idx))} className="rounded-lg border border-border px-2 text-faint hover:text-red-500"><Trash2 className="size-4" /></button>}
                </div>
              ))}
            </div>
          )}

          {cur.id === "projects" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><FolderKanban className="size-4 text-brand" /> Projects</h2>
                <button type="button" onClick={() => setProjects(s => [...s, { name: "", link: "", description: "" }])} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium hover:bg-surface-hover"><Plus className="size-3.5" /> Add</button>
              </div>
              {projects.length === 0 && <p className="rounded-xl border border-dashed border-border bg-surface/30 p-4 text-sm text-muted">Optional — showcase open-source or side projects.</p>}
              {projects.map((p, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-surface/60 p-4">
                  <div className="flex justify-end"><button type="button" onClick={() => setProjects(s => s.filter((_, i) => i !== idx))} className="text-faint hover:text-red-500"><Trash2 className="size-4" /></button></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Name" value={p.name} onChange={v => setProjects(s => s.map((x, i) => i === idx ? { ...x, name: v } : x))} placeholder="Devzard Jobs" />
                    <Field label="Link" value={p.link} onChange={v => setProjects(s => s.map((x, i) => i === idx ? { ...x, link: v } : x))} placeholder="https://github.com/..." />
                    <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-muted">Description</label><textarea value={p.description} onChange={e => setProjects(s => s.map((x, i) => i === idx ? { ...x, description: e.target.value } : x))} rows={2} placeholder="What you built, stack, impact..." className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand/50" /></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cur.id === "review" && (
            <div className="space-y-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Sparkles className="size-4 text-brand" /> Generate CV</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                {CV_TEMPLATES.map(t => (
                  <button key={t.id} type="button" onClick={() => setTemplateId(t.id)} className={cn("rounded-xl border p-3 text-left transition", templateId === t.id ? "border-[#00C7E8] bg-[#00C7E8]/10 ring-2 ring-[#00C7E8]/20" : "border-border bg-surface hover:bg-surface-hover")}>
                    <span className="block h-2 w-8 rounded-full" style={{ background: t.accent }} />
                    <span className="mt-2 block text-sm font-medium text-foreground">{t.name}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{t.description}</span>
                    {templateId === t.id && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#00C7E8] px-2 py-0.5 text-[11px] font-semibold text-[#04131A]"><Check className="size-3" /> Selected</span>}
                  </button>
                ))}
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#00C7E8]/30 bg-[#00C7E8]/10 p-3">
                <input type="checkbox" checked={useAI} onChange={e => setUseAI(e.target.checked)} className="mt-0.5 accent-[#00C7E8]" />
                <span className="text-sm">
                  <span className="font-medium text-foreground">Polish with AI</span>
                  <span className="ml-2 rounded-full bg-[#00C7E8] px-2 py-0.5 text-[11px] font-semibold text-[#04131A]">Beta</span>
                  <span className="mt-1 block text-xs text-muted">Uses your saved API key (Config → API Keys) to rewrite bullets with stronger verbs and metrics. If no key is set, it falls back to the local template automatically.</span>
                </span>
              </label>

              {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">{error}</p>}
              {result && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300"><Check className="size-4" /> CV saved to cv.md</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => router.push("/cv")} className="rounded-lg bg-[#00C7E8] px-4 py-2 text-sm font-semibold text-[#04131A]">Open editor <ArrowRight className="ml-1 inline size-4" /></button>
                    <button type="button" onClick={() => navigator.clipboard.writeText(result)} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm hover:bg-surface-hover">Copy markdown</button>
                  </div>
                </div>
              )}

              <button type="button" onClick={() => void generate()} disabled={busy || !fullName.trim()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00C7E8] px-6 py-3 text-sm font-semibold text-[#04131A] shadow-[0_4px_16px_rgba(0,199,232,0.3)] hover:bg-[#0AE6FF] disabled:opacity-40">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
                {busy ? "Generating…" : useAI ? "Generate & polish with AI" : "Generate CV (no AI needed)"}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-faint"><ShieldCheck className="size-3.5" /> Without AI: instant, offline, 100% local. With AI: uses only your key — nothing else leaves your machine.</p>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-border pt-4">
            <button type="button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm disabled:opacity-40">Back</button>
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))} className="inline-flex items-center gap-2 rounded-lg bg-[#00C7E8] px-5 py-2 text-sm font-semibold text-[#04131A]">Next <ArrowRight className="size-4" /></button>
            ) : null}
          </div>
        </div>

        {/* side preview */}
        <div className="space-y-4">
          <div className="devzard-card p-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Live summary</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Name</dt><dd className="font-medium text-foreground">{fullName || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Email</dt><dd className="text-foreground">{email || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Roles</dt><dd className="text-foreground">{exps.filter(e => e.company || e.role).length}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Education</dt><dd className="text-foreground">{edus.length}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Template</dt><dd className="font-medium text-brand">{CV_TEMPLATES.find(t => t.id === templateId)?.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">AI polish</dt><dd className={cn("rounded-full px-2 py-0.5 text-xs font-medium", useAI ? "bg-[#00C7E8] text-[#04131A]" : "bg-surface-hover text-muted")}>{useAI ? "ON" : "OFF"}</dd></div>
            </dl>
          </div>
          <div className="rounded-xl border border-dashed border-border bg-surface/40 p-4 text-xs leading-relaxed text-muted">
            <span className="font-medium text-foreground">No AI? No problem.</span> The maker works fully offline: your answers → clean ATS-friendly markdown → saved as <code className="rounded bg-surface-hover px-1 font-mono">cv.md</code>. Add an API key in Config to unlock AI polishing — optional, not required.
          </div>
        </div>
      </div>

      {result && (
        <details className="devzard-card mt-6 p-4">
          <summary className="cursor-pointer text-sm font-medium text-foreground">Preview markdown</summary>
          <pre className="mt-3 max-h-[480px] overflow-auto rounded-lg bg-surface-hover p-4 text-xs leading-relaxed whitespace-pre-wrap">{result}</pre>
        </details>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted">{label} {required && <span className="text-red-500">*</span>}</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-brand/50 focus:ring-2 focus:ring-brand/15" />
    </label>
  );
}
