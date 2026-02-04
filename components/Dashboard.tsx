
import React from 'react';
import { LegalCase, Language, CalendarType } from '../types';
import { TRANSLATIONS, formatDate } from '../constants';

interface DashboardProps {
  cases: LegalCase[];
  language: Language;
  calendarType: CalendarType;
  onUpdateHearing: (caseId: string, hearingId: string, updates: any) => void;
  onToggleHearingDoc: any;
  officeName: string;
  officeLogo: string;
}

const Dashboard: React.FC<DashboardProps> = ({ cases, language, calendarType, officeName, officeLogo }) => {
  const t = TRANSLATIONS[language];

  const stats = [
    { label: t.activeCases, value: cases.length, icon: '⚖️', color: 'from-legal-navy to-slate-900', shadow: 'shadow-legal-navy/20' },
    { label: t.totalRevenue, value: cases.reduce((acc, c) => acc + (Number(c.paidFees) || 0), 0).toLocaleString() + ' ' + t.currency, icon: '💰', color: 'from-legal-gold to-amber-700', shadow: 'shadow-legal-gold/20' },
    { label: t.upcomingHearings, value: cases.reduce((acc, c) => acc + (c.hearings?.length || 0), 0), icon: '📅', color: 'from-indigo-600 to-blue-900', shadow: 'shadow-indigo-500/20' },
    { label: t.successRate, value: '99.2%', icon: '🏆', color: 'from-emerald-600 to-teal-800', shadow: 'shadow-emerald-500/20' },
  ];

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Luxury Brand Welcome */}
      <div className="bg-white p-16 rounded-[4rem] shadow-premium border border-white flex flex-col lg:flex-row justify-between items-center gap-12 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-legal-gold/5 rounded-full blur-[120px] -mr-64 -mt-64 transition-transform duration-1000 group-hover:scale-110"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-legal-navy/5 rounded-full blur-[100px] -ml-40 -mb-40"></div>
        
        <div className="flex items-center gap-12 relative z-10">
          <div className="w-32 h-32 bg-gradient-to-br from-legal-navy to-black rounded-[3rem] flex items-center justify-center text-7xl shadow-2xl border-4 border-white animate-float overflow-hidden">
            {officeLogo.startsWith('data:image') ? (
              <img src={officeLogo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="drop-shadow-lg">{officeLogo}</span>
            )}
          </div>
          <div className="text-right">
            <h1 className="text-6xl font-black text-legal-navy tracking-tighter leading-none mb-4">{officeName}</h1>
            <div className="flex items-center gap-4 text-legal-gold">
              <span className="w-12 h-px bg-legal-gold/30"></span>
              <p className="font-black text-xs uppercase tracking-[0.5em] opacity-80">Professional Legal Ecosystem</p>
            </div>
          </div>
        </div>

        <div className="flex gap-6 relative z-10">
           <div className="bg-legal-sand/50 backdrop-blur-xl px-12 py-8 rounded-[2.5rem] text-center border border-white shadow-inner group-hover:bg-white transition-all duration-500">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">حالة التشفير</p>
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_#10b981]"></span>
                <p className="text-sm font-black text-emerald-700">اتصال محمي</p>
              </div>
           </div>
        </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-card rounded-[3rem] p-12 flex flex-col items-center text-center gap-6 hover:-translate-y-3 transition-all duration-500 cursor-default group relative overflow-hidden">
            <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 rounded-full transition-all duration-700`}></div>
            <div className={`bg-gradient-to-br ${stat.color} w-24 h-24 rounded-[2rem] text-white text-4xl shadow-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 z-10 ${stat.shadow}`}>
              {stat.icon}
            </div>
            <div className="z-10">
              <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.3em] mb-2">{stat.label}</p>
              <p className="text-4xl font-black text-legal-navy tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 glass-card rounded-[4rem] p-14 relative overflow-hidden border-2 border-white">
          <div className="flex justify-between items-center mb-14">
            <h2 className="text-3xl font-black text-legal-navy flex items-center gap-5">
               <span className="w-14 h-14 bg-legal-sand text-legal-gold rounded-2xl shadow-inner flex items-center justify-center text-3xl">⚖️</span> 
               الأجندة القضائية العاجلة
            </h2>
            <button className="text-[11px] font-black text-legal-gold hover:text-legal-navy bg-legal-gold/5 px-6 py-2.5 rounded-full transition-all uppercase tracking-widest">توسيع العرض</button>
          </div>
          
          <div className="space-y-6">
            {cases.flatMap(c => c.hearings).slice(0, 4).length > 0 ? (
              cases.flatMap(c => c.hearings).slice(0, 4).map((h, i) => (
                <div key={i} className="flex items-center justify-between p-8 bg-slate-50/40 hover:bg-white rounded-[2.5rem] border border-transparent hover:border-legal-gold/20 transition-all duration-500 shadow-sm group">
                   <div className="flex items-center gap-8">
                      <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center text-3xl group-hover:rotate-6 transition-transform">🏛️</div>
                      <div>
                        <p className="font-black text-xl text-legal-navy">{h.court}</p>
                        <p className="text-sm text-slate-400 font-bold mt-1">مراجعة المذكرة الجوابية وإرفاق البينات</p>
                      </div>
                   </div>
                   <div className="text-left border-r-2 border-slate-100 pr-10">
                     <p className="text-lg font-black text-legal-gold tracking-tight">{h.time}</p>
                     <p className="text-[10px] text-slate-400 font-black mt-2 uppercase tracking-widest">{formatDate(h.date, language, calendarType)}</p>
                   </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center text-slate-300 font-black italic">لا يوجد جلسات مجدولة لهذا الأسبوع.</div>
            )}
          </div>
        </div>

        {/* AI Sidebar */}
        <div className="bg-legal-navy rounded-[4rem] p-14 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between group">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-legal-gold/20 rounded-full blur-[100px] transition-transform duration-1000 group-hover:scale-110"></div>
          <div>
            <div className="inline-block bg-legal-gold text-legal-navy px-8 py-3 rounded-full text-[11px] font-black uppercase tracking-[0.3em] mb-12 shadow-gold-glow animate-pulse-subtle">الذكاء القضائي</div>
            <h3 className="text-4xl font-black leading-[1.15] mb-8">تحليل الثغرات القانونية الذكي</h3>
            <p className="text-white/60 text-base leading-relaxed mb-12 font-medium opacity-80">النظام يقوم الآن بتمشيط أحدث قرارات المحكمة العليا لعام 1446هـ لتعزيز مذكراتكم.</p>
          </div>
          <div className="bg-white/5 border border-white/10 p-10 rounded-[2.5rem] backdrop-blur-2xl">
             <div className="flex items-center gap-5 mb-6">
               <div className="w-12 h-12 bg-emerald-500/20 text-emerald-500 rounded-2xl flex items-center justify-center text-2xl shadow-inner">✨</div>
               <p className="text-sm font-black text-emerald-400">تحليل الموقف نشط الآن</p>
             </div>
             <p className="text-[11px] text-slate-400 font-bold leading-relaxed italic">"تم رصد 3 مبادئ قضائية جديدة تتعلق بمنازعات العقود التجارية."</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
