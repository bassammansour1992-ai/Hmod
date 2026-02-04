
import React, { useMemo } from 'react';
import { LegalCase, Language, CalendarType } from '../types';
import { formatDate } from '../constants';

interface HearingCalendarProps {
  cases: LegalCase[];
  language: Language;
  calendarType: CalendarType;
}

const HearingCalendar: React.FC<HearingCalendarProps> = ({ cases, language, calendarType }) => {
  const allHearings = useMemo(() => {
    return cases.flatMap(c => 
      c.hearings.map(h => ({ ...h, caseTitle: c.title, caseNumber: c.caseNumber }))
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [cases]);

  const upcomingHearings = allHearings.filter(h => new Date(h.date) >= new Date());

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-legal-navy p-12 rounded-[3.5rem] text-white shadow-premium relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-legal-gold/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h1 className="text-4xl font-black mb-4 flex items-center gap-4">
              <span>🏛️</span> أجندة الجلسات القضائية
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
              تتبع جميع مواعيد جلسات المحاكم القادمة بكافة الدوائر. كن دائماً مستعداً للمرافعة.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-sm text-center min-w-[200px]">
             <p className="text-legal-gold text-3xl font-black mb-1">{upcomingHearings.length}</p>
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">جلسات قادمة</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {upcomingHearings.length > 0 ? upcomingHearings.map((h, idx) => (
          <div key={idx} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-premium flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-2xl transition-all">
            <div className="flex items-center gap-6 flex-1">
              <div className="w-20 h-20 bg-legal-sand text-legal-gold rounded-[1.5rem] flex flex-col items-center justify-center shadow-inner">
                <span className="text-2xl font-black">{new Date(h.date).getDate()}</span>
                <span className="text-[10px] font-black uppercase tracking-widest">{new Date(h.date).toLocaleString('ar-SA', { month: 'short' })}</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-legal-navy">{h.court}</h3>
                <p className="text-xs text-slate-500 font-bold mt-1">القضية: {h.caseTitle} ({h.caseNumber})</p>
                {h.circuit && <p className="text-[10px] text-legal-gold font-black mt-1 uppercase">الدائرة: {h.circuit}</p>}
              </div>
            </div>
            
            <div className="flex items-center gap-8 text-left border-r border-slate-100 pr-8">
              <div className="text-left">
                <p className="text-sm font-black text-indigo-600 tracking-wider uppercase">{h.time}</p>
                <p className="text-[10px] text-slate-400 font-bold mt-1">{formatDate(h.date, language, calendarType)}</p>
              </div>
              <div className="flex gap-2">
                <button className="p-3 bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-xl transition shadow-sm border border-slate-100">📅</button>
                <button className="p-3 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-xl transition shadow-sm border border-slate-100">⚖️</button>
              </div>
            </div>
          </div>
        )) : (
          <div className="py-24 text-center glass-card rounded-[3rem]">
            <span className="text-6xl mb-6 block opacity-20">🕊️</span>
            <p className="text-slate-400 font-black text-xl italic">لا توجد جلسات مجدولة في المستقبل القريب.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HearingCalendar;
