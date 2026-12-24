import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Microscope,
  Stethoscope,
} from 'lucide-react';
import { DISEASE_GUIDE, DISEASE_KEYS } from '../data/diseases';
import RiskBadge from '../components/RiskBadge';

export default function DiseaseGuide() {
  const navigate = useNavigate();

  const handleTestClass = (classKey) => {
    navigate('/diagnostics', { state: { sampleClass: classKey } });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/70">
          <Eye className="h-3.5 w-3.5" />
          Ophthalmic Reference Atlas
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Retinal Disease Guide
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Clinical overview, hallmark fundus photography, diagnostic cues evaluated by our
          DenseNet121 model, and evidence-based next steps for all four RetinaGuard AI classes.
        </p>
      </div>

      {/* Disease Cards Grid */}
      <div className="mt-10 space-y-8">
        {DISEASE_KEYS.map((key, index) => {
          const disease = DISEASE_GUIDE[key];
          const isNormal = key === 'Normal';

          return (
            <article
              key={disease.id}
              className="clinical-card overflow-hidden rounded-3xl"
            >
              <div className="grid lg:grid-cols-12">
                {/* Real Fundus Image Column */}
                <div className="relative flex flex-col justify-between bg-slate-950 p-5 sm:p-6 lg:col-span-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-slate-200 backdrop-blur-sm">
                      CLASS 0{index + 1}
                    </span>
                    <RiskBadge riskKey={disease.riskKey} size="sm" />
                  </div>

                  <div className="my-5 overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                    <img
                      src={disease.image}
                      alt={`Authentic retinal fundus photograph of ${disease.name}`}
                      className="aspect-square w-full object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-400">
                      Posterior pole fundus capture
                    </p>
                    <button
                      type="button"
                      onClick={() => handleTestClass(key)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-500"
                    >
                      Try in Scanner
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Clinical Knowledge Column */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-slate-900">
                          {disease.name}
                        </h2>
                        <p className="mt-1 text-sm font-medium text-teal-700">
                          {disease.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-600">
                      {disease.overview}
                    </p>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      {/* Symptoms / Healthy Features */}
                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                          {isNormal ? (
                            <CheckCircle2 className="h-4 w-4 text-teal-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                          )}
                          {isNormal ? 'Healthy Visual Indicators' : 'Key Symptoms'}
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                          {disease.symptoms.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Causes / Protective Factors */}
                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                          <Eye className="h-4 w-4 text-sky-600" />
                          {isNormal ? 'Healthy Retinal Characteristics' : 'Primary Causes & Risks'}
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                          {disease.causes.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* What the AI Looks For */}
                      <div className="rounded-2xl border border-teal-200/70 bg-teal-50/50 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-900">
                          <Microscope className="h-4 w-4 text-teal-700" />
                          What the AI Looks For (Grad-CAM)
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-teal-950/80">
                          {disease.aiLooksFor.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recommended Next Steps / Routine Care */}
                      <div className="rounded-2xl border border-sky-200/70 bg-sky-50/50 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
                          <Stethoscope className="h-4 w-4 text-sky-700" />
                          {isNormal ? 'Routine Care Tips' : 'Recommended Next Steps'}
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-sky-950/80">
                          {disease.nextSteps.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
