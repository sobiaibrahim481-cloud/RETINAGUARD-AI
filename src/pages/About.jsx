import {
  Activity,
  Award,
  Code2,
  Cpu,
  Database,
  Eye,
  GraduationCap,
  Layers,
  ScanEye,
  Sparkles,
} from 'lucide-react';

const ARCH_SPECS = [
  {
    label: 'Backbone Network',
    value: 'DenseNet121',
    note: 'ImageNet Transfer Learning (PyTorch)',
    icon: Cpu,
  },
  {
    label: 'Balanced Dataset',
    value: '4,217 Scans',
    note: 'Kaggle Retinal Fundus Images',
    icon: Database,
  },
  {
    label: 'Validation Accuracy',
    value: '94.30%',
    note: 'Best checkpoint (15% val split)',
    icon: Award,
  },
  {
    label: 'Unseen Test Accuracy',
    value: '93.53%',
    note: 'Final held-out 15% test split',
    icon: Activity,
  },
];

const PIPELINE_STEPS = [
  {
    title: 'LAB-Space CLAHE Preprocessing',
    description:
      'Converts raw RGB fundus captures into the CIE LAB color space and applies Contrast Limited Adaptive Histogram Equalization (CLAHE) exclusively to the L (luminance) channel. This enhances faint microaneurysms, optic cup borders, and fine vessel networks without distorting clinical hues.',
    icon: Eye,
    badge: 'Preprocessing',
  },
  {
    title: 'Stratified Data Split & Augmentation',
    description:
      'The 4,217 balanced retinal fundus images spanning Cataract, Diabetic Retinopathy, Glaucoma, and Normal are partitioned into 70% training, 15% validation, and 15% unseen test sets with normalized clinical input tensors.',
    icon: Database,
    badge: '70 / 15 / 15 Split',
  },
  {
    title: 'DenseNet121 Feature Reuse',
    description:
      'Dense connectivity feeds every layer with feature maps from all preceding layers, enabling strong gradient flow and fine-grained multi-scale capture of both tiny exudates and global lens haze or disc excavation.',
    icon: Layers,
    badge: 'PyTorch',
  },
  {
    title: 'Grad-CAM Visual Explainability',
    description:
      'Gradient-weighted Class Activation Mapping hooks into the final dense block convolutional activations, projecting a spatial importance heatmap over the original fundus scan to justify every prediction visually.',
    icon: ScanEye,
    badge: 'XAI Layer',
  },
];

const TEAM = [
  {
    name: 'Ayesha Javeed',
    id: 'FA23-BSCS-483',
    initials: 'AJ',
    role: 'BS Computer Science — Model Engineering & Research',
    accent: 'from-teal-600 to-emerald-600',
  },
  {
    name: 'Sobia Ibrahim',
    id: 'FA23-BSCS-481',
    initials: 'SI',
    role: 'BS Computer Science — Full-Stack & Explainable AI',
    accent: 'from-sky-600 to-teal-600',
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/70">
          <Sparkles className="h-3.5 w-3.5" />
          Technical Methodology & Research Team
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          About RetinaGuard AI & Model Architecture
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Built to pair high-sensitivity multi-class retinal classification with transparent visual
          explanations clinicians and students can audit at a glance.
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ARCH_SPECS.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="clinical-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{note}</p>
          </div>
        ))}
      </div>

      {/* Dataset Split Visualizer */}
      <section className="clinical-card mt-8 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Balanced Dataset Partitioning (4,217 Images)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Stratified split across Cataract, Diabetic Retinopathy, Glaucoma, and Normal fundus scans.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
            100% DR Recall on Test Set
          </span>
        </div>

        <div className="mt-6 flex h-10 w-full overflow-hidden rounded-xl shadow-inner">
          <div
            style={{ width: '70%' }}
            className="flex items-center justify-center bg-gradient-to-r from-teal-600 to-teal-500 text-xs font-bold text-white"
          >
            Train • 70% (~2,952)
          </div>
          <div
            style={{ width: '15%' }}
            className="flex items-center justify-center bg-sky-600 text-[11px] font-bold text-white"
          >
            Val • 15%
          </div>
          <div
            style={{ width: '15%' }}
            className="flex items-center justify-center bg-slate-800 text-[11px] font-bold text-white"
          >
            Test • 15%
          </div>
        </div>

        <div className="mt-4 grid gap-4 text-xs text-slate-600 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">Training Set (70%)</p>
            <p className="mt-1">~2,952 balanced images for DenseNet121 transfer-learning fine-tuning.</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">Validation Set (15%)</p>
            <p className="mt-1">~632 images guiding learning rate scheduling and checkpointing (94.30% acc).</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-900">Unseen Test Set (15%)</p>
            <p className="mt-1">~633 strictly held-out scans reporting final 93.53% accuracy &amp; 100% DR recall.</p>
          </div>
        </div>
      </section>

      {/* Architecture Pipeline */}
      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          End-to-End Inference & Explainability Pipeline
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {PIPELINE_STEPS.map(({ title, description, icon: Icon, badge }) => (
            <div key={title} className="clinical-card rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/15 to-sky-500/15 text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {badge}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Backend Integration Callout */}
      <section className="mt-8 rounded-2xl border border-teal-200/80 bg-gradient-to-r from-teal-50/80 via-white to-sky-50/80 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Modular FastAPI / Flask Integration Layer
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Ready for instant PyTorch deployment: update{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-teal-800 ring-1 ring-slate-200">
                  API_BASE_URL
                </code>{' '}
                and set{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-teal-800 ring-1 ring-slate-200">
                  USE_MOCK_FALLBACK = false
                </code>{' '}
                inside <code className="font-mono text-slate-800">src/services/api.js</code> to
                connect your live <code className="font-mono text-slate-800">POST /predict</code>{' '}
                endpoint.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Project Team */}
      <section className="mt-14">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-2xl font-bold text-slate-900">Project Team</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Developed by the RetinaGuard AI undergraduate research team.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {TEAM.map((member) => (
            <div
              key={member.id}
              className="clinical-card clinical-card-hover flex items-center gap-5 rounded-2xl p-6"
            >
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${member.accent} font-display text-xl font-bold text-white shadow-md shadow-teal-600/20`}
              >
                {member.initials}
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">{member.name}</h3>
                <p className="mt-0.5 font-mono text-xs font-semibold text-teal-700">{member.id}</p>
                <p className="mt-1.5 text-xs text-slate-600">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
