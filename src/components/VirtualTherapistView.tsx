import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  MessageCircle,
  Sparkles,
  Send,
  RefreshCw,
  ShieldCheck,
  Brain,
  Compass,
  Smile,
  Sun,
  Volume2,
  BookMarked,
  Info,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Activity,
  ArrowRight,
  User,
  Coffee,
  Flame,
} from 'lucide-react';
import { AlzheimerClass, TherapistMessage, UserProfile } from '../types';

interface VirtualTherapistViewProps {
  initialStage?: AlzheimerClass;
  currentUser: UserProfile | null;
  onNavigateToTreatment?: (specialty: string) => void;
  onNavigateToMri?: () => void;
  onRequireAuth?: () => void;
}

const STAGE_LABELS: Record<AlzheimerClass, { name: string; color: string; desc: string }> = {
  Very_Mild_Demented: {
    name: 'Very Mild Cognitive Impairment',
    color: 'emerald',
    desc: 'Focus on memory anchors, stress reduction, and emotional validation.',
  },
  Mild_Demented: {
    name: 'Mild Alzheimer’s Diagnosis',
    color: 'amber',
    desc: 'Focus on structured daily living, gentle routines, and reassuring comfort.',
  },
  Moderate_Demented: {
    name: 'Moderate Alzheimer’s Diagnosis',
    color: 'rose',
    desc: 'Focus on sensory calm, emotional safety, familiar grounding, and caregiver support.',
  },
  Non_Demented: {
    name: 'Normal Cognition / Brain Wellness',
    color: 'blue',
    desc: 'Focus on cognitive longevity, anxiety alleviation, and neuroprotective lifestyle habits.',
  },
};

const COMFORT_TOOLS = [
  {
    id: 'breathing',
    title: '4-4 Box Breathing',
    desc: 'Calms acute anxiety and resets parasympathetic tone.',
    icon: Sun,
    action: 'Inhale gently for 4 counts... hold for 2... exhale slowly for 4 counts. Repeat 3 times.',
  },
  {
    id: 'grounding',
    title: '5-4-3-2-1 Sensory Reset',
    desc: 'Re-anchors consciousness in moments of disorientation or overwhelm.',
    icon: Coffee,
    action: 'Notice 3 comforting things you see, 2 gentle textures you can touch, and 1 peaceful sound right now.',
  },
  {
    id: 'affirmation',
    title: 'Daily Compassion Mantras',
    desc: 'Affirms self-worth beyond cognitive test scores or memory lapses.',
    icon: Heart,
    action: '“I am safe. My worth is not defined by memory. I take this journey one peaceful moment at a time.”',
  },
  {
    id: 'caregiver',
    title: 'Caregiver Respite Check',
    desc: 'Guidance and support for family members walking beside the patient.',
    icon: Smile,
    action: 'Remember: You cannot pour from an empty cup. Take 15 guilt-free minutes for yourself today.',
  },
];

