import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, BookOpen, Lightbulb, Play, RotateCcw, Sparkles, FileText, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { ProblemAnalysis, generateSpeech, generatePracticeQuestions } from '../services/geminiService';
import Markdown from 'react-markdown';

interface SolutionDisplayProps {
  analysis: ProblemAnalysis;
  onReset: () => void;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export const SolutionDisplay: React.FC<SolutionDisplayProps> = ({ analysis, onReset }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'solution' | 'summary'>('solution');
  
  const [isGeneratingExtra, setIsGeneratingExtra] = useState(false);
  const [extraQuestions, setExtraQuestions] = useState<string[] | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);

  const playAudio = async (base64: string) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Resume context if suspended (browser autoplay policy)
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Ensure the buffer length is even for Int16Array
      let buffer = bytes.buffer;
      if (buffer.byteLength % 2 !== 0) {
        const newBytes = new Uint8Array(buffer.byteLength + 1);
        newBytes.set(bytes);
        buffer = newBytes.buffer;
      }
      
      const int16Buffer = new Int16Array(buffer);
      const float32Buffer = new Float32Array(int16Buffer.length);
      
      for (let i = 0; i < int16Buffer.length; i++) {
        float32Buffer[i] = int16Buffer[i] / 32768.0;
      }

      const audioBuffer = audioContext.createBuffer(1, float32Buffer.length, 24000);
      audioBuffer.getChannelData(0).set(float32Buffer);

      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      
      source.onended = () => {
        setIsSpeaking(false);
        audioContext.close();
      };

