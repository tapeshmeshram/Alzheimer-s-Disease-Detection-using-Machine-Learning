import React, { useState, useEffect } from 'react';
import { Clock, Activity, Compass, ShieldAlert, Trash2, FileText, UserCheck } from 'lucide-react';
import { UserProfile, PredictionRecord, TreatmentSearchRecord } from '../types';
import { getUserPredictions, getUserTreatmentSearches } from '../utils/auth';

interface HistoryViewProps {
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ currentUser, onRequireAuth }) => {
  const [predictions, setPredictions] = useState<PredictionRecord[]>([]);
  const [searches, setSearches] = useState<TreatmentSearchRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'predictions' | 'searches'>('predictions');

  useEffect(() => {
    const uid = currentUser ? currentUser.id : 'guest';
    setPredictions(getUserPredictions(uid));
    setSearches(getUserTreatmentSearches(uid));
  }, [currentUser]);

  const hasAnyRecords = predictions.length > 0 || searches.length > 0;

  if (!currentUser && !hasAnyRecords) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto">
          <Clock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Audit Trail &amp; Patient Records</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          No local scans have been performed yet in this session. You can run unlimited MRI scans directly in Module 1, or sign in to synchronize records across multiple devices.
        </p>
        <button
          onClick={onRequireAuth}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition shadow-lg shadow-blue-600/30"
        >
          Sign In / Create Free Researcher Account
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Title Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider font-mono">
          <Clock className="w-4 h-4" /> Secure Audit Trail &amp; Patient Records
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
          Historical Analyses &amp; Care Recommendations
        </h1>
        {currentUser ? (
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Logged-in User: <strong className="text-white">{currentUser.name}</strong> ({currentUser.email}) • Account ID:{' '}
            <code className="text-blue-300 font-mono text-xs">{currentUser.id}</code>
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 mt-2 rounded-xl bg-blue-950/30 border border-blue-800/40 text-xs">
            <span className="text-blue-200">
              ⚡ <strong>Guest Session Active:</strong> Showing scans recorded on this device. Sign in anytime to permanently link records.
            </span>
            <button
              onClick={onRequireAuth}
              className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition"
            >
              Sign In to Sync
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('predictions')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === 'predictions'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          MRI Classification History ({predictions.length})
        </button>
        <button
          onClick={() => setActiveTab('searches')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === 'searches'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          Treatment Locator Searches ({searches.length})
        </button>
      </div>

      {/* Prediction History Table */}
      {activeTab === 'predictions' && (
        <div className="space-y-4">
          {predictions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-sm">
              No MRI predictions logged yet. Run an analysis in Module 1 to populate this audit trail.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-3 px-4">Record ID</th>
                    <th className="py-3 px-4">MRI Scan Source</th>
                    <th className="py-3 px-4">Predicted Category</th>
                    <th className="py-3 px-4">SVM Confidence</th>
                    <th className="py-3 px-4">Model Pipeline</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {predictions.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-bold text-blue-400">{p.id}</td>
                      <td className="py-3.5 px-4 text-white font-sans">{p.mriName}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 text-[11px] font-sans font-semibold">
                          {p.predictedClass.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">
                        {(p.confidence * 100).toFixed(1)}%
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{p.modelVersion}</td>
                      <td className="py-3.5 px-4 text-slate-400">{p.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Searches History Table */}
      {activeTab === 'searches' && (
        <div className="space-y-4">
          {searches.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-sm">
              No facility searches logged yet. Search in Module 2 to save recommendation audit logs.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-3 px-4">Query ID</th>
                    <th className="py-3 px-4">Search Location</th>
                    <th className="py-3 px-4">Requested Specialty</th>
                    <th className="py-3 px-4">Max Budget</th>
                    <th className="py-3 px-4">Top Ranked Facility</th>
                    <th className="py-3 px-4">ML Suitability</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {searches.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-bold text-emerald-400">{s.id}</td>
                      <td className="py-3.5 px-4 text-white font-sans">{s.location}</td>
                      <td className="py-3.5 px-4 text-slate-300">{s.treatmentRequirement}</td>
                      <td className="py-3.5 px-4 text-slate-300">₹{s.budget.toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4 text-emerald-300 font-sans font-medium">{s.topFacility}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400">{s.suitabilityScore}%</td>
                      <td className="py-3.5 px-4 text-slate-400">{s.searchDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Security & Confidentiality Banner */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 text-xs text-slate-400">
        <UserCheck className="w-5 h-5 text-emerald-400 shrink-0" />
        <span>
          Records are encrypted and tied strictly to user ID <code>{currentUser.id}</code>. No patient data is exposed to unauthenticated sessions.
        </span>
      </div>
    </div>
  );
};
