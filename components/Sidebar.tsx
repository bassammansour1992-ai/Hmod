
import React from 'react';
import { ViewType, Language, SidebarMenuItem } from '../types';

interface SidebarProps {
  currentView: ViewType;
  language: Language;
  setView: (view: ViewType) => void;
  menuItems: SidebarMenuItem[];
  officeName: string;
  officeLogo: string;
  onLock: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, language, setView, menuItems, officeName, officeLogo, onLock }) => {
  const visibleItems = menuItems.filter(item => item.visible);

  return (
    <div className="w-80 bg-legal-navy text-white min-h-screen flex flex-col border-l border-white/5 sticky top-0 h-screen shadow-2xl z-40 transition-all">
      {/* Brand Header */}
      <div className="p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-legal-gold to-amber-700 rounded-3xl flex items-center justify-center text-5xl mb-6 shadow-gold-glow border-2 border-white/10 group overflow-hidden">
          {officeLogo.startsWith('data:image') ? (
            <img src={officeLogo} alt="Logo" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
          ) : (
            <span className="group-hover:rotate-12 transition-transform">{officeLogo}</span>
          )}
        </div>
        <h2 className="text-xl font-black tracking-tight text-white mb-1">{officeName}</h2>
        <p className="text-[9px] text-legal-gold font-black uppercase tracking-[0.4em] opacity-60">Executive System</p>
      </div>
      
      {/* Menu */}
      <nav className="flex-1 px-6 space-y-2 overflow-y-auto no-scrollbar">
        {visibleItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center px-6 py-4 rounded-2xl transition-all duration-300 group ${
              currentView === item.id 
                ? 'nav-item-active' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className={`text-2xl transition-all ${currentView === item.id ? 'scale-110 drop-shadow-lg' : 'group-hover:scale-110'}`}>{item.icon}</span>
            <span className={`font-bold text-sm flex-1 text-right mr-5 ${currentView === item.id ? 'font-black' : ''}`}>{item.label[language]}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-8 border-t border-white/5 bg-black/10">
        <button 
          onClick={onLock}
          className="w-full flex items-center justify-center gap-3 py-4 bg-white/5 hover:bg-rose-900/30 text-rose-400 border border-white/5 rounded-2xl text-[11px] font-black transition-all mb-6 group"
        >
          <span className="group-hover:scale-125 transition-transform">🔒</span> 
          {language === 'ar' ? 'تأمين الخصوصية' : 'Secure Access'}
        </button>
        
        <div className="flex items-center gap-4 text-right">
          <div className="flex-1">
            <p className="font-black text-xs text-white">المسؤول النظامي</p>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Authorized</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xs font-black border border-white/10">AD</div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
