import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Smartphone, Monitor, Share, PlusSquare } from 'lucide-react';

interface InstallGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallGuide: React.FC<InstallGuideProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="w-full max-w-lg bg-white rounded-[2.5rem] overflow-hidden shadow-2xl"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                  <Download className="w-5 h-5" />
                </div>
                <h3 className="font-black text-slate-900">تثبيت تطبيق السچاچ</h3>
              </div>
              <button onClick={onClose} className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
              {/* iOS Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <Smartphone className="w-5 h-5" />
                  <h4 className="font-black">على أجهزة iPhone و iPad</h4>
                </div>
                <div className="space-y-4 mr-2 border-r-2 border-slate-100 pr-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">1</div>
                    <p className="text-sm font-bold text-slate-600">اضغط على زر المشاركة <Share className="inline w-4 h-4 mx-1 text-blue-500" /> في متصفح Safari.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">2</div>
                    <p className="text-sm font-bold text-slate-600">انزل للأسفل واختر "إضافة إلى الشاشة الرئيسية" <PlusSquare className="inline w-4 h-4 mx-1 text-slate-700" />.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">3</div>
                    <p className="text-sm font-bold text-slate-600">اضغط على "إضافة" في الزاوية العلوية.</p>
                  </div>
                </div>
              </section>

              {/* Android Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-iraq-green">
                  <Smartphone className="w-5 h-5" />
                  <h4 className="font-black">على أجهزة Android (Chrome)</h4>
                </div>
                <div className="space-y-4 mr-2 border-r-2 border-slate-100 pr-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">1</div>
                    <p className="text-sm font-bold text-slate-600">اضغط على النقاط الثلاث <span className="font-black">⋮</span> في زاوية المتصفح.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">2</div>
                    <p className="text-sm font-bold text-slate-600">اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".</p>
                  </div>
                </div>
              </section>

              {/* Desktop Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-blue-500">
                  <Monitor className="w-5 h-5" />
                  <h4 className="font-black">على الحاسوب</h4>
                </div>
                <div className="space-y-4 mr-2 border-r-2 border-slate-100 pr-4">
                  <p className="text-sm font-bold text-slate-600">اضغط على أيقونة التثبيت <Download className="inline w-4 h-4 mx-1" /> في شريط العنوان (URL bar) للمتصفح.</p>
                </div>
              </section>
            </div>

            <div className="p-6 bg-slate-50">
              <button 
                onClick={onClose}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-lg shadow-slate-900/20 active:scale-95 transition-transform"
              >
                فهمت، شكراً!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
