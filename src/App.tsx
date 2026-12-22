import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { AlzheimersDetectionView } from './components/AlzheimersDetectionView';
import { TreatmentLocatorView } from './components/TreatmentLocatorView';
import { VirtualTherapistView } from './components/VirtualTherapistView';
import { HistoryView } from './components/HistoryView';
import { AuthModal } from './components/AuthModal';
import { AlzheimerClass, UserProfile } from './types';
import { getCurrentUser, logoutUser } from './utils/auth';
import { Brain, Activity, Compass, Heart, ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [initialTreatmentSpecialty, setInitialTreatmentSpecialty] = useState<string | undefined>(undefined);
  const [therapistStageContext, setTherapistStageContext] = useState<AlzheimerClass>('Very_Mild_Demented');
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
  };

  const handleNavigateToTreatment = (specialty: string) => {
    setInitialTreatmentSpecialty(specialty);
    setActiveTab('treatment-locator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToTherapist = (stage?: AlzheimerClass) => {
    if (stage) {
      setTherapistStageContext(stage);
    }
    setActiveTab('virtual-therapist');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Quota Defense Banner (Case A) */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'home' && (
          <HomeView
            onNavigate={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'mri-detect' && (
          <AlzheimersDetectionView
            currentUser={currentUser}
            onNavigateToTreatment={handleNavigateToTreatment}
            onNavigateToTherapist={handleNavigateToTherapist}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'treatment-locator' && (
          <TreatmentLocatorView
            initialSpecialty={initialTreatmentSpecialty}
            currentUser={currentUser}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'virtual-therapist' && (
          <VirtualTherapistView
            initialStage={therapistStageContext}
            currentUser={currentUser}
            onNavigateToTreatment={handleNavigateToTreatment}
            onNavigateToMri={() => {
              setActiveTab('mri-detect');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            currentUser={currentUser}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Academic Engineering Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 text-slate-400 py-10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-200 block text-sm">
                  NeuroML Care Research Platform
                </span>
                <span className="text-slate-500 block text-[11px] font-mono">
                  Detection &bull; Treatment Locator &bull; Virtual Supportive Therapist
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <button
                onClick={() => setActiveTab('mri-detect')}
                className="hover:text-blue-400 transition"
              >
                MRI Detection
              </button>
              <span className="text-slate-700">•</span>
              <button
                onClick={() => setActiveTab('treatment-locator')}
                className="hover:text-blue-400 transition"
              >
                Treatment Locator
              </button>
              <span className="text-slate-700">•</span>
              <button
                onClick={() => setActiveTab('virtual-therapist')}
                className="hover:text-rose-400 transition flex items-center gap-1"
              >
                <Heart className="w-3 h-3 text-rose-400" />
                Virtual Therapist
              </button>
              <span className="text-slate-700">•</span>
              <button
                onClick={() => setActiveTab('history')}
                className="hover:text-blue-400 transition"
              >
                Audit History
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <p className="flex items-center gap-1">
              Engineered with Hybrid CNN + SVM, Grad-CAM, Haversine Random Forest, and Continuous Empathetic Therapy.
            </p>
            <div className="flex items-center gap-2 text-amber-400/80 bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Academic decision-support prototype. For clinical diagnosis, consult a certified neurologist.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
