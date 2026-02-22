import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, User, ArrowRight, Camera, Image as ImageIcon, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: { name: string; grade: string; avatar?: string }) => void;
}

const GRADES = [
  "الثالث متوسط",
  "السادس الإعدادي - علمي",
  "السادس الإعدادي - أدبي",
  "الرابع الإعدادي",
  "الخامس الإعدادي",
  "الأول متوسط",
  "الثاني متوسط"
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNext = () => {
    if (step === 1 && name) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3 && grade) onComplete({ name, grade, avatar });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col p-8 overflow-y-auto">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full space-y-12 py-12">
        <header className="text-center space-y-4">
          <div className="w-24 h-24 bg-primary rounded-[2.5rem] flex items-center justify-center text-white font-black text-4xl mx-auto shadow-2xl shadow-primary/30 rotate-3">
            س
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tighter">السچاچ AI</h1>
          <p className="text-slate-500">النسخة النهائية - مساعدك الذكي للتفوق</p>
        </header>

        <div className="space-y-8 min-h-[300px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2 text-center">
                  <h2 className="text-2xl font-black text-slate-800">أهلاً بيك يا بطل!</h2>
                  <p className="text-slate-400 font-bold">شنو اسمك الكامل؟</p>
                </div>
                <div className="relative">
                  <User className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتب اسمك هنا..."
                    autoFocus
                    className="w-full py-5 pr-12 pl-4 bg-slate-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-2xl outline-none transition-all font-bold text-lg text-right"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex flex-col items-center"
              >
                <div className="space-y-2 text-center">
                  <h2 className="text-2xl font-black text-slate-800">صورتك الشخصية</h2>
                  <p className="text-slate-400 font-bold">خلّي زملائك يعرفوك في الدردشة</p>
                </div>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative group cursor-pointer"
                >
                  <div className="w-32 h-32 bg-slate-100 rounded-[2.5rem] flex items-center justify-center overflow-hidden border-4 border-white shadow-xl group-hover:bg-slate-200 transition-all">
                    {avatar ? (
                      <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-10 h-10 text-slate-300" />
                    )}
                  </div>
                  <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                
                <p className="text-[10px] font-bold text-slate-400">يمكنك تخطي هذه الخطوة إذا أردت</p>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2 text-center">
                  <h2 className="text-2xl font-black text-slate-800">آخر خطوة!</h2>
                  <p className="text-slate-400 font-bold">بأي مرحلة تدرس حالياً؟</p>
                </div>
                <div className="grid gap-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`w-full p-4 rounded-2xl text-right font-bold transition-all border-2 flex items-center justify-between ${grade === g ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'}`}
                    >
                      <span>{g}</span>
                      {grade === g && <Check className="w-5 h-5" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={handleNext}
          disabled={(step === 1 && !name) || (step === 3 && !grade)}
          className="w-full py-5 bg-primary text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 shadow-2xl shadow-primary/40 disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
        >
          {step === 3 ? 'ابدأ رحلة النجاح' : 'استمرار'}
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
