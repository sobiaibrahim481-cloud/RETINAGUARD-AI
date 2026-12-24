import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { BrandLogo } from './Navbar';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <BrandLogo />
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Explainable AI-assisted ophthalmic screening platform powered by PyTorch
              DenseNet121, Grad-CAM visual attribution, and LAB-space CLAHE vessel enhancement.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
            <div>
              <h4 className="font-semibold text-slate-900">Platform</h4>
              <ul className="mt-3 space-y-2 text-slate-600">
                <li>
                  <Link to="/diagnostics" className="hover:text-teal-700">
                    AI Diagnostics
                  </Link>
                </li>
                <li>
                  <Link to="/disease-guide" className="hover:text-teal-700">
                    Disease Guide
                  </Link>
                </li>
                <li>
                  <Link to="/history" className="hover:text-teal-700">
                    Screening History
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900">Research</h4>
              <ul className="mt-3 space-y-2 text-slate-600">
                <li>
                  <Link to="/about" className="hover:text-teal-700">
                    Model Architecture
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-teal-700">
                    Dataset & Metrics
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-teal-700">
                    Team
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="font-semibold text-slate-900">Model Summary</h4>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                DenseNet121 • 4,217 Kaggle Fundus Images • 93.53% Test Accuracy • 100% DR Recall
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <p className="leading-relaxed">
              <strong className="font-semibold text-slate-800">Medical Disclaimer:</strong>{' '}
              RetinaGuard AI is a screening-support and academic research tool. Results are not a
              clinical diagnosis — always consult a qualified ophthalmologist for evaluation.
            </p>
          </div>
          <p className="shrink-0 text-slate-400">
            © {new Date().getFullYear()} RetinaGuard AI
          </p>
        </div>
      </div>
    </footer>
  );
}
