
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { Language } from '../types';

interface SmartAssistantProps {
  language: Language;
}

type AIEngine = 'gemini' | 'precedent-analyzer' | 'x-radar' | 'deepseek';

const SmartAssistant: React.FC<SmartAssistantProps> = ({ language }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedEngine, setSelectedEngine] = useState<AIEngine>('precedent-analyzer');

  const engines = [
    { id: 'precedent-analyzer', name: 'محلل التسبيبات القضائية', icon: '👨‍⚖️', color: 'bg-indigo-900', textColor: 'text-indigo-900', glow: 'shadow-indigo-500/20' },
    { id: 'x-radar', name: 'رادار X (تويتر الحكومي)', icon: '🐦', color: 'bg-black', textColor: 'text-black', glow: 'shadow-black/20' },
    { id: 'gemini', name: 'خبير الأنظمة والتشريع', icon: '⚖️', color: 'bg-slate-900', textColor: 'text-slate-900', glow: 'shadow-slate-500/20' },
    { id: 'deepseek', name: 'محلل القواعد الفقهية', icon: '🔍', color: 'bg-cyan-600', textColor: 'text-cyan-600', glow: 'shadow-cyan-500/20' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse(null);
    const result = await geminiService.legalAdvice(query, selectedEngine);
    setResponse(result);
    setLoading(false);
  };

  const currentEngineData = engines.find(e => e.id === selectedEngine)!;

  return (
    <div className="max-w-6xl mx-auto space-y-8 page-transition pb-20">
      {/* Dynamic Header Banner */}
      <div className={`${currentEngineData.color} rounded-[3.5rem] p-12 text-white shadow-premium relative overflow-hidden transition-all duration-700`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-[100px] -mr-48 -mt-48"></div>
        <div className="relative z-10">
          <div className="inline-block bg-legal-gold text-legal-navy px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-8 shadow-gold-glow">
            {language === 'ar' ? 'استخراج التسبيبات والمبادئ القضائية' : 'Judicial Reasonings & Principles'}
          </div>
          <h1 className="text-4xl font-black mb-6 flex items-center gap-4">
            <span className="animate-float">{currentEngineData.icon}</span> 
            {language === 'ar' ? `خبير السوابق عبر ${currentEngineData.name}` : `Judicial Expert via ${currentEngineData.name}`}
          </h1>
          <p className="text-white/80 text-lg max-w-2xl leading-relaxed font-bold">
            البحث في متن الأحكام، استخراج منطق القضاء، المبادئ المستقرة للمحكمة العليا، والربط بالتعاميم اللحظية على X.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Selection */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-premium">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 px-2">وضع الاستدلال:</p>
            <div className="space-y-3">
              {engines.map(engine => (
                <button
                  key={engine.id}
                  onClick={() => setSelectedEngine(engine.id as AIEngine)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 border ${
                    selectedEngine === engine.id 
                    ? `${engine.color} text-white shadow-lg scale-[1.02] border-transparent` 
                    : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-white hover:border-slate-200'
                  }`}
                >
                  <span className="text-2xl">{engine.icon}</span>
                  <span className="font-black text-[11px]">{engine.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-premium">
             <h3 className="font-black text-legal-navy mb-4 text-sm flex items-center gap-2">
               <span className="text-legal-gold">📜</span> قواعد الاستدلال:
             </h3>
             <ul className="space-y-3">
               {[
                 'منصة قضاء (المبادئ القضائية)',
                 'مدونة الأحكام العمالية والتجارية',
                 'مبادئ الهيئة العامة للمحكمة العليا',
                 'تسبيبات القرارات الإدارية',
                 'ربط التسبيب بالقاعدة الفقهية'
               ].map((item, i) => (
                 <li key={i} className="text-[10px] font-bold text-slate-400 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-legal-gold rounded-full"></div> {item}
                 </li>
               ))}
             </ul>
          </div>
        </div>

        {/* Interaction Panel */}
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-[3rem] shadow-premium border border-slate-100 p-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`اكتب الكلمة الدلالية للبحث عن تسبيب قضائي (مثال: تسبيب الأحكام في فسخ عقد النكاح لعدم النفقة، أو مبدأ المحكمة العليا في تداخل العقوبات)`}
                  className={`w-full h-56 p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] focus:ring-4 ${currentEngineData.glow} outline-none resize-none font-bold text-lg text-legal-navy placeholder:text-slate-300 transition-all shadow-inner-soft`}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full ${currentEngineData.color} text-white py-6 rounded-[2rem] font-black text-lg hover:brightness-110 disabled:bg-slate-300 transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3`}
              >
                {loading ? (
                  <>
                    <span className="animate-spin text-2xl">🏛️</span>
                    <span>جاري تمشيط مدونات الأحكام والمبادئ...</span>
                  </>
                ) : (
                  <>
                    <span>استخراج التسبيبات والمبادئ</span>
                    <span className="text-2xl">🔎</span>
                  </>
                )}
              </button>
            </form>

            {response && (
              <div className="mt-12 p-10 bg-legal-sand/30 rounded-[3rem] border-2 border-slate-100 relative group animate-fade-in overflow-hidden">
                <div className="absolute top-0 right-0 w-full h-2 bg-gradient-to-l from-legal-gold to-transparent opacity-30"></div>
                <div className={`absolute top-6 left-8 text-[10px] font-black ${currentEngineData.textColor} uppercase tracking-widest opacity-40`}>
                   JUDICIAL REASONING EXTRACTION: ACTIVE
                </div>
                
                <div className="mb-10">
                  <h3 className="font-black text-legal-navy text-xl mb-8 flex items-center gap-3">
                    <span className={`w-12 h-12 ${currentEngineData.color} text-white rounded-2xl flex items-center justify-center shadow-lg`}>
                      📝
                    </span> 
                    الاستدلال المستنبط:
                  </h3>
                  <div className="prose prose-slate max-w-none text-legal-navy font-bold leading-relaxed text-base whitespace-pre-wrap pr-6 border-r-4 border-indigo-600">
                    {response.text}
                  </div>
                </div>

                {/* Grounding Sources */}
                {response.sources && response.sources.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-slate-200 bg-white/50 -mx-10 -mb-10 p-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <span className="text-indigo-500">🔗</span> المراجع القضائية والمنصات الرسمية:
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {response.sources.map((src: any, idx: number) => (
                        <a 
                          key={idx} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="bg-white border border-slate-200 px-5 py-3 rounded-2xl text-[11px] font-black text-indigo-900 hover:bg-indigo-900 hover:text-white transition-all shadow-sm flex items-center gap-2 group"
                        >
                          <span className="opacity-50 group-hover:opacity-100">{src.uri.includes('twitter') || src.uri.includes('x.com') ? '🐦' : '🏛️'}</span> {src.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartAssistant;
