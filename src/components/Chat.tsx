import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Users, MessageSquare, Sparkles, Hash, ChevronRight, Search } from 'lucide-react';

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: number;
  grade: string;
  avatar?: string;
}

interface ChatProps {
  user: { name: string; grade: string; avatar?: string };
}

const ROOMS = [
  { id: 'general', name: 'المجلس العام', icon: '🌍', description: 'للسوالف العامة والتشجيع' },
  { id: 'math', name: 'غرفة الرياضيات', icon: '📐', description: 'تكامل، تفاضل، وكل شي أرقام' },
  { id: 'physics', name: 'غرفة الفيزياء', icon: '⚡', description: 'نيوتن وأينشتاين بانتظارك' },
  { id: 'chemistry', name: 'غرفة الكيمياء', icon: '🧪', description: 'تفاعلات ومعادلات كيميائية' },
  { id: 'english', name: 'غرفة الإنجليزي', icon: '📚', description: 'Grammar and Vocabulary' },
];

export const Chat: React.FC<ChatProps> = ({ user }) => {
  const [activeRoom, setActiveRoom] = useState(ROOMS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [showRooms, setShowRooms] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      // Join initial room
      ws.send(JSON.stringify({ type: 'join', roomId: activeRoom.id }));
    };
    
    ws.onclose = () => setIsConnected(false);
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      setMessages((prev) => [...prev, msg].slice(-50));
    };

    return () => ws.close();
  }, []);

  // Handle room change
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setMessages([]); // Clear messages when switching rooms
      wsRef.current.send(JSON.stringify({ type: 'join', roomId: activeRoom.id }));
    }
  }, [activeRoom]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = () => {
    if (!inputText.trim() || !wsRef.current) return;

    const msg: Message = {
      id: Date.now().toString(),
      user: user.name,
      text: inputText,
      timestamp: Date.now(),
      grade: user.grade,
      avatar: user.avatar
    };

    wsRef.current.send(JSON.stringify({ type: 'chat', roomId: activeRoom.id, message: msg }));
    setInputText('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] lg:h-[calc(100vh-220px)] overflow-hidden">
      <AnimatePresence mode="wait">
        {showRooms ? (
          <motion.div 
            key="rooms"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 p-4 space-y-6 overflow-y-auto custom-scrollbar"
          >
            <header className="space-y-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tighter">غرف السچاچية</h1>
              <p className="text-slate-500 font-bold">اختر الغرفة المناسبة لموضوع دراستك</p>
            </header>

            <div className="grid gap-3">
              {ROOMS.map((room) => (
                <button
                  key={room.id}
                  onClick={() => {
                    setActiveRoom(room);
                    setShowRooms(false);
                  }}
                  className="w-full bento-card p-5 flex items-center gap-4 hover:scale-[1.02] active:scale-95 transition-all text-right group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl group-hover:bg-primary/10 transition-colors">
                    {room.icon}
                  </div>
                  <div className="flex-1 space-y-1">
                    <h3 className="font-black text-slate-900">{room.name}</h3>
                    <p className="text-xs text-slate-400 font-bold">{room.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="chat"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <header className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowRooms(true)}
                  className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl">
                  {activeRoom.icon}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 leading-tight">{activeRoom.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-iraq-green animate-pulse' : 'bg-iraq-red'}`} />
                    <span className="text-[10px] font-bold text-slate-400">
                      {isConnected ? 'متصل الآن' : 'جاري الاتصال...'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-slate-400" />
              </div>
            </header>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                  <div className="w-16 h-16 rounded-3xl bg-slate-200 flex items-center justify-center">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-sm">لا توجد رسائل بعد في هذه الغرفة.<br/>كن أول من يبدأ النقاش!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={msg.id}
                    className={`flex gap-3 ${msg.user === user.name ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-200 flex-shrink-0 overflow-hidden border border-white shadow-sm">
                      {msg.avatar ? (
                        <img src={msg.avatar} alt={msg.user} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-black text-slate-400">
                          {msg.user[0]}
                        </div>
                      )}
                    </div>
                    <div className={`flex flex-col ${msg.user === user.name ? 'items-end' : 'items-start'} flex-1`}>
                      <div className={`max-w-[90%] p-3.5 rounded-2xl shadow-sm ${
                        msg.user === user.name 
                          ? 'bg-slate-900 text-white rounded-tr-none' 
                          : 'bg-white border border-slate-100 text-slate-900 rounded-tl-none'
                      }`}>
                        {msg.user !== user.name && (
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black text-primary">{msg.user}</span>
                            <span className="text-[8px] font-black bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded-full">{msg.grade}</span>
                          </div>
                        )}
                        <p className="text-sm font-bold leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="text-[8px] text-slate-400 font-bold mt-1 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
              <div className="relative flex items-center gap-2">
                <input 
                  type="text" 
                  placeholder="اكتب رسالتك هنا..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1 py-4 pr-6 pl-14 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-slate-900 transition-all font-bold text-sm"
                />
                <button 
                  onClick={sendMessage}
                  disabled={!inputText.trim() || !isConnected}
                  className="absolute left-2 w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
