import React, { useState, useMemo } from 'react';
import { LegalCase, CaseStatus, CaseOutcome, ViewType, Language, CalendarType } from '../types';
import { CASE_CATEGORIES } from '../constants';

interface CaseManagerProps {
  cases: LegalCase[];
  language: Language;
  calendarType: CalendarType;
  isArchive?: boolean;
  onAddCase: (c: LegalCase) => void;
  onViewCase: (c: LegalCase) => void;
}

const CaseManager: React.FC<CaseManagerProps> = ({ cases, isArchive, onAddCase, onViewCase, language }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [newCase, setNewCase] = useState<Partial<LegalCase>>({
    mainCategory: '',
    subClassification: '',
    status: CaseStatus.ACTIVE,
    outcome: CaseOutcome.PENDING,
    clientId: '',
    clientName: '',
    caseNumber: '',
    totalFees: 0
  });

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        c.title.toLowerCase().includes(term) || 
        c.caseNumber.toLowerCase().includes(term) ||
        c.clientName.toLowerCase().includes(term) ||
        c.clientId.toLowerCase().includes(term);

      const isFinal = c.status === CaseStatus.FINAL || c.status === CaseStatus.CLOSED;
      const matchesTabStatus = isArchive ? isFinal : !isFinal;

      return matchesSearch && matchesTabStatus;
    });
  }, [cases, searchTerm, isArchive]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCase: LegalCase = {
      ...newCase as LegalCase,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toLocaleDateString('ar-SA'),
      hearings: [],
      documents: [],
      payments: [],
      tasks: [],
      paidFees: 0
    };
    onAddCase(fullCase);
    setShowAddModal(false);
    setNewCase({ mainCategory: '', status: CaseStatus.ACTIVE });
  };

  const getStatusBadge = (status: CaseStatus) => {
    switch(status) {
      case CaseStatus.ACTIVE: return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700">{status}</span>;
      case CaseStatus.ARCHIVED: return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">{status}</span>;
      default: return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isArchive ? 'أرشيف القضايا' : 'إدارة القضايا'}</h1>
          <p className="text-slate-500 text-xs mt-1">إجمالي النتائج: {filteredCases.length}</p>
        </div>
        {!isArchive && (
          <button onClick={() => setShowAddModal(true)} className="bg-amber-600 text-white px-8 py-3 rounded-2xl hover:bg-amber-700 transition shadow-lg font-black">+ قضية جديدة</button>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b">
          <input 
            type="text" 
            placeholder="بحث برقم القضية، اسم الموكل، أو رقم الهوية/الإقامة..."
            className="w-full p-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-amber-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b text-slate-400 text-[10px] font-black uppercase">
            <tr>
              <th className="px-6 py-4">المعلومات الأساسية</th>
              <th className="px-6 py-4">رقم الهوية/الإقامة</th>
              <th className="px-6 py-4">نوع الدعوى</th>
              <th className="px-6 py-4">الحالة</th>
              <th className="px-6 py-4">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {filteredCases.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-900">{c.caseNumber}</div>
                  <div className="text-xs text-slate-500">{c.clientName}</div>
                </td>
                <td className="px-6 py-4 font-mono text-xs">{c.clientId}</td>
                <td className="px-6 py-4 text-slate-600">{c.mainCategory}</td>
                <td className="px-6 py-4">{getStatusBadge(c.status)}</td>
                <td className="px-6 py-4">
                  <button onClick={() => onViewCase(c)} className="text-amber-600 font-black bg-amber-50 px-4 py-2 rounded-xl hover:bg-amber-100 transition">فتح الملف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] max-w-2xl w-full p-10 shadow-2xl">
            <h2 className="text-2xl font-black text-slate-800 mb-8">تسجيل قضية جديدة</h2>
            <form onSubmit={handleFormSubmit} className="grid grid-cols-2 gap-6">
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block">رقم القضية</label>
                <input required className="w-full p-3 border rounded-xl bg-slate-50" onChange={e => setNewCase({...newCase, caseNumber: e.target.value})} />
              </div>
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block">رقم الهوية / الإقامة</label>
                <input required className="w-full p-3 border rounded-xl bg-slate-50" onChange={e => setNewCase({...newCase, clientId: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block">اسم الموكل</label>
                <input required className="w-full p-3 border rounded-xl bg-slate-50" onChange={e => setNewCase({...newCase, clientName: e.target.value})} />
              </div>
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block">نوع القضية</label>
                <select className="w-full p-3 border rounded-xl bg-slate-50" onChange={e => setNewCase({...newCase, mainCategory: e.target.value})}>
                  <option value="">اختر...</option>
                  {CASE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block">الأتعاب المتفق عليها</label>
                <input type="number" className="w-full p-3 border rounded-xl bg-slate-50" onChange={e => setNewCase({...newCase, totalFees: Number(e.target.value)})} />
              </div>
              <div className="col-span-2 flex gap-4 pt-6">
                <button type="submit" className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl">تأكيد الحفظ</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-8 py-4 text-slate-500 font-bold">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseManager;