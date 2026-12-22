import React from 'react';
import { Activity, Compass, Brain, Layers, Cpu, ShieldCheck, MapPin, Database, Award, ArrowRight, Heart, Smile } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (tab: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-12">
      {/* Hero Section */}
      <div className="relative rounded-3xl p-8 sm:p-12 overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-5">
            <Award className="w-3.5 h-3.5" /> Full-Spectrum Neuro-Care Platform
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            AI-Based Alzheimer’s Detection, Treatment Locator &amp; Virtual Therapist
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            An integrated medical decision-support architecture uniting{' '}
            <strong className="text-white font-medium">Hybrid CNN + SVM MRI classification</strong>, an intelligent{' '}
            <strong className="text-white font-medium">ML Treatment Recommender</strong>, and an empathetic{' '}
            <strong className="text-rose-300 font-medium">Virtual Therapist</strong> providing continuous emotional support for positively diagnosed patients.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate('mri-detect')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
            >
              <Activity className="w-4 h-4" />
              <span>MRI Detection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('treatment-locator')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 transition transform hover:-translate-y-0.5"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>Treatment Locator</span>
            </button>
            <button
              onClick={() => onNavigate('virtual-therapist')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 border border-rose-500/40 font-semibold text-sm transition transform hover:-translate-y-0.5"
            >
              <Heart className="w-4 h-4 text-rose-400 fill-rose-500/40" />
              <span>Virtual Therapist</span>
            </button>
          </div>
        </div>
      </div>

      {/* Three Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Module 1 Card */}
        <div className="rounded-2xl p-6 bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-5">
              <Brain className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              1. Hybrid CNN + SVM Detection
            </h2>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Extracts 128-D spatial neuro-features from cranial MRI scans via CNN, classified with an RBF-kernel SVM margin for high sensitivity across 4 stages.
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                <span>Strict radiological validation rejects non-MRI</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                <span>Biomarkers &amp; Grad-CAM heatmaps</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('mri-detect')}
            className="mt-6 w-full py-2.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 font-medium text-xs border border-blue-500/30 transition flex items-center justify-center gap-2"
          >
            Launch MRI Detection <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Module 2 Card */}
        <div className="rounded-2xl p-6 bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              2. ML Treatment Locator
            </h2>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Haversine geodesic distance + Random Forest suitability scoring (0-100%) ranking memory clinics, neurology wings, and specialized hospitals.
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Spherical geodesic formula (R = 6,371 km)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Stage-guided automatic specialty mapping</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('treatment-locator')}
            className="mt-6 w-full py-2.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-medium text-xs border border-emerald-500/30 transition flex items-center justify-center gap-2"
          >
            Explore Treatment Locator <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Module 3 Card: Virtual Therapist */}
        <div className="rounded-2xl p-6 bg-slate-900/70 border border-rose-900/40 hover:border-rose-700/60 transition flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5">
              <Heart className="w-6 h-6 fill-rose-500/30" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              3. Continuous Virtual Therapist
            </h2>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Provides empathetic psychological counseling, cognitive grounding, memory anchoring routines, and caregiver guidance for positively diagnosed patients.
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>Calibrated tone per diagnosed dementia stage</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>4-4 breathing &amp; 5-4-3-2-1 sensory exercises</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('virtual-therapist')}
            className="mt-6 w-full py-2.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-medium text-xs border border-rose-500/30 transition flex items-center justify-center gap-2"
          >
            Open Virtual Therapist <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Architectural Flow Diagram */}
      <div className="rounded-2xl p-8 bg-slate-900/60 border border-slate-800">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-400" />
          End-to-End System Integration Flow
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center flex flex-col justify-center">
            <span className="text-[10px] font-mono font-bold text-blue-400 uppercase">Step 1</span>
            <span className="font-semibold text-sm text-white mt-1">Brain MRI Scan</span>
            <span className="text-xs text-slate-400 mt-1">176×208 axial pixel ingestion &amp; denoising</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center flex flex-col justify-center">
            <span className="text-[10px] font-mono font-bold text-blue-400 uppercase">Step 2</span>
            <span className="font-semibold text-sm text-white mt-1">CNN Extractor</span>
            <span className="text-xs text-slate-400 mt-1">Extracts 128-D spatial feature vector</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center flex flex-col justify-center">
            <span className="text-[10px] font-mono font-bold text-blue-400 uppercase">Step 3</span>
            <span className="font-semibold text-sm text-white mt-1">SVM Classifier</span>
            <span className="text-xs text-slate-400 mt-1">RBF kernel maximum-margin prediction</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center flex flex-col justify-center">
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Step 4</span>
            <span className="font-semibold text-sm text-white mt-1">Care Handover</span>
            <span className="text-xs text-slate-400 mt-1">Maps detected stage to medical care plan</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center flex flex-col justify-center">
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Step 5</span>
            <span className="font-semibold text-sm text-white mt-1">ML Locator</span>
            <span className="text-xs text-slate-400 mt-1">Haversine + RF multi-attribute ranking</span>
          </div>
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div className="rounded-2xl p-8 bg-slate-900/60 border border-slate-800">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-400" />
          Technical Stack &amp; Machine Learning Engineering
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block mb-1">Deep Learning</span>
            <span className="font-semibold text-white text-sm">TensorFlow / Keras</span>
            <p className="text-slate-400 mt-1">Lightweight 4-block CNN + GAP (~380K params)</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block mb-1">Classifier &amp; Recommender</span>
            <span className="font-semibold text-white text-sm">scikit-learn &amp; joblib</span>
            <p className="text-slate-400 mt-1">SVC with RBF kernel &amp; Random Forest ensemble</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block mb-1">Explainability</span>
            <span className="font-semibold text-white text-sm">Grad-CAM</span>
            <p className="text-slate-400 mt-1">Gradient-weighted activation map heatmaps</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <span className="text-slate-400 block mb-1">Database &amp; Geodesics</span>
            <span className="font-semibold text-white text-sm">SQLite &amp; Haversine</span>
            <p className="text-slate-400 mt-1">Isolated user audit logs &amp; spherical distance</p>
          </div>
        </div>
      </div>

      {/* Ethical Medical Disclaimer Banner */}
      <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-800/50 flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300 font-semibold block text-sm mb-1">
            Academic Decision-Support &amp; Non-Clinical Disclaimer
          </strong>
          This application is an educational engineering research thesis prototype. Predictions and class labels represent computational pattern recognition on research dataset categories (ADNI/OASIS) and do <strong>NOT</strong> constitute a clinical medical diagnosis. All healthcare assessments and decisions must be performed by licensed medical practitioners.
        </div>
      </div>
    </div>
  );
};
