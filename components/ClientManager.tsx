
import React, { useState, useMemo } from 'react';
import { LegalCase, Language } from '../types';

interface ClientManagerProps {
  cases: LegalCase[];
  language: Language;
  onViewCase: (c: LegalCase) => void;
}

const ClientManager: React.FC<ClientManagerProps> = ({ cases, language, onViewCase }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // استخراج قائمة موكلين فريدة من القضايا
  const clients = useMemo(() => {
    const map = new Map<string, { id: string, name: string, caseCount: number, activeCases: LegalCase[] }>();
    cases.forEach(c => {
      if (!map.has(c.clientId)) {
        map.set(c.clientId, { id: c.clientId, name: c.clientName, caseCount: 0, activeCases: [] });
      }
      const client = map.get(c.clientId)!;
      client.caseCount++;
      client.activeCases.push(c);
    });
    return Array.from(map.values()).filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.id.includes(searchTerm)
    );
  }, [cases, searchTerm]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white p-10 rounded-[3rem] shadow-premium border border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-legal-navy">{language === 'ar' ? 'سجل الموكلين' : 'Client Records'}</h1>
          <p className="text-slate-400 text-sm mt-1">إجمالي الموكلين المسجلين في النظام: {clients.length}</p>
        </div>
        <div className="w-full md:w-96 relative">
          <input 
            type="text" 
            placeholder={language === 'ar' ? 'بحث باسم الموكل أو رقم هويته...' : 'Search clients...'}
            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-legal-gold/50 font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div key={client.id} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-premium hover:shadow-2xl transition-all group">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-legal-sand text-legal-gold rounded-2xl flex items-center justify-center text-2xl font-black shadow-inner">
                {client.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-black text-lg text-legal-navy">{client.name}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{client.id}</p>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-bold">عدد القضايا:</span>
                <span className="font-black text-legal-navy">{client.caseCount}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-bold">الحالة المالية:</span>
                <span className="font-black text-emerald-600">منتظم ✅</span>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-50">
              <p className="text-[9px] font-black text-slate-400 uppercase mb-3">القضايا المرتبطة:</p>
              <div className="space-y-2">
                {client.activeCases.slice(0, 2).map(c => (
                  <button 
                    key={c.id} 
                    onClick={() => onViewCase(c)}
                    className="w-full text-right p-3 bg-slate-50 rounded-xl hover:bg-legal-gold/10 hover:text-legal-gold transition text-[11px] font-bold flex justify-between items-center"
                  >
                    <span className="truncate flex-1">{c.title}</span>
                    <span className="bg-white px-2 py-0.5 rounded-lg text-[9px] shadow-sm ml-2">فتح</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClientManager;