      source.start();
      setIsSpeaking(true);
    } catch (error) {
      console.error("Playback error:", error);
      setIsSpeaking(false);
    }
  };

  const handleSpeak = async () => {
    if (isSpeaking) return;

    if (audioBase64) {
      playAudio(audioBase64);
      return;
    }

    setIsSpeaking(true);
    try {
      const fullText = `المادة: ${analysis.subject}. الموضوع: ${analysis.topic}. الحل هو كالتالي: ` + 
        analysis.solution.map(s => `${s.step}: ${s.explanation}`).join('. ') + 
        `. النتيجة النهائية هي: ${analysis.finalAnswer}`;
      
      const base64 = await generateSpeech(fullText);
      setAudioBase64(base64);
      await playAudio(base64);
    } catch (error) {
      console.error("Speech error:", error);
      alert("عذراً، لم نتمكن من تشغيل الصوت حالياً. تأكد من اتصالك بالإنترنت.");
      setIsSpeaking(false);
    }
  };

  const handleGenerateSimilar = async () => {
    setIsGeneratingExtra(true);
    setQuiz(null);
    try {
      const questions = await generatePracticeQuestions(analysis.topic, analysis.difficulty);
      setExtraQuestions(questions);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingExtra(false);
    }
  };

  const handleStartQuiz = async () => {
    setIsGeneratingExtra(true);
    setExtraQuestions(null);
    try {
      const response = await fetchQuiz(analysis.topic, analysis.difficulty);
      setQuiz(response);
      setSelectedOption(null);
      setShowQuizResult(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingExtra(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 space-y-6 pb-32">
      <div className="flex items-center justify-between sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md py-4 z-20">
        <button 
          onClick={onReset}
          className="w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-sm border border-slate-100 transition-transform active:scale-90"
        >
          <RotateCcw className="w-5 h-5 text-slate-500" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-black text-slate-900">{analysis.subject}</h2>
          <p className="text-xs text-slate-400 font-bold">{analysis.topic}</p>
        </div>
        <button 
          onClick={handleSpeak}
          disabled={isSpeaking}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isSpeaking ? 'bg-slate-900/10 text-slate-900' : 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'}`}
        >
          {isSpeaking ? <Loader2 className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <div className="flex p-1 bg-slate-200/50 rounded-2xl">
            <button 
              onClick={() => setActiveTab('solution')}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'solution' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
            >
              الحل المفصل
            </button>
            <button 
              onClick={() => setActiveTab('summary')}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'summary' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
            >
              ملخص المادة
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'solution' ? (
              <motion.div 
                key="solution"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white p-4 rounded-3xl border border-slate-100 text-center shadow-sm">
                    <p className="text-[10px] text-slate-400 mb-1 font-bold">المستوى</p>
                    <p className={`font-black text-sm ${analysis.difficulty === 'صعب' ? 'text-iraq-red' : analysis.difficulty === 'متوسط' ? 'text-orange-500' : 'text-iraq-green'}`}>
                      {analysis.difficulty}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-3xl border border-slate-100 text-center shadow-sm col-span-2">
                    <p className="text-[10px] text-slate-400 mb-1 font-bold">المفاهيم الأساسية</p>
                    <div className="flex flex-wrap justify-center gap-1">
                      {analysis.keyConcepts.map((c, i) => (
                        <span key={i} className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-lg text-slate-600 font-bold">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {analysis.solution.map((step, index) => (
                    <motion.div 
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black text-xs shrink-0">
                          {index + 1}
                        </div>
                        <div className="space-y-2 flex-1">
                          <h3 className="font-black text-lg text-slate-800">{step.step}</h3>
                          <p className="text-slate-600 leading-relaxed text-sm font-medium">{step.explanation}</p>
                          {step.formula && (
                            <div className="bg-slate-50 p-4 rounded-2xl font-mono text-slate-900 text-sm border border-slate-100 overflow-x-auto">
                              {step.formula}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 p-8 rounded-[2.5rem] text-white text-center shadow-2xl shadow-slate-900/30 relative overflow-hidden"
                >
                  <Sparkles className="absolute top-4 right-4 w-6 h-6 opacity-20" />
                  <p className="text-white/60 font-bold text-xs mb-2 uppercase tracking-widest">النتيجة النهائية</p>
                  <div className="text-4xl font-black">
                    <Markdown>{analysis.finalAnswer}</Markdown>
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div 
                key="summary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6"
              >
                <div className="flex items-center gap-3 text-slate-900">
                  <FileText className="w-6 h-6" />
                  <h3 className="text-xl font-black">ملخص شامل للمادة</h3>
                </div>
                <div className="prose prose-slate max-w-none text-slate-600 leading-loose font-medium">
                  <Markdown>{analysis.summary || "جاري توليد الملخص..."}</Markdown>
                </div>
                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 space-y-3">
                  <h4 className="font-black text-blue-700 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    نصيحة السچاچ
                  </h4>
                  <p className="text-sm text-blue-600 font-bold">
                    هذا الموضوع يتكرر كثيراً في الامتحانات الوزارية، ركز على القوانين الأساسية وحاول حل 3 أسئلة مشابهة لتثبيت المعلومة.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <h4 className="font-black text-lg flex items-center gap-2 mr-2">
            <Lightbulb className="w-6 h-6 text-orange-500" />
            شنو تريد تسوي هسه؟
          </h4>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleGenerateSimilar}
              disabled={isGeneratingExtra}
              className="p-6 bg-white rounded-[2rem] border border-slate-100 text-center hover:border-slate-900 transition-all shadow-sm group space-y-2 disabled:opacity-50"
            >
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                {isGeneratingExtra && !quiz ? <Loader2 className="w-6 h-6 text-slate-900 animate-spin" /> : <Play className="w-6 h-6 text-slate-900" />}
              </div>
              <p className="font-black text-xs">أسئلة مشابهة</p>
            </button>
            
            <button 
              onClick={handleStartQuiz}
              disabled={isGeneratingExtra}
              className="p-6 bg-white rounded-[2rem] border border-slate-100 text-center hover:border-slate-900 transition-all shadow-sm group space-y-2 disabled:opacity-50"
            >
              <div className="w-12 h-12 bg-iraq-red/10 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                {isGeneratingExtra && quiz ? <Loader2 className="w-6 h-6 text-iraq-red animate-spin" /> : <BookOpen className="w-6 h-6 text-iraq-red" />}
              </div>
              <p className="font-black text-xs">اختبار سريع</p>
            </button>
          </div>

          <AnimatePresence>
            {extraQuestions && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-4"
              >
                <h5 className="font-black text-slate-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  أسئلة تدريبية مشابهة
                </h5>
                <div className="space-y-3">
                  {extraQuestions.map((q, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 border border-slate-100">
                      {q}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {quiz && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6"
              >
                <div className="space-y-2">
                  <p className="text-xs font-black text-iraq-red uppercase tracking-widest">اختبار سريع</p>
                  <h5 className="font-black text-lg text-slate-800 leading-relaxed">{quiz.question}</h5>
                </div>
                
                <div className="grid gap-2">
                  {quiz.options.map((opt, i) => (
                    <button
                      key={i}
                      disabled={showQuizResult}
                      onClick={() => setSelectedOption(i)}
                      className={`w-full p-4 rounded-2xl text-right font-bold transition-all border-2 ${
                        selectedOption === i 
                          ? (showQuizResult 
                              ? (i === quiz.correctAnswer ? 'bg-iraq-green border-iraq-green text-white' : 'bg-iraq-red border-iraq-red text-white')
                              : 'bg-slate-900 border-slate-900 text-white')
                          : (showQuizResult && i === quiz.correctAnswer ? 'bg-iraq-green/10 border-iraq-green text-iraq-green' : 'bg-slate-50 border-transparent hover:border-slate-200')
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {!showQuizResult ? (
                  <button
                    disabled={selectedOption === null}
                    onClick={() => setShowQuizResult(true)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black disabled:opacity-50"
                  >
                    تأكيد الإجابة
                  </button>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 text-center ${selectedOption === quiz.correctAnswer ? 'bg-iraq-green/5 border-iraq-green/20' : 'bg-iraq-red/5 border-iraq-red/20'}`}
                  >
                    {selectedOption === quiz.correctAnswer ? (
                      <>
                        <CheckCircle2 className="w-10 h-10 text-iraq-green" />
                        <p className="font-black text-iraq-green text-lg">إجابة صحيحة يا بطل!</p>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-10 h-10 text-iraq-red" />
                        <p className="font-black text-iraq-red text-lg">للأسف، الإجابة خطأ</p>
                      </>
                    )}
                    <p className="text-sm text-slate-600 font-bold leading-relaxed">{quiz.explanation}</p>
                    <button 
                      onClick={handleStartQuiz}
                      className="mt-2 text-primary font-black text-sm underline underline-offset-4"
                    >
                      جرب سؤال ثاني
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const fetchQuiz = async (topic: string, difficulty: string): Promise<QuizQuestion> => {
  const { GoogleGenAI, Type } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `ولد سؤال واحد اختيار من متعدد لموضوع "${topic}" بمستوى "${difficulty}" وفق المنهج العراقي.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.INTEGER, description: "Index of correct option (0-3)" },
          explanation: { type: Type.STRING }
        },
        required: ["question", "options", "correctAnswer", "explanation"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};