export const VirtualTherapistView: React.FC<VirtualTherapistViewProps> = ({
  initialStage = 'Very_Mild_Demented',
  currentUser,
  onNavigateToTreatment,
  onNavigateToMri,
}) => {
  const [selectedStage, setSelectedStage] = useState<AlzheimerClass>(initialStage);
  const [patientName, setPatientName] = useState<string>(currentUser ? currentUser.name : 'Valued Patient');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'toolkit' | 'guidance'>('chat');
  const [activeExercise, setActiveExercise] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message calibrated to the diagnosis
  const [messages, setMessages] = useState<TherapistMessage[]>([
    {
      id: 'welcome-1',
      sender: 'therapist',
      text: `Hello ${currentUser ? currentUser.name : ''}. I'm Dr. Elena Vance, your Virtual Supportive Care Therapist. If you or a loved one have recently received a positive neuroimaging diagnosis, I want you to know: you are not alone on this journey. Hearing this news can evoke feelings of fear, grief, and uncertainty, and every feeling you have is completely valid.\n\nI am here to offer continuous, compassionate support, gentle daily memory coping strategies, and a listening heart anytime you need. How are you feeling in your body and mind right now?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stageContext: initialStage,
      actionSuggestions: [
        'I just received my diagnosis and I feel overwhelmed',
        'How can I stay calm when I misplace things?',
        'Can you teach me a simple calming breathing exercise?',
        'What should I tell my family members?',
      ],
      category: 'emotional',
    },
  ]);

  // Keep stage updated if props change
  useEffect(() => {
    if (initialStage) {
      setSelectedStage(initialStage);
    }
  }, [initialStage]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: TherapistMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/virtual-therapist/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          patientStage: selectedStage,
          patientName: patientName || 'Patient',
          conversationHistory: messages.map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      const data = await response.json();

      const therapistMsg: TherapistMessage = {
        id: `therapist-${Date.now()}`,
        sender: 'therapist',
        text: data.reply || 'I hear you, and I am standing right beside you with care and support.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stageContext: selectedStage,
        actionSuggestions: data.suggestedPrompts || [
          'Tell me more about memory routines',
          'How can I relieve caregiver stress?',
          'Let’s do another calming exercise',
        ],
        category: 'emotional',
      };

      setMessages((prev) => [...prev, therapistMsg]);

      if (data.comfortExercise) {
        setActiveExercise(data.comfortExercise);
      }
    } catch (err) {
      console.error('Therapist API call failed, using local compassionate fallback:', err);
      // Fallback
      setTimeout(() => {
        const fallbackMsg: TherapistMessage = {
          id: `therapist-${Date.now()}`,
          sender: 'therapist',
          text: `Thank you for sharing that with me. Please take a gentle, deep breath in and know that whatever you are facing today, you do not have to conquer everything at once. Focus only on this single peaceful hour. What is one small thing that can bring comfort to your space right now?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          stageContext: selectedStage,
          actionSuggestions: [
            'How can I talk to my family about this?',
            'What routines reduce daily confusion?',
            'Can you guide me through a calming pause?',
          ],
          category: 'emotional',
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStageChange = (newStage: AlzheimerClass) => {
    setSelectedStage(newStage);
    const stageInfo = STAGE_LABELS[newStage];
    const updateMsg: TherapistMessage = {
      id: `sys-${Date.now()}`,
      sender: 'therapist',
      text: `I have updated our care context to **${stageInfo.name}**. ${stageInfo.desc} I am adjusting my guidance and pacing to support you and your family best at this specific stage.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stageContext: newStage,
      actionSuggestions: [
        'What coping habits work best for this stage?',
        'How can we prepare our home environment?',
        'What specialized doctors should we see next?',
      ],
      category: 'guidance',
    };
    setMessages((prev) => [...prev, updateMsg]);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'therapist',
        text: `Welcome back, ${patientName}. A fresh page is ready. Whenever you're feeling anxious, seeking reassurance, or needing guidance through today's activities, I am right here for you.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stageContext: selectedStage,
        actionSuggestions: [
          'Help me calm anxiety about the future',
          'What are some good morning routines?',
          'Tips for staying socially connected',
        ],
        category: 'emotional',
      },
    ]);
    setActiveExercise(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl p-6 sm:p-8 border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-1/3 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Heart className="w-3.5 h-3.5 fill-rose-500/30" />
              Patient Continuity &amp; Emotional Wellness
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Virtual Supportive Care Therapist
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Continuous emotional companionship, cognitive grounding, and practical guidance for patients positively diagnosed with Alzheimer’s Disease and their caregivers.
            </p>
          </div>

          {/* Quick Handover to Facilities */}
          {onNavigateToTreatment && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigateToTreatment('Memory Clinic')}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>Locate Memory Clinics</span>
              </button>
              {onNavigateToMri && (
                <button
                  onClick={onNavigateToMri}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700 transition flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span>Review MRI Scans</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: Left Therapist Profile / Stage Calibrator & Right Interactive Chamber */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Stage Selector, Clinical Profile & Comfort Toolkit */}
        <div className="lg:col-span-4 space-y-5">
          {/* Therapist Card */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-indigo-500 p-0.5 shadow-lg shadow-rose-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center text-rose-400">
                  <Smile className="w-6 h-6" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Dr. Elena Vance, Psy.D.</h3>
                <p className="text-xs text-slate-400">Neuro-Geriatric Supportive Care</p>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Continuous Session Available 24/7
                </div>
              </div>
            </div>

            {/* Stage Selector */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-2.5">
              <label className="text-xs font-semibold text-slate-300 block flex items-center justify-between">
                <span>Diagnosed Clinical Stage:</span>
                <span className="text-[10px] text-blue-400 font-mono">Calibrated Support</span>
              </label>

              <div className="grid grid-cols-1 gap-1.5">
                {(['Very_Mild_Demented', 'Mild_Demented', 'Moderate_Demented', 'Non_Demented'] as AlzheimerClass[]).map(
                  (stg) => {
                    const info = STAGE_LABELS[stg];
                    const isSelected = selectedStage === stg;
                    return (
                      <button
                        key={stg}
                        onClick={() => handleStageChange(stg)}
                        className={`p-2.5 rounded-xl text-left text-xs transition border flex items-center justify-between ${
                          isSelected
                            ? 'bg-rose-950/40 border-rose-500/60 text-white font-medium shadow-inner'
                            : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-slate-200">{info.name}</div>
                          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{info.desc}</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 ml-2" />}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Patient Name Input */}
            <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5">
              <label className="text-[11px] text-slate-400 font-medium block">
                Preferred Name for Personalized Reassurance:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter name or loved one's name"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Calming Toolkit Buttons */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-3">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Immediate Comfort Exercises
            </h3>

            <div className="space-y-2">
              {COMFORT_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    onClick={() => {
                      setActiveExercise(tool.action);
                      handleSendMessage(`I'd like help with the ${tool.title}`);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/60 hover:border-rose-500/40 transition group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-200 group-hover:text-white transition">
                          {tool.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{tool.desc}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reassurance & Caregiver Guidance Card */}
          <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-800/30 text-xs text-indigo-200/90 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-indigo-300">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Safe Therapeutic Environment</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Dr. Vance is an empathetic conversational companion trained in dementia validation therapy, cognitive reframing, and sensory grounding. For clinical medication changes or urgent emergencies, consult your medical team.
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Conversational Chamber */}
        <div className="lg:col-span-8 flex flex-col h-[700px] rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden">
          {/* Top Chamber Header */}
          <div className="p-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <div>
                <span className="font-bold text-sm text-white block leading-tight">
                  Supportive Care Conversation
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Context: <strong className="text-rose-300">{STAGE_LABELS[selectedStage].name}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleClearChat}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition flex items-center gap-1.5"
                title="Start a fresh conversation"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Chat</span>
              </button>
            </div>
          </div>

          {/* Active Grounding Banner (if active) */}
          {activeExercise && (
            <div className="px-4 py-3 bg-gradient-to-r from-rose-950/50 via-pink-950/30 to-slate-900 border-b border-rose-900/50 flex items-start justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Sun className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-spin-slow" />
                <div>
                  <strong className="text-rose-200 block text-xs">Calming Mindfulness Practice:</strong>
                  <span className="text-slate-300 text-[11px] leading-relaxed">{activeExercise}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveExercise(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg) => {
              const isTherapist = msg.sender === 'therapist';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isTherapist ? 'items-start' : 'items-end'} space-y-2`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-xs sm:text-sm leading-relaxed shadow-md ${
                      isTherapist
                        ? 'bg-slate-800/90 text-slate-100 border border-slate-700/80 rounded-tl-sm'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-sm'
                    }`}
                  >
                    {/* Speaker identity */}
                    <div className="flex items-center justify-between gap-4 mb-1.5 pb-1 border-b border-white/10 text-[11px]">
                      <span className="font-semibold flex items-center gap-1.5">
                        {isTherapist ? (
                          <>
                            <Heart className="w-3 h-3 text-rose-400 fill-rose-500/40" />
                            <span className="text-rose-300">Dr. Elena Vance</span>
                          </>
                        ) : (
                          <>
                            <User className="w-3 h-3 text-blue-200" />
                            <span>{patientName || 'You'}</span>
                          </>
                        )}
                      </span>
                      <span className="text-[10px] opacity-60 font-mono">{msg.timestamp}</span>
                    </div>

                    {/* Message Body */}
                    <div className="whitespace-pre-line text-slate-200 leading-relaxed font-normal">
                      {msg.text}
                    </div>

                    {/* Suggested follow-up prompts if attached by therapist */}
                    {isTherapist && msg.actionSuggestions && msg.actionSuggestions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-700/60 space-y-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                          Suggested Responses &amp; Topics:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.actionSuggestions.map((prompt, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSendMessage(prompt)}
                              className="px-2.5 py-1 rounded-lg bg-slate-700/60 hover:bg-rose-900/40 hover:border-rose-500/50 border border-slate-600/40 text-[11px] text-slate-200 hover:text-white transition text-left"
                            >
                              💬 {prompt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="p-3.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-rose-400 animate-pulse fill-rose-500/40" />
                  <span className="italic">Dr. Vance is reflecting on your thoughts...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Share your thoughts, fears, symptoms, or ask for guidance..."
                disabled={isLoading}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 transition"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-rose-600/20 disabled:opacity-40 transition flex items-center gap-1.5"
              >
                <span>Send</span>
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>Continuous emotional validation &bull; All conversations remain confidential</span>
              <span className="hidden sm:inline">Powered by Gemini &amp; Neuro-Support Rules</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
