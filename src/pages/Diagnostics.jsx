import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileImage,
  Info,
  Loader2,
  ScanEye,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import RiskBadge from '../components/RiskBadge';
import { DISEASE_GUIDE, DISEASE_KEYS, RISK_LEVELS, SAMPLE_SCANS } from '../data/diseases';
import { API_BASE_URL, USE_MOCK_FALLBACK, predictFundusImage } from '../services/api';
import { saveHistoryRecord } from '../utils/historyStorage';
import { generateClaheImage, generateGradCamHeatmap } from '../utils/imageProcessing';
import { downloadClinicalPdfReport } from '../utils/pdfReport';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
      <p className="font-semibold text-slate-900">{item.name}</p>
      <p className="mt-0.5 font-mono font-bold text-teal-700">{item.probability.toFixed(1)}%</p>
    </div>
  );
}

export default function Diagnostics() {
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [hintClass, setHintClass] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [gradCamOpacity, setGradCamOpacity] = useState(0.55);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [result, setResult] = useState(null);
  const [gradcamLayer, setGradcamLayer] = useState('');
  const [claheImage, setClaheImage] = useState('');

  // Reset helper for "New Analysis" navbar button
  const resetWorkspace = useCallback(() => {
    setPatientName('');
    setPatientAge('');
    setSelectedFile(null);
    setPreviewUrl('');
    setHintClass(null);
    setResult(null);
    setGradcamLayer('');
    setClaheImage('');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  // Generate client-side visual explainability maps whenever a result needs them
  const buildVisualMaps = useCallback(async (imgSrc, predictedClass, existingGrad, existingClahe) => {
    try {
      const [grad, clahe] = await Promise.all([
        existingGrad ? Promise.resolve(existingGrad) : generateGradCamHeatmap(imgSrc, predictedClass, 440),
        existingClahe ? Promise.resolve(existingClahe) : generateClaheImage(imgSrc, 440),
      ]);
      setGradcamLayer(grad);
      setClaheImage(clahe);
    } catch {
      // Non-fatal; fallback stays empty gracefully
    }
  }, []);

  // Handle route navigation states (New Analysis reset, Disease Guide try sample, History view)
  useEffect(() => {
    const state = location.state;
    if (!state) return;

    if (state.reset) {
      resetWorkspace();
    } else if (state.sampleClass) {
      const sample = SAMPLE_SCANS.find((s) => s.classKey === state.sampleClass);
      if (sample) {
        loadSampleScan(sample);
      }
    } else if (state.viewRecord) {
      const rec = state.viewRecord;
      const info = DISEASE_GUIDE[rec.predictedClass] || DISEASE_GUIDE.Normal;
      setPatientName(rec.patientName || '');
      setPatientAge(rec.patientAge === 'N/A' ? '' : rec.patientAge || '');
      setPreviewUrl(rec.sourceImage || info.image);
      setSelectedFile({ name: rec.fileName || 'archived_scan.jpg', isSample: true });
      setHintClass(rec.predictedClass);
      setResult({
        ...rec,
        clinicalSummary: rec.clinicalSummary || info.overview,
        symptoms: rec.symptoms || info.symptoms,
        nextSteps: rec.nextSteps || info.nextSteps,
        aiLooksFor: info.aiLooksFor,
      });
      buildVisualMaps(rec.sourceImage || info.image, rec.predictedClass, rec.gradcamImage, rec.claheImage);
    }
    // Clear transient navigation state reference
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const handleFileAccepted = (file) => {
    setErrorMsg('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setErrorMsg('Please upload a valid JPG or PNG retinal fundus image.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File exceeds 15 MB limit. Please select a smaller fundus image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result));
      setSelectedFile(file);
      setHintClass(null);
      setResult(null);
      setGradcamLayer('');
      setClaheImage('');
    };
    reader.readAsDataURL(file);
  };

  const loadSampleScan = async (sample, borderlineDemo = false) => {
    setErrorMsg('');
    setResult(null);
    setGradcamLayer('');
    setClaheImage('');
    setPatientName(sample.patientName);
    setPatientAge(sample.age);
    setPreviewUrl(sample.image);
    setHintClass(sample.classKey);

    const fileName = borderlineDemo
      ? `borderline_${sample.classKey.toLowerCase().replace(/\s+/g, '_')}.jpg`
      : `${sample.classKey.toLowerCase().replace(/\s+/g, '_')}_sample.jpg`;

    try {
      const res = await fetch(sample.image);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
      setSelectedFile(file);
    } catch {
      setSelectedFile({ name: fileName, isSample: true });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileAccepted(file);
  };

  const handleRunScreening = async () => {
    if (!previewUrl) {
      setErrorMsg('Please upload a retinal fundus image or choose a sample scan first.');
      return;
    }

    setErrorMsg('');
    setIsAnalyzing(true);

    try {
      const prediction = await predictFundusImage({
        file: selectedFile,
        patientName,
        patientAge,
        hintClass,
      });

      const enrichedResult = {
        ...prediction,
        sourceImage: previewUrl,
      };

      await buildVisualMaps(
        previewUrl,
        enrichedResult.predictedClass,
        enrichedResult.gradcamImage,
        enrichedResult.claheImage
      );

      setResult(enrichedResult);
      saveHistoryRecord(enrichedResult);
    } catch (err) {
      setErrorMsg(err?.message || 'An unexpected error occurred during AI screening.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!result) return;
    setIsExporting(true);
    try {
      await downloadClinicalPdfReport(
        {
          ...result,
          sourceImage: previewUrl || result.sourceImage,
          claheImage: claheImage || result.claheImage,
        },
        gradCamOpacity
      );
    } finally {
      setIsExporting(false);
    }
  };

  const chartData = useMemo(() => {
    if (!result?.probabilities) return [];
    return DISEASE_KEYS.map((key) => ({
      name: key,
      shortName: key === 'Diabetic Retinopathy' ? 'Diabetic Ret.' : key,
      probability: Number(result.probabilities[key] ?? 0),
      color: DISEASE_GUIDE[key]?.chartColor || '#0d9488',
      isPredicted: key === result.predictedClass,
    }));
  }, [result]);

  const confidence = Number(result?.confidence || 0);
  const isBorderline = result && confidence < 70;
  const riskMeta = result ? RISK_LEVELS[result.riskLevel] || RISK_LEVELS.LOW : null;
  const isLiveBackendResult = result?.mode === 'live';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Workspace Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/90 px-3 py-1 text-xs font-semibold text-teal-800">
            <ScanEye className="h-3.5 w-3.5 text-teal-600" />
            Interactive Ophthalmic Screening Workspace
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900">
            AI Retinal Diagnostics
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Upload a fundus photograph for multi-class DenseNet121 analysis, Grad-CAM visual
            attribution, and CLAHE retinal vessel enhancement.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm sm:self-auto"
          title={`Configured backend: ${API_BASE_URL}/predict`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              USE_MOCK_FALLBACK ? 'bg-amber-400' : 'bg-emerald-500'
            }`}
          />
          {USE_MOCK_FALLBACK ? 'Demo Inference Mode (API Ready)' : `Connected: ${API_BASE_URL}`}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="mt-8 grid items-start gap-7 lg:grid-cols-12">
        {/* ================= LEFT PANEL: INPUTS & UPLOAD ================= */}
        <section className="clinical-card space-y-6 rounded-3xl p-6 lg:col-span-5 lg:sticky lg:top-24">
          {/* Patient Metadata */}
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Patient Information <span className="text-xs font-normal text-slate-400">(Optional)</span>
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label
                  htmlFor="patient-name"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Patient Name
                </label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Ayesha Khan"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              <div>
                <label
                  htmlFor="patient-age"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Age
                </label>
                <input
                  id="patient-age"
                  type="number"
                  min="1"
                  max="120"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  placeholder="Yrs"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>
          </div>

          {/* Drag-and-Drop Fundus Uploader */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Retinal Fundus Image
              </h2>
              {previewUrl && (
                <button
                  type="button"
                  onClick={resetWorkspace}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !previewUrl && fileInputRef.current?.click()}
              className={`relative mt-3 overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200 ${
                isDragging
                  ? 'border-teal-500 bg-teal-50/70'
                  : previewUrl
                  ? 'border-slate-200 bg-slate-950'
                  : 'cursor-pointer border-slate-300 bg-slate-50/70 hover:border-teal-400 hover:bg-teal-50/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) => handleFileAccepted(e.target.files?.[0])}
                className="hidden"
              />

              {previewUrl ? (
                <div className="relative flex aspect-square max-h-[300px] w-full items-center justify-center bg-black">
                  <img
                    src={previewUrl}
                    alt="Uploaded retinal fundus preview"
                    className="h-full w-full object-contain"
                  />

                  {/* Scanning beam animation while running inference */}
                  {isAnalyzing && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-teal-950/25">
                      <div className="h-1/2 w-full border-b-2 border-teal-400 bg-gradient-to-b from-transparent to-teal-400/25 animate-scan-line" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex items-center gap-2 rounded-full bg-slate-950/85 px-4 py-2 text-xs font-semibold text-teal-300 shadow-lg backdrop-blur">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Running DenseNet121 + Grad-CAM...
                        </div>
                      </div>
                    </div>
                  )}

                  {!isAnalyzing && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-slate-900"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      Replace
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-sky-50 text-teal-600 ring-1 ring-teal-200/70">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-slate-800">
                    Drop retinal fundus image here
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    or <span className="font-semibold text-teal-700 underline">browse files</span> (JPG / PNG, max 15 MB)
                  </p>
                </div>
              )}
            </div>

            {selectedFile?.name && (
              <p className="mt-2 truncate text-xs text-slate-500">
                Selected: <span className="font-medium text-slate-700">{selectedFile.name}</span>
              </p>
            )}

            {/* Quick Sample Fundus Scans */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Quick Sample Scans
                </p>
                <button
                  type="button"
                  onClick={() => loadSampleScan(SAMPLE_SCANS[3], true)}
                  className="cursor-pointer text-[11px] font-semibold text-amber-700 hover:text-amber-800 hover:underline"
                >
                  Test &lt;70% Alert
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SAMPLE_SCANS.map((sample) => {
                  const active = hintClass === sample.classKey && !selectedFile?.name?.startsWith('borderline_');
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => loadSampleScan(sample)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition ${
                        active
                          ? 'border-teal-500 bg-teal-50 text-teal-800 ring-1 ring-teal-500/30'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-slate-50'
                      }`}
                    >
                      <img
                        src={sample.image}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-md bg-black object-cover"
                      />
                      <span className="truncate">{sample.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Grad-CAM Opacity Slider */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="gradcam-opacity"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
                Grad-CAM Overlay Opacity
              </label>
              <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-teal-700 ring-1 ring-slate-200">
                {gradCamOpacity.toFixed(2)}
              </span>
            </div>
            <input
              id="gradcam-opacity"
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={gradCamOpacity}
              onChange={(e) => setGradCamOpacity(parseFloat(e.target.value))}
              className="clinical-slider mt-3 w-full"
            />
            <div className="mt-1.5 flex justify-between text-[10px] font-medium text-slate-400">
              <span>0.1 (Subtle)</span>
              <span>0.5 (Balanced)</span>
              <span>0.9 (Vivid)</span>
            </div>
          </div>

          {/* Inline Error */}
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleRunScreening}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-teal-700 hover:to-teal-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                Analyzing Retinal Scan...
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                Run AI Screening
              </>
            )}
          </button>
        </section>

        {/* ================= RIGHT PANEL: RESULTS & EXPLAINABILITY ================= */}
        <section className="space-y-6 lg:col-span-7">
          {!result && !isAnalyzing && (
            <div className="clinical-card flex min-h-[540px] flex-col items-center justify-center rounded-3xl px-8 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-sky-50 text-teal-600 ring-1 ring-teal-200/70">
                <Activity className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900">
                Ready for retinal screening
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Upload a fundus photograph on the left (or select one of the four clinical sample
                scans) and click <strong className="text-slate-700">Run AI Screening</strong> to
                generate predictions, Grad-CAM heatmaps, CLAHE vessels, and a PDF report.
              </p>
              <div className="mt-8 grid w-full max-w-md grid-cols-3 gap-3 text-left">
                {[
                  { title: '4 Classes', sub: 'Multi-label probs' },
                  { title: 'Grad-CAM', sub: 'Heatmap overlay' },
                  { title: 'CLAHE', sub: 'Vessel sharpening' },
                ].map((chip) => (
                  <div
                    key={chip.title}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                  >
                    <p className="text-xs font-bold text-slate-800">{chip.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{chip.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isAnalyzing && !result && (
            <div className="clinical-card flex min-h-[540px] flex-col items-center justify-center rounded-3xl px-8 py-16 text-center">
              <div className="relative flex h-20 w-20 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-teal-400/20" />
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-600 ring-2 ring-teal-200">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              </div>
              <h2 className="mt-6 font-display text-xl font-bold text-slate-900">
                Executing Screening Pipeline
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Applying LAB-space CLAHE normalization, running DenseNet121 inference, and computing
                Grad-CAM activations on the final dense block...
              </p>
            </div>
          )}

          {result && (
            <>
              {/* Borderline Confidence Alert Banner (< 70%) */}
              {isBorderline && (
                <div className="flex items-start gap-3 rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-950 shadow-sm">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-orange-900">
                      Borderline Confidence Alert ({confidence.toFixed(1)}% &lt; 70%)
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-orange-800">
                      The model prediction falls below the 70% high-confidence threshold due to
                      possible overlapping retinal features or media artifacts.{' '}
                      <strong className="font-semibold">
                        Manual ophthalmologist review is strongly advised
                      </strong>{' '}
                      before making any clinical decision.
                    </p>
                  </div>
                </div>
              )}

              {/* Primary AI Finding Card */}
              <div className="clinical-card rounded-3xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Primary AI Finding
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="font-mono text-[11px] text-slate-500">{result.id}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                      {result.predictedClass}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Patient: <span className="font-medium text-slate-700">{result.patientName}</span>
                      {'  '}|{'  '}Age:{' '}
                      <span className="font-medium text-slate-700">{result.patientAge}</span>
                    </p>
                  </div>

                  <RiskBadge riskKey={result.riskLevel} />
                </div>

                {/* Confidence Progress Bar */}
                <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Model Confidence Score</span>
                    <span
                      className={`font-mono text-sm font-bold ${
                        isBorderline ? 'text-orange-600' : 'text-teal-700'
                      }`}
                    >
                      {confidence.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isBorderline ? 'bg-orange-500' : riskMeta?.barClass || 'bg-teal-600'
                      }`}
                      style={{ width: `${Math.min(100, confidence)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>Engine: {result.modelVersion || 'DenseNet121'}</span>
                    <span>
                      {isLiveBackendResult ? 'Live FastAPI Inference' : 'Simulated Fallback Mode'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Multi-Class Probability Distribution Bar Chart */}
              <div className="clinical-card rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Multi-Class Probability Distribution
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Softmax output probabilities across all four retinal classes
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(v) => `${v}%`}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={{ stroke: '#cbd5e1' }}
                      />
                      <YAxis
                        type="category"
                        dataKey="shortName"
                        width={102}
                        tick={{ fontSize: 12, fill: '#1e293b', fontWeight: 500 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                      <Bar dataKey="probability" radius={[0, 8, 8, 0]} barSize={24}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.isPredicted ? '#0d9488' : '#cbd5e1'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Side-by-Side Visual Explainability */}
              <div className="clinical-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Visual Explainability & Vessel Enhancement
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Adjust the left opacity slider to inspect Grad-CAM activation regions live
                    </p>
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200/70">
                    Opacity: {Math.round(gradCamOpacity * 100)}%
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {/* Grad-CAM Heatmap Card */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                    <div className="relative aspect-square w-full overflow-hidden bg-black">
                      <img
                        src={previewUrl || result.sourceImage}
                        alt="Original retinal scan beneath Grad-CAM"
                        className="h-full w-full object-cover"
                      />
                      {gradcamLayer && (
                        <img
                          src={gradcamLayer}
                          alt="Grad-CAM heatmap overlay"
                          style={{ opacity: result.gradcamImage ? 1 : gradCamOpacity }}
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-150"
                        />
                      )}
                      {gradcamLayer && !result.gradcamImage && (
                        <img
                          src={gradcamLayer}
                          alt=""
                          style={{ opacity: gradCamOpacity * 0.65 }}
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-150"
                        />
                      )}
                      {/* Mini JET legend bar */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-2 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[10px] text-slate-200 backdrop-blur">
                        <span>Low</span>
                        <div
                          className="h-1.5 flex-1 rounded-full"
                          style={{
                            background:
                              'linear-gradient(90deg, #000080, #0000ff, #00ffff, #ffff00, #ff0000)',
                          }}
                        />
                        <span>High</span>
                      </div>
                    </div>
                    <div className="border-t border-white/10 bg-slate-900 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <ScanEye className="h-3.5 w-3.5 text-teal-400" />
                        Grad-CAM Heatmap
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Final dense block spatial attention map
                      </p>
                    </div>
                  </div>

                  {/* CLAHE Enhanced Retinal Vessels Card */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                    <div className="relative aspect-square w-full overflow-hidden bg-black">
                      {claheImage ? (
                        <img
                          src={claheImage}
                          alt="CLAHE enhanced retinal blood vessels"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          Enhancing vessels...
                        </div>
                      )}
                    </div>
                    <div className="border-t border-white/10 bg-slate-900 px-3.5 py-2.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        CLAHE Enhanced Retinal Vessels
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        LAB luminance adaptive contrast boost
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clinical Summary, Symptoms, Next Steps & Download PDF */}
              <div className="clinical-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Clinical Summary & Guidance
                  </h3>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleDownloadPdf}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Download PDF Report
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {result.clinicalSummary}
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                      <CheckCircle2 className="h-4 w-4 text-teal-600" />
                      Symptoms to Watch
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                      {(result.symptoms || []).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-sky-200/70 bg-sky-50/50 p-4">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
                      <Stethoscope className="h-4 w-4 text-sky-700" />
                      Recommended Next Steps
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-sky-950/80">
                      {(result.nextSteps || []).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Medical Disclaimer */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <p className="leading-relaxed">
                    <strong className="font-semibold text-slate-800">Medical Disclaimer:</strong>{' '}
                    This automated screening output is for educational and clinical-support purposes
                    only and does not constitute a formal medical diagnosis. Please consult a
                    licensed ophthalmologist for a comprehensive examination.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Subtle API tip */}
          {USE_MOCK_FALLBACK && (
            <div className="flex items-start gap-2 rounded-2xl border border-slate-200/70 bg-white/75 px-4 py-3 text-xs text-slate-500">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <p>
                Running with realistic mock fallback data and live client-side CLAHE + Grad-CAM
                rendering. Update{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-slate-700">
                  API_BASE_URL
                </code>{' '}
                in <code className="font-mono text-slate-700">src/services/api.js</code> to connect
                your Python FastAPI/Flask DenseNet121 server.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
