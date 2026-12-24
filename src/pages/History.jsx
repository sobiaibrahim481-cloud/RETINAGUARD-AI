import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Download,
  Eye,
  History as HistoryIcon,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import {
  clearHistory,
  deleteHistoryRecord,
  loadHistory,
  resetSeedHistory,
} from '../utils/historyStorage';
import { downloadClinicalPdfReport } from '../utils/pdfReport';

export default function History() {
  const [records, setRecords] = useState(() => loadHistory());
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [downloadingId, setDownloadingId] = useState(null);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      const matchesRisk = riskFilter === 'ALL' || r.riskLevel === riskFilter;
      const matchesQuery =
        !q ||
        r.patientName?.toLowerCase().includes(q) ||
        r.predictedClass?.toLowerCase().includes(q) ||
        r.id?.toLowerCase().includes(q);
      return matchesRisk && matchesQuery;
    });
  }, [records, query, riskFilter]);

  const handleView = (record) => {
    navigate('/diagnostics', { state: { viewRecord: record } });
  };

  const handleDownload = async (record) => {
    setDownloadingId(record.id);
    try {
      await downloadClinicalPdfReport(record, 0.55);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = (id) => {
    setRecords(deleteHistoryRecord(id));
  };

  const handleResetDemo = () => {
    setRecords(resetSeedHistory());
  };

  const handleClearAll = () => {
    setRecords(clearHistory());
  };

  const stats = useMemo(() => {
    const highRisk = records.filter((r) => r.riskLevel === 'HIGH').length;
    const borderline = records.filter((r) => Number(r.confidence) < 70).length;
    return { total: records.length, highRisk, borderline };
  }, [records]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200/70">
            <HistoryIcon className="h-3.5 w-3.5" />
            Local Screening Archive
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Screening History
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Records are stored locally in your browser via <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">localStorage</code> for quick review and PDF re-export.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Demo Records
          </button>
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Compact Summary Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="clinical-card rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500">Total Screenings</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="clinical-card rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500">High-Risk Flagged</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600">{stats.highRisk}</p>
        </div>
        <div className="clinical-card rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500">Borderline (&lt; 70% Conf.)</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600">{stats.borderline}</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patient, condition, or report ID..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'LOW', 'MODERATE', 'HIGH'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setRiskFilter(level)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                riskFilter === level
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-700'
              }`}
            >
              {level === 'ALL' ? 'All Risk Levels' : `${level} RISK`}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="clinical-card mt-5 overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Date & ID</th>
                <th className="px-5 py-3.5">Patient Name</th>
                <th className="px-5 py-3.5">Predicted Condition</th>
                <th className="px-5 py-3.5">Risk Level</th>
                <th className="px-5 py-3.5">Confidence</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <p className="font-semibold text-slate-700">No screening records found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Run a new analysis on the AI Diagnostics page or restore demo records.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((record) => {
                  const conf = Number(record.confidence || 0);
                  const isBorderline = conf < 70;
                  const formattedDate = new Date(record.timestamp).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <tr
                      key={record.id}
                      className="transition-colors hover:bg-teal-50/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 font-medium text-slate-800">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formattedDate}
                        </div>
                        <p className="mt-0.5 pl-5 text-[11px] font-mono text-slate-400">
                          {record.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={record.sourceImage || '/images/fundus-normal.jpg'}
                            alt=""
                            className="h-10 w-10 rounded-lg border border-slate-200 bg-black object-cover"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">
                              {record.patientName || 'Anonymous Patient'}
                            </p>
                            <p className="text-xs text-slate-500">
                              Age: {record.patientAge || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {record.predictedClass}
                      </td>

                      <td className="px-5 py-4">
                        <RiskBadge riskKey={record.riskLevel} size="sm" />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {conf.toFixed(1)}%
                          </span>
                          {isBorderline && (
                            <span
                              title="Borderline confidence (< 70%) — Manual review recommended"
                              className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              Review
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              isBorderline ? 'bg-amber-500' : 'bg-teal-600'
                            }`}
                            style={{ width: `${Math.min(100, conf)}%` }}
                          />
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleView(record)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            disabled={downloadingId === record.id}
                            onClick={() => handleDownload(record)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {downloadingId === record.id ? 'Export...' : 'PDF'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(record.id)}
                            aria-label="Delete record"
                            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
