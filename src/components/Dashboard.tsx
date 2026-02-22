import React, { useState, useEffect } from 'react';
import { TrendingUp, Clock, BookCheck, Target, Calendar, ChevronLeft, Sparkles, Award, Loader2, Plus, Trash2, X, Flame, Zap, Users, Lightbulb, Camera, BookOpen, Download, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateSmartSchedule, StudyTask } from '../services/geminiService';

interface DashboardProps {
  user: { name: string; grade: string; avatar?: string };
  onNavigate: (tab: 'dashboard' | 'camera' | 'exams' | 'chat' | 'profile') => void;
  onShowInstallGuide: () => void;
}

const MOTIVATIONS = [
  "النجاح مو صدفة، النجاح هو نتيجة تعبك اليوم.",
  "السچاچ الحقيقي هو اللي ما يستسلم للصعب.",
  "كل مسألة تحلها اليوم، تقربك خطوة لحلمك.",
  "العراق ينتظر ابداعاتكم، شدوا الحيل!",
  "تذكر ليش بدأت، وخلي هدفك كدام عينك."
];

export const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onShowInstallGuide }) => {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ text: '', subject: 'عام' });
  const [motivation, setMotivation] = useState("");
  const [stats, setStats] = useState({
    solvedCount: 0,
    studyHours: 0,
    mastery: 0,
    streak: 5
  });

  useEffect(() => {
    const savedTasks = localStorage.getItem('sajjaj_tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      handleGenerateSchedule();
    }

    const solved = parseInt(localStorage.getItem('sajjaj_solved_count') || '0');
    const hours = parseFloat(localStorage.getItem('sajjaj_study_hours') || '14.6');
    setStats({
      solvedCount: solved,
      studyHours: hours,
      mastery: Math.min(Math.floor((solved / 50) * 100), 100) || 82,
      streak: 5
    });

    setMotivation(MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)]);
  }, []);

  const handleGenerateSchedule = async () => {
    setIsGenerating(true);
    try {
      const newTasks = await generateSmartSchedule(user.grade);
      setTasks(newTasks);
      localStorage.setItem('sajjaj_tasks', JSON.stringify(newTasks));
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTask = (id: number) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    localStorage.setItem('sajjaj_tasks', JSON.stringify(updated));
  };

  const deleteTask = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    localStorage.setItem('sajjaj_tasks', JSON.stringify(updated));
  };

  const addTask = () => {
    if (!newTask.text) return;
    const task: StudyTask = {
      id: Date.now(),
      text: newTask.text,
      subject: newTask.subject,
      completed: false
    };
    const updated = [...tasks, task];
    setTasks(updated);
    localStorage.setItem('sajjaj_tasks', JSON.stringify(updated));
    setNewTask({ text: '', subject: 'عام' });
    setShowAddTask(false);
  };

  const displayStats = [
    { label: 'ساعات الدراسة', value: stats.studyHours.toString(), icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'أسئلة محلولة', value: stats.solvedCount.toString(), icon: BookCheck, color: 'text-iraq-green', bg: 'bg-iraq-green/10' },
    { label: 'مستوى الإتقان', value: `${stats.mastery}%`, icon: Target, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  const subjects = [
    { name: 'الرياضيات', progress: Math.min(stats.mastery + 5, 100), color: 'bg-blue-500' },
    { name: 'الفيزياء', progress: Math.min(stats.mastery - 10, 100), color: 'bg-iraq-red' },
    { name: 'الكيمياء', progress: Math.min(stats.mastery + 15, 100), color: 'bg-iraq-green' },
  ];

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    });

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstallBanner(false);
    }
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      onShowInstallGuide();
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      <AnimatePresence>
        {showInstallBanner && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-slate-900 text-white p-4 rounded-3xl flex items-center justify-between shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Download className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-black">حمل تطبيق السچاچ</p>
                <p className="text-[10px] text-white/50 font-bold">للوصول السريع وبدون متصفح</p>
              </div>
            </div>
            <button 
              onClick={handleInstall}
              className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-primary/20"
            >
              تحميل الآن
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter">هلا بـ {user.name}!</h1>
            <Sparkles className="w-6 h-6 text-orange-400 animate-float" />
          </div>
          <p className="text-slate-400 font-bold text-sm">طالب {user.grade} - السچاچ وياك</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-black border border-orange-200">
              <Flame className="w-3 h-3 fill-current" />
              {stats.streak} أيام
            </div>
          </div>
          <div 
            onClick={() => onNavigate('profile')}
            className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden cursor-pointer hover:scale-105 transition-transform"
          >
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <Award className="w-7 h-7 text-slate-900" />
            )}
          </div>
        </div>
      </header>

      {/* Daily Motivation */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary to-slate-800 p-6 rounded-[2.5rem] text-white relative overflow-hidden shadow-xl shadow-slate-900/20"
      >
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md flex-shrink-0">
            <Lightbulb className="w-6 h-6 text-yellow-300" />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">إلهام اليوم</p>
            <p className="text-lg font-bold leading-tight italic">"{motivation}"</p>
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {displayStats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`${stat.bg} p-5 rounded-[2rem] text-center space-y-2 shadow-sm border border-white/50`}
          >
            <div className={`w-10 h-10 mx-auto rounded-xl bg-white flex items-center justify-center shadow-sm`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xl font-black text-slate-900">{stat.value}</p>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-tighter">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button 
          onClick={() => onNavigate('camera')}
          className="bento-card p-6 flex flex-col items-center gap-3 text-center group"
        >
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Camera className="w-6 h-6 text-blue-500" />
          </div>
          <span className="font-black text-sm text-slate-700">حل سريع</span>
        </button>
        <button 
          onClick={() => onNavigate('exams')}
          className="bento-card p-6 flex flex-col items-center gap-3 text-center group"
        >
          <div className="w-12 h-12 bg-iraq-green/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6 text-iraq-green" />
          </div>
          <span className="font-black text-sm text-slate-700">مراجعة وزاريات</span>
        </button>
        <button 
          onClick={() => onNavigate('chat')}
          className="bento-card p-6 flex flex-col items-center gap-3 text-center group hidden lg:flex"
        >
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6 text-purple-500" />
          </div>
          <span className="font-black text-sm text-slate-700">غرف الدردشة</span>
        </button>
        <button 
          onClick={() => onNavigate('profile')}
          className="bento-card p-6 flex flex-col items-center gap-3 text-center group hidden lg:flex"
        >
          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <User className="w-6 h-6 text-slate-500" />
          </div>
          <span className="font-black text-sm text-slate-700">الملف الشخصي</span>
        </button>
      </div>

      {/* Progress Section */}
      <section className="bento-card p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500 fill-current" />
            <h2 className="font-black text-xl text-slate-900">تقدمك الدراسي</h2>
          </div>
          <button className="text-slate-900 text-xs font-black flex items-center gap-1">
            كل المواد <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
        <div className="grid gap-5">
          {subjects.map((sub, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <span className="font-black text-slate-700">{sub.name}</span>
                <span className="text-xs font-black text-slate-400">{sub.progress}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${sub.progress}%` }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                  className={`h-full ${sub.color} rounded-full shadow-lg shadow-current/20`} 
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Community / Live Stats */}
      <div className="bento-card p-6 bg-slate-50/50 border-dashed">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" />
            <span className="text-sm font-bold text-slate-500">طلاب السچاچ المتواجدين الآن</span>
          </div>
          <div className="flex -space-x-2 rtl:space-x-reverse">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                <img src={`https://picsum.photos/seed/${i+10}/32/32`} alt="user" referrerPolicy="no-referrer" />
              </div>
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-primary flex items-center justify-center text-[10px] text-white font-black">
              +1.2k
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Section */}
      <section className="bg-slate-900 p-8 rounded-[3rem] text-white relative overflow-hidden shadow-2xl shadow-slate-900/20">
        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-black text-xl">جدول السچاچ اليوم</h3>
            </div>
            <button 
              onClick={() => setShowAddTask(true)}
              className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <AnimatePresence>
            {showAddTask && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white/10 p-4 rounded-2xl border border-white/10 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black">إضافة مهمة جديدة</span>
                  <button onClick={() => setShowAddTask(false)}><X className="w-4 h-4" /></button>
                </div>
                <input 
                  type="text" 
                  placeholder="شنو تريد تدرس؟"
                  value={newTask.text}
                  onChange={(e) => setNewTask({...newTask, text: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-white/30"
                />
                <div className="flex gap-2">
                  <button onClick={addTask} className="flex-1 bg-white text-slate-900 py-2 rounded-xl font-black text-xs">إضافة</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-3">
            {isGenerating ? (
              <div className="flex flex-col items-center py-10 gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-white/50" />
                <p className="text-xs font-bold text-white/50">جاري توليد جدول ذكي...</p>
              </div>
            ) : (
              tasks.map((task) => (
                <motion.div 
                  layout
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className={`flex items-center justify-between p-4 rounded-2xl backdrop-blur-md border transition-all cursor-pointer ${task.completed ? 'bg-white/5 border-white/5 opacity-50' : 'bg-white/10 border-white/10'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-iraq-green border-iraq-green' : 'border-white/30'}`}>
                      {task.completed && <BookCheck className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${task.completed ? 'line-through' : ''}`}>{task.text}</p>
                      <p className="text-[10px] text-white/50 font-bold">{task.subject}</p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => deleteTask(task.id, e)}
                    className="p-2 text-white/20 hover:text-iraq-red transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))
            )}
          </div>
          <button 
            onClick={handleGenerateSchedule}
            disabled={isGenerating}
            className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-lg shadow-xl shadow-black/10 active:scale-95 transition-transform disabled:opacity-50"
          >
            توليد جدول ذكي جديد
          </button>
        </div>
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl" />
      </section>
    </div>
  );
};

