/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CameraCapture } from './components/CameraCapture';
import { SolutionDisplay } from './components/SolutionDisplay';
import { Dashboard } from './components/Dashboard';
import { Exams } from './components/Exams';
import { Chat } from './components/Chat';
import { Onboarding } from './components/Onboarding';
import { InstallGuide } from './components/InstallGuide';
import { analyzeProblemImage, ProblemAnalysis } from './services/geminiService';
import { compressImage } from './utils/imageUtils';
import { LayoutDashboard, Camera, BookOpen, User, Sparkles, Loader2, MessageCircle, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

type Tab = 'dashboard' | 'camera' | 'exams' | 'chat' | 'profile';

interface UserData {
  name: string;
  grade: string;
  avatar?: string;
}

const LOADING_MESSAGES = [
  "جاري استخراج المعادلات بدقة...",
  "السچاچ كاعد يراجع المنهج العراقي...",
  "لحظات، كاعد نكتبلك الحل النموذجي...",
  "جاري تحليل الرسوم البيانية...",
  "تقريباً خلصنا، ثواني بس..."
];

const LoadingOverlay = ({ progress }: { progress: number }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="relative w-40 h-40 mb-10">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="75"
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-white/5"
          />
          <motion.circle
            cx="80"
            cy="80"
            r="75"
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray="471"
            animate={{ strokeDashoffset: 471 - (471 * progress) / 100 }}
            className="text-primary"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-white">{progress}%</span>
          <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">جاري المعالجة</span>
        </div>
      </div>
      <div className="space-y-3 max-w-xs">
        <AnimatePresence mode="wait">
          <motion.h3 
            key={messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-xl font-black text-white"
          >
            {LOADING_MESSAGES[messageIndex]}
          </motion.h3>
        </AnimatePresence>
        <p className="text-slate-400 font-bold text-sm">السچاچ وياك بكل خطوة، لا تشيل هم</p>
      </div>
      <div className="mt-12 flex gap-3">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
            className="w-3 h-3 bg-primary rounded-full shadow-[0_0_10px_rgba(15,23,42,0.5)]"
          />
        ))}
      </div>
    </motion.div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [analysis, setAnalysis] = useState<ProblemAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [user, setUser] = useState<UserData | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Simulated progress timer
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 94) return prev;
          // Dynamic steps for a more natural feel
          const step = prev < 30 ? 15 : prev < 60 ? 8 : prev < 85 ? 3 : 1;
          return prev + step;
        });
      }, 150);
    } else {
      setLoadingProgress(100);
      const timeout = setTimeout(() => {
        setLoadingProgress(0);
      }, 400);
      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Load user from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('sajjaj_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleOnboardingComplete = (data: UserData) => {
    setUser(data);
    localStorage.setItem('sajjaj_user', JSON.stringify(data));
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#2563eb', '#ce1126', '#007a3d']
    });
  };

  const handleCapture = async (base64: string) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const compressed = await compressImage(base64);
      const result = await analyzeProblemImage(compressed, user.grade);
      setAnalysis(result);
      
      // Update stats
      const currentSolved = parseInt(localStorage.getItem('sajjaj_solved_count') || '0');
      localStorage.setItem('sajjaj_solved_count', (currentSolved + 1).toString());
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#ce1126', '#007a3d']
      });
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("عذراً، حدث خطأ أثناء تحليل الصورة. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (analysis) {
      return <SolutionDisplay analysis={analysis} onReset={() => setAnalysis(null)} />;
    }

    if (!user) return null;

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} onNavigate={setActiveTab} onShowInstallGuide={() => setShowInstallGuide(true)} />;
      case 'camera':
        return <CameraCapture onCapture={handleCapture} isLoading={isLoading} />;
      case 'exams':
        return <Exams grade={user.grade} />;
      case 'chat':
        return <Chat user={user} />;
      case 'profile':
        return (
          <div className="p-8 text-center space-y-6">
            <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto border-4 border-white shadow-xl overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-slate-400" />
              )}
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black">{user.name}</h2>
              <p className="text-slate-500 font-bold">{user.grade}</p>
            </div>
            <div className="grid gap-3 pt-6">
              <button 
                onClick={() => setShowInstallGuide(true)}
                className="w-full p-4 bg-primary text-white rounded-2xl font-bold text-center flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                <Download className="w-5 h-5" />
                تحميل التطبيق على الهاتف
              </button>
              <button className="w-full p-4 bg-white rounded-2xl border border-slate-100 font-bold text-right flex justify-between items-center">
                <span>تعديل المعلومات</span>
                <Sparkles className="w-4 h-4 text-primary" />
              </button>
              <button 
                onClick={() => {
                  localStorage.removeItem('sajjaj_user');
                  setUser(null);
                }}
                className="w-full p-4 bg-iraq-red/5 text-iraq-red rounded-2xl font-bold text-center"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        );
      default:
        return <Dashboard user={user} onNavigate={setActiveTab} onShowInstallGuide={() => setShowInstallGuide(true)} />;
    }
  };

  if (!user) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 relative shadow-2xl shadow-slate-200 lg:max-w-5xl lg:mx-auto">
      <AnimatePresence>
        {isLoading && <LoadingOverlay progress={loadingProgress} />}
      </AnimatePresence>

      {/* Quick Download Banner */}
      {!window.matchMedia('(display-mode: standalone)').matches && (
        <div className="bg-slate-900 text-white p-2 text-[10px] font-black text-center flex items-center justify-center gap-2">
          <span>لأفضل تجربة، حمل التطبيق على هاتفك</span>
          <button 
            onClick={() => setShowInstallGuide(true)}
            className="bg-primary px-2 py-0.5 rounded-full text-[8px]"
          >
            تحميل الآن
          </button>
        </div>
      )}
      
      {/* Header */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-100 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-black text-xs rotate-3">س</div>
          <span className="font-black text-xl tracking-tighter text-slate-800">السچاچ AI</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-iraq-green/10 text-iraq-green text-[10px] font-black px-3 py-1 rounded-full border border-iraq-green/20">
            {user.grade} 🇮🇶
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] font-black text-slate-400">
                {user.name[0]}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (analysis ? '-analysis' : '')}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      {!analysis && (
        <nav className="fixed bottom-0 left-0 right-0 max-w-4xl mx-auto bg-white/80 backdrop-blur-xl border-t border-slate-100 px-8 py-4 flex items-center justify-between z-40 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] lg:bottom-6 lg:rounded-[2.5rem] lg:border lg:border-slate-100 lg:shadow-2xl">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={LayoutDashboard} 
            label="الرئيسية" 
          />
          <NavButton 
            active={activeTab === 'exams'} 
            onClick={() => setActiveTab('exams')} 
            icon={BookOpen} 
            label="وزاريات" 
          />
          
          {/* Center Action Button */}
          <div className="relative -top-10">
            <button 
              onClick={() => setActiveTab('camera')}
              className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-all active:scale-90 ${activeTab === 'camera' ? 'bg-primary text-white scale-110 rotate-12 shadow-primary/40' : 'bg-white text-slate-400 border border-slate-100'}`}
            >
              <Camera className="w-8 h-8" />
            </button>
          </div>

          <NavButton 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
            icon={MessageCircle} 
            label="دردشة" 
          />
          <NavButton 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
            icon={User} 
            label="حسابي" 
          />
        </nav>
      )}

      {/* Install Guide Modal */}
      <InstallGuide isOpen={showInstallGuide} onClose={() => setShowInstallGuide(false)} />
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}

function NavButton({ active, onClick, icon: Icon, label }: NavButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${active ? 'text-primary' : 'text-slate-400'}`}
    >
      <Icon className={`w-6 h-6 ${active ? 'fill-primary/10' : ''}`} />
      <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
    </button>
  );
}

