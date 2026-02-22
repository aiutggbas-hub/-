import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Search, Loader2, ChevronLeft, Calendar, Sparkles, X } from 'lucide-react';
import { getMinisterialQuestions, MinisterialQuestion } from '../services/geminiService';
import Markdown from 'react-markdown';

interface ExamsProps {
  grade: string;
}

const SUBJECTS = ["الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "اللغة الإنجليزية", "اللغة العربية", "الاجتماعيات", "الإسلامية"];

export const Exams: React.FC<ExamsProps> = ({ grade }) => {
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<MinisterialQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 96) return prev;
          // Variable increments to simulate real processing
          const randomJitter = Math.floor(Math.random() * 5);
          const baseStep = prev < 40 ? 12 : prev < 75 ? 5 : 1;
          return Math.min(96, prev + baseStep + randomJitter);
        });
      }, 140);
    } else {
      setProgress(100);
      const timeout = setTimeout(() => setProgress(0), 400);
      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const fetchQuestions = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setExpandedIndex(null);
    try {
      const data = await getMinisterialQuestions(selectedSubject, grade, topic);
      setQuestions(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedSubject]);

  return (
    <div className="p-4 space-y-6 pb-32">
      <header className="space-y-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">الأسئلة الوزارية</h1>
        <p className="text-slate-500 font-bold">بنك الأسئلة الشامل لمرحلة {grade}</p>
      </header>

      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {SUBJECTS.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all ${selectedSubject === sub ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-white text-slate-500 border border-slate-200'}`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-slate-900 transition-colors" />
          <input 
            type="text" 
            placeholder="ابحث عن موضوع معين..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchQuestions()}
            className="w-full py-4 pr-12 pl-12 bg-white border border-slate-200 rounded-2xl outline-none focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 transition-all font-bold text-sm"
          />
          {topic && (
            <button 
              onClick={() => { setTopic(''); fetchQuestions(); }}
              className="absolute left-16 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button 
            onClick={fetchQuestions}
            disabled={isLoading}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black active:scale-95 transition-transform disabled:opacity-50"
          >
            بحث
          </button>
        </div>
      </div>

      <div className="space-y-4 grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-6 lg:col-span-2">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                <motion.circle 
                  cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  strokeDasharray="351"
                  animate={{ strokeDashoffset: 351 - (351 * progress) / 100 }}
                  className="text-slate-900" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-900">{progress}%</span>
                <span className="text-[8px] font-black text-slate-400 uppercase">جاري البحث</span>
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-slate-900 font-black text-lg">نبحث لك عن أفضل الأسئلة...</p>
              <p className="text-slate-400 font-bold text-sm">السچاچ كاعد يقلب بالدفاتر الوزارية</p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {questions.length > 0 ? (
              questions.map((q, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bento-card"
                >
                  <div 
                    onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                    className="p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2 bg-iraq-red/10 text-iraq-red px-3 py-1 rounded-full text-[10px] font-black">
                        <Calendar className="w-3 h-3" />
                        وزاري {q.year}
                      </div>
                      <ChevronLeft className={`w-5 h-5 text-slate-300 transition-transform ${expandedIndex === i ? '-rotate-90' : ''}`} />
                    </div>
                    <p className="font-bold text-slate-800 leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  <AnimatePresence>
                    {expandedIndex === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-slate-50 bg-slate-50/30"
                      >
                        <div className="p-6 space-y-4">
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-iraq-green uppercase tracking-widest">الحل النموذجي</p>
                            <div className="text-lg font-black text-slate-900">
                              <Markdown>{q.answer}</Markdown>
                            </div>
                          </div>
                          <div className="p-5 bg-white rounded-3xl border border-slate-100 space-y-2 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-orange-400" />
                              توضيح السچاچ
                            </p>
                            <p className="text-sm text-slate-600 font-medium leading-relaxed">
                              {q.explanation}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-20 space-y-4">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-10 h-10 text-slate-300" />
                </div>
                <p className="text-slate-400 font-bold">لم يتم العثور على أسئلة، جرب البحث عن موضوع آخر.</p>
              </div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

