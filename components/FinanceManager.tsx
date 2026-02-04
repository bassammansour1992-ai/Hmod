
import React, { useState, useMemo } from 'react';
import { LegalCase, CaseOutcome, StaffMember, OfficeExpense, Language, CalendarType } from '../types';
import { TRANSLATIONS, EXPENSE_CATEGORIES, COMMON_EXPENSE_DESCRIPTIONS } from '../constants';

interface FinanceManagerProps {
  cases: LegalCase[];
  staff: StaffMember[];
  expenses: OfficeExpense[];
  language: Language;
  calendarType: CalendarType;
  onAddStaff: (s: StaffMember) => void;
  onAddExpense: (e: OfficeExpense) => void;
}

const FinanceManager: React.FC<FinanceManagerProps> = ({ cases, staff, expenses, onAddStaff, onAddExpense, language }) => {
  const [activeTab, setActiveTab] = useState<'reports' | 'staff' | 'expenses'>('reports');
  const [reportPeriod, setReportPeriod] = useState<'semi' | 'annual'>('annual');
  const t = TRANSLATIONS[language];

  const handlePrintFinance = () => {
    window.print();
  };

  const now = new Date();
  const currentYear = now.getFullYear();

  const metrics = useMemo(() => {
    const isSemi = reportPeriod === 'semi';
    const cutoffDate = new Date(currentYear, isSemi ? 6 : 0, 1); 

    const filteredCases = cases.filter(c => {
      const cDate = new Date(c.createdAt.split('/').reverse().join('-'));
      return cDate >= cutoffDate;
    });

    const revenue = filteredCases.reduce((acc, c) => acc + c.paidFees, 0);
    
    const filteredExpenses = expenses.filter(e => new Date(e.date) >= cutoffDate);
    const officeCost = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
    
    const monthsInPeriod = isSemi ? 6 : now.getMonth() + 1;
    const staffCosts = staff.reduce((acc, s) => acc + (s.salary * monthsInPeriod), 0);

    const totalExpenses = officeCost + staffCosts;
    const netProfit = revenue - totalExpenses;

    const successCount = filteredCases.filter(c => c.outcome === CaseOutcome.WON).length;
    const failCount = filteredCases.filter(c => c.outcome === CaseOutcome.LOST).length;
    const totalFinished = successCount + failCount;
    const successRate = totalFinished > 0 ? (successCount / totalFinished) * 100 : 0;

    return { revenue, officeCost, staffCosts, totalExpenses, netProfit, successCount, failCount, successRate };
  }, [cases, staff, expenses, reportPeriod, currentYear]);

  const [newStaff, setNewStaff] = useState({ name: '', role: '', salary: 0 });
  const [newExp, setNewExp] = useState({ category: '', amount: 0, description: '' });

  const handleQuickDesc = (desc: string) => {
    setNewExp(prev => ({ ...prev, description: desc }));
  };

  return (
    <div className="space-y-8 animate-fade-in printable-content">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 no-print">
        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
          <span className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl shadow-inner">💰</span>
          {language === 'ar' ? 'الإدارة المالية والميزانية' : 'Financial & Budget Management'}
        </h1>
        <div className="flex gap-4">
           <button 
             onClick={handlePrintFinance}
             className="px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-black shadow-lg hover:bg-slate-800 transition"
           >طباعة التقرير المالي 🖨️</button>
           <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100">
             <button 
               onClick={() => setActiveTab('reports')}
               className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'reports' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}
             >{language === 'ar' ? 'التقارير' : 'Reports'}</button>
             <button 
               onClick={() => setActiveTab('staff')}
               className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'staff' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}
             >{language === 'ar' ? 'الموظفين' : 'Staff'}</button>
             <button 
               onClick={() => setActiveTab('expenses')}
               className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'expenses' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}
             >{language === 'ar' ? 'المصروفات' : 'Expenses'}</button>
           </div>
        </div>
      </div>

      <div className="print-only text-center mb-10 border-b pb-10">
         <h1 className="text-3xl font-bold">التقرير المالي السنوي - مكتب المحاماة</h1>
         <p>تاريخ الاستخراج: {new Date().toLocaleDateString('ar-SA')}</p>
      </div>

      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex justify-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-50 w-fit mx-auto no-print">
            <button 
              onClick={() => setReportPeriod('semi')}
              className={`px-8 py-2.5 rounded-xl text-sm font-black transition ${reportPeriod === 'semi' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'}`}
            >{language === 'ar' ? 'نصف سنوي' : 'Semi-Annual'}</button>
            <button 
              onClick={() => setReportPeriod('annual')}
              className={`px-8 py-2.5 rounded-xl text-sm font-black transition ${reportPeriod === 'annual' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400'}`}
            >{language === 'ar' ? 'سنوي' : 'Annual'}</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.totalRevenue}</p>
              <p className="text-2xl font-black text-emerald-600">{metrics.revenue.toLocaleString()} {t.currency}</p>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.totalExpenses}</p>
              <p className="text-2xl font-black text-rose-600">{metrics.totalExpenses.toLocaleString()} {t.currency}</p>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.netProfit}</p>
              <p className={`text-2xl font-black ${metrics.netProfit >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>{metrics.netProfit.toLocaleString()} {t.currency}</p>
            </div>
            <div className="bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{t.successRate}</p>
              <p className="text-2xl font-black text-amber-600">{metrics.successRate.toFixed(1)}%</p>
            </div>
          </div>

          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
            <h2 className="text-xl font-black mb-6 flex items-center gap-3">جدول التدفق النقدي</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-6">
                 <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <span className="text-slate-400 font-bold">أتعاب القضايا المحصلة</span>
                    <span className="text-xl font-black text-emerald-400">+{metrics.revenue.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <span className="text-slate-400 font-bold">رواتب الموظفين</span>
                    <span className="text-xl font-black text-rose-400">-{metrics.staffCosts.toLocaleString()}</span>
                 </div>
               </div>
               <div className="bg-white/5 p-8 rounded-3xl border border-white/10 text-center">
                  <p className="text-slate-400 font-bold uppercase text-xs mb-2">صافي الربح المتوقع</p>
                  <p className="text-5xl font-black text-amber-500">{metrics.netProfit.toLocaleString()}</p>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 border-b">
                  <tr>
                    <th className="px-6 py-4">الاسم</th>
                    <th className="px-6 py-4">المسمى</th>
                    <th className="px-6 py-4">الراتب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {staff.map(s => (
                    <tr key={s.id}>
                      <td className="px-6 py-4 font-bold">{s.name}</td>
                      <td className="px-6 py-4 text-xs">{s.role}</td>
                      <td className="px-6 py-4 font-black">{s.salary.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm no-print">
             <h3 className="font-black text-slate-800 mb-6">إضافة موظف جديد</h3>
             <div className="space-y-4">
               <input placeholder="الاسم الكامل" className="w-full p-3 border rounded-xl outline-none" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
               <button 
                 onClick={() => {
                   onAddStaff({...newStaff, id: Date.now().toString(), joinDate: new Date().toISOString().split('T')[0]});
                   setNewStaff({name: '', role: '', salary: 0});
                 }}
                 className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold"
               >{t.save}</button>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 border-b">
                  <tr>
                    <th className="px-6 py-4">التصنيف</th>
                    <th className="px-6 py-4">المبلغ</th>
                    <th className="px-6 py-4">الوصف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {expenses.map(e => (
                    <tr key={e.id}>
                      <td className="px-6 py-4 font-bold">{e.category}</td>
                      <td className="px-6 py-4 font-black text-rose-600">{e.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-xs">{e.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm no-print">
             <h3 className="font-black text-slate-800 mb-6">تسجيل مصروف جديد</h3>
             <div className="space-y-4">
               <select className="w-full p-3 border rounded-xl bg-slate-50" value={newExp.category} onChange={e => setNewExp({...newExp, category: e.target.value})}>
                 <option value="">اختر...</option>
                 {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
               </select>
               <input type="number" placeholder="المبلغ" className="w-full p-3 border rounded-xl" value={newExp.amount || ''} onChange={e => setNewExp({...newExp, amount: Number(e.target.value)})} />
               <button 
                 onClick={() => {
                   onAddExpense({...newExp, id: Date.now().toString(), date: new Date().toISOString().split('T')[0]});
                   setNewExp({category: '', amount: 0, description: ''});
                 }}
                 className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl"
               >حفظ المصروف</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceManager;
