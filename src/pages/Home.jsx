import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cpu,
  FileDown,
  Layers,
  PlayCircle,
  ScanEye,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import IrisVisual from '../components/IrisVisual';
import { DISEASE_GUIDE, DISEASE_KEYS } from '../data/diseases';
import RiskBadge from '../components/RiskBadge';

const KPI_ITEMS = [
  {
    value: '93.5%',
    label: 'Unseen Test Accuracy',
    detail: 'Evaluated on held-out 15% split',
    icon: ShieldCheck,
  },
  {
    value: '100%',
    label: 'DR Recall',
    detail: 'Zero missed diabetic retinopathy cases',
    icon: Activity,
  },
  {
    value: '4',
    label: 'Retinal Classes',
    detail: 'Cataract, DR, Glaucoma & Normal',
    icon: Layers,
  },
  {
    value: 'Grad-CAM',
    label: 'Explainability',
    detail: 'Dense block heatmap + CLAHE vessels',
    icon: ScanEye,
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Upload Fundus Scan',
    description:
      'Drag and drop a JPG or PNG retinal fundus image, optionally adding patient name and age for report labeling.',
    icon: UploadCloud,
    accent: 'from-teal-500 to-teal-600',
  },
  {
    num: '02',
    title: 'AI + Grad-CAM Analysis',
    description:
      'Our DenseNet121 pipeline classifies the retina across 4 conditions while producing Grad-CAM heatmaps and CLAHE vessel enhancement.',
    icon: Cpu,
    accent: 'from-sky-500 to-sky-600',
  },
  {
    num: '03',
    title: 'Download Clinical PDF Report',
    description:
      'Review multi-class probabilities, risk badges, and clinical guidance, then export a crisp, shareable PDF screening report.',
    icon: FileDown,
    accent: 'from-emerald-500 to-teal-600',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="hero-mint-gradient relative overflow-hidden border-b border-teal-100/70">
        {/* Subtle decorative dot matrix */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.25]"
          style={{
            backgroundImage: 'radial-gradient(rgba(13,148,136,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
          {/* Left Copy Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              Powered by DenseNet121 • Grad-CAM Explainable AI
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.55rem]">
              AI-powered eye{' '}
              <span className="bg-gradient-to-r from-teal-600 via-teal-600 to-sky-600 bg-clip-text text-transparent">
                disease detection
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
              Upload a retinal fundus image to screen for potential signs of Cataract, Diabetic
              Retinopathy, Glaucoma, or a Healthy Retina — with explainable heatmaps, CLAHE vessel
              enhancement, and downloadable clinical PDF reports.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/diagnostics"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-600/30"
              >
                <ScanEye className="h-4.5 w-4.5" />
                Analyze Image
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-teal-300 hover:bg-white hover:text-teal-700"
              >
                <PlayCircle className="h-4.5 w-4.5 text-teal-600" />
                How It Works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                Supports JPG & PNG fundus scans
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                Instant PDF screening summary
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                4,217 balanced training images
              </span>
            </div>
          </div>

          {/* Right Realistic Iris Visual */}
          <div className="lg:col-span-6">
            <IrisVisual />
          </div>
        </div>
      </section>

      {/* KPI / TRUST STRIP */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KPI_ITEMS.map(({ value, label, detail, icon: Icon }) => (
              <div
                key={label}
                className="flex items-start gap-4 rounded-2xl border border-slate-200/75 bg-slate-50/55 p-4 transition hover:border-teal-200 hover:bg-teal-50/30"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm ring-1 ring-slate-200/70">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {value}
                  </p>
                  <p className="text-sm font-semibold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (3-STEP SECTION) */}
      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/70">
            Clinical Screening Workflow
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            From retinal scan to explainable report in three steps
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Designed for rapid ophthalmic triage and transparent AI-assisted clinical review.
          </p>
        </div>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          {/* Subtle connecting rail on desktop */}
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-teal-200 via-sky-200 to-emerald-200 md:block" />

          {STEPS.map(({ num, title, description, icon: Icon, accent }) => (
            <div
              key={num}
              className="clinical-card clinical-card-hover relative flex flex-col rounded-2xl p-7"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-md shadow-teal-600/15`}
                >
                  <Icon className="h-5.5 w-5.5" />
                </div>
                <span className="font-display text-3xl font-extrabold text-slate-200">
                  {num}
                </span>
              </div>
              <h3 className="mt-6 font-display text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SCREENED CONDITIONS PREVIEW */}
      <section className="border-t border-slate-200/80 bg-gradient-to-b from-white to-[#f2faf8]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70">
                Multi-Class Classification
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900">
                Four retinal conditions screened simultaneously
              </h2>
            </div>
            <Link
              to="/disease-guide"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              Explore Disease Guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DISEASE_KEYS.map((key) => {
              const d = DISEASE_GUIDE[key];
              return (
                <Link
                  key={d.id}
                  to="/disease-guide"
                  className="clinical-card clinical-card-hover group overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-square overflow-hidden bg-slate-950">
                    <img
                      src={d.image}
                      alt={`Retinal fundus example showing ${d.name}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3">
                      <RiskBadge riskKey={d.riskKey} size="sm" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {d.shortName}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {d.tagline}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
