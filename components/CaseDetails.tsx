
import React, { useState, useRef } from 'react';
import { LegalCase, CaseStatus, Document, Task, Language, CalendarType, Hearing, Payment } from '../types';
import { geminiService } from '../services/geminiService';
import { formatDate } from '../constants';

interface CaseDetailsProps {
  legalCase: LegalCase;
  language: Language;
  calendarType: CalendarType;
  onBack: () => void;
  onUpdateOCR: (caseId: string, docId: string, text: string) => void;
  onToggleHearingDoc: (caseId: string, hearingId: string, docId: string) => void;
  onUpdateCaseField: (caseId: string, updates: Partial<LegalCase>) => void;
  onUpdateHearing?: (caseId: string, hearingId: string, updates: Partial<Hearing>) => void;
  officeLogo: string;
  officeName: string;
}

type TabType = 'overview' | 'hearings' | 'tasks' | 'finance' | 'documents' | 'ai';

const CaseDetails: React.FC<CaseDetailsProps> = ({ legalCase, onBack, language, calendarType, onUpdateCaseField, onUpdateOCR, officeLogo, officeName }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [ocrLoadingId, setOcrLoadingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States for new items
  const [newHearing, setNewHearing] = useState<Partial<Hearing>>({ date: '', time: '', court: '', notes: '' });
  const [newTask, setNewTask] = useState<Partial<Task>>({ title: '', dueDate: '', priority: 'medium' });
  const [newPayment, setNewPayment] = useState<Partial<Payment>>({ amount: 0, date: new Date().toISOString().split('T')[0], description: '' });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result as string;
      const newDoc: Document = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        uploadDate: new Date().toLocaleDateString('ar-SA'),
        url: '#',
        data: base64Data
      };
      onUpdateCaseField(legalCase.id, { documents: [...(legalCase.documents || []), newDoc] });
    };
    reader.readAsDataURL(file);
  };

  const addItem = (field: 'hearings' | 'tasks' | 'payments', item: any) => {
    const updatedItems = [...(legalCase[field] || []), { ...item, id: Math.random().toString(36).substr(2, 9) }];
    const updates: any = { [field]: updatedItems };
    
    // Auto-update paidFees if adding a payment
    if (field === 'payments') {
      updates.paidFees = updatedItems.reduce((sum, p: any) => sum + (Number(p.amount) || 0), 0);
    }
    
    onUpdateCaseField(legalCase.id, updates);
  };

  const toggleTask = (taskId: string) => {
    const updatedTasks = legalCase.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    onUpdateCaseField(legalCase.id, { tasks: updatedTasks });
  };

  const runOCR = async (doc: Document) => {
    if (!doc.data) return;
    setOcrLoadingId(doc.id);
    const mimeType = doc.type || 'image/jpeg';
    const base64 = doc.data.split(',')[1];
    const text = await geminiService.extractTextFromImage(base64, mimeType);
    onUpdateOCR(legalCase.id, doc.id, text);
    setOcrLoadingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in printable-content pb-20">
      
      {/* Official Print Header (Only visible when printing) */}
      <div className="hidden print:flex justify-between items-center border-b-4 border-legal-gold pb-8 mb-10 px-4">
        <div className="text-right">
          <h1 className="text-2xl font-black text-legal-navy">{officeName}</h1>
          <p className="text-xs font-bold text-slate-500 mt-1 tracking-widest uppercase">نظام الإدارة القانونية الرقمي</p>
          <div className="mt-4 text-[10px] text-slate-400 space-y-1">
            <p>التاريخ: {formatDate(new Date(), language, calendarType)}</p>
            <p>ملف قضية رقم: {legalCase.caseNumber}</p>
          </div>
        </div>
        <div className="w-24 h-24 bg-legal-navy rounded-3xl flex items-center justify-center text-5xl shadow-xl overflow-hidden">
          {officeLogo.startsWith('data:image') ? (
            <img src={officeLogo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            officeLogo
          )}
        </div>
      </div>

      {/* Screen Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-premium border border-slate-50 no-print">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="p-3 hover:bg-slate-100 rounded-2xl transition font-bold text-slate-500 border border-slate-50 shadow-sm">←</button>
          <div>
            <h1 className="text-2xl font-black text-legal-navy">{legalCase.title}</h1>
            <p className="text-xs font-bold text-legal-gold uppercase tracking-widest">{legalCase.caseNumber} • {legalCase.clientName}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => window.print()} className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl transition-transform active:scale-95">🖨️ طباعة التقرير</button>
          <div className="px-6 py-3 bg-legal-gold text-legal-navy rounded-2xl font-black text-sm border border-legal-gold/20">{legalCase.status}</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-white px-4 rounded-3xl shadow-sm overflow-x-auto no-print border border-slate-50">
        {[
          { id: 'overview', label: 'ملخص الحالة', icon: '🏠' },
          { id: 'hearings', label: 'الجلسات', icon: '🏛️' },
          { id: 'tasks', label: 'المهام', icon: '✅' },
          { id: 'finance', label: 'المالية', icon: '💰' },
          { id: 'documents', label: 'المستندات', icon: '📂' },
          { id: 'ai', label: 'تحليل AI', icon: '✨' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-2 px-8 py-4 text-xs font-black border-b-4 transition whitespace-nowrap ${
              activeTab === tab.id ? 'border-legal-gold text-legal-navy bg-legal-gold/5' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-white p-10 rounded-[3rem] shadow-premium border border-slate-50 min-h-[600px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-legal-gold/5 rounded-full blur-3xl opacity-20"></div>
        
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-fade-in">
            <div className="space-y-8">
              <div className="bg-legal-sand/50 p-8 rounded-[2.5rem] border border-slate-100 relative">
                <h3 className="font-black text-legal-navy mb-6 flex items-center gap-3">
                   <span className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">👤</span> بيانات الموكل الرسمية
                </h3>
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div><p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">الاسم بالكامل</p><p className="font-black text-legal-navy">{legalCase.clientName}</p></div>
                  <div><p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">الهوية / الإقامة</p><p className="font-black font-mono">{legalCase.clientId}</p></div>
                  <div className="col-span-2"><p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">نوع التصنيف القضائي</p><p className="font-black text-legal-gold">{legalCase.mainCategory} - {legalCase.subClassification}</p></div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="font-black text-legal-navy mb-6 flex items-center gap-3">
                   <span className="w-10 h-10 bg-legal-sand rounded-xl shadow-sm flex items-center justify-center">📝</span> منطوق وصف الدعوى
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-bold">{legalCase.description || 'لا توجد تفاصيل مسجلة في متن هذه الدعوى.'}</p>
              </div>
            </div>
            
            <div className="space-y-8">
              <div className="bg-legal-navy text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-legal-gold/10 rounded-full -mr-20 -mt-20"></div>
                <h3 className="font-black text-xl mb-10 flex justify-between items-center">الموقف المالي <span>💸</span></h3>
                <div className="space-y-6">
                  <div className="flex justify-between border-b border-white/5 pb-4">
                    <span className="text-slate-400 font-bold">إجمالي أتعاب التعاقد</span>
                    <span className="font-black text-lg">{legalCase.totalFees.toLocaleString()} <span className="text-[10px]">ريال</span></span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-4 text-emerald-400">
                    <span className="text-slate-400 font-bold">إجمالي المتحصل النقدي</span>
                    <span className="font-black text-lg">{legalCase.paidFees.toLocaleString()} <span className="text-[10px]">ريال</span></span>
                  </div>
                  <div className="flex justify-between pt-4">
                    <span className="text-slate-400 font-bold">الرصيد المتبقي المستحق</span>
                    <span className="text-3xl font-black text-legal-gold">{(legalCase.totalFees - legalCase.paidFees).toLocaleString()} <span className="text-xs">ريال</span></span>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">أحدث المهام النشطة:</p>
                <div className="space-y-3">
                  {legalCase.tasks.slice(0, 3).map(t => (
                    <div key={t.id} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className={`w-2 h-2 rounded-full ${t.completed ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                      <span className={`text-[11px] font-bold ${t.completed ? 'line-through opacity-50' : ''}`}>{t.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* بقية التبويبات تظل كما هي مع تحسينات طفيفة في التنسيق */}
        {activeTab === 'hearings' && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center no-print">
              <h3 className="text-2xl font-black text-legal-navy">سجل المواعيد والجلسات</h3>
            </div>
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-legal-sand/30 p-8 rounded-[2.5rem] border-2 border-dashed border-legal-gold/20 no-print">
                <div className="grid grid-cols-4 gap-4">
                  <input type="date" className="p-4 border border-slate-100 rounded-2xl text-xs font-bold" value={newHearing.date} onChange={e => setNewHearing({...newHearing, date: e.target.value})} />
                  <input type="time" className="p-4 border border-slate-100 rounded-2xl text-xs font-bold" value={newHearing.time} onChange={e => setNewHearing({...newHearing, time: e.target.value})} />
                  <input placeholder="اسم المحكمة / الدائرة" className="col-span-2 p-4 border border-slate-100 rounded-2xl text-xs font-bold" value={newHearing.court} onChange={e => setNewHearing({...newHearing, court: e.target.value})} />
                  <textarea placeholder="توصيات أو ملاحظات الجلسة..." className="col-span-3 p-4 border border-slate-100 rounded-2xl text-xs font-bold h-14" value={newHearing.notes} onChange={e => setNewHearing({...newHearing, notes: e.target.value})} />
                  <button onClick={() => { addItem('hearings', newHearing); setNewHearing({date:'', time:'', court:'', notes:''}); }} className="bg-legal-navy text-white rounded-2xl font-black text-xs shadow-lg">حفظ الموعد</button>
                </div>
              </div>

              {legalCase.hearings.map(h => (
                <div key={h.id} className="flex justify-between items-center p-8 bg-white border border-slate-50 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border-r-8 border-r-legal-gold">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-legal-sand text-legal-gold rounded-2xl flex items-center justify-center text-3xl shadow-inner font-black">🏛️</div>
                    <div>
                      <p className="font-black text-lg text-legal-navy">{h.court}</p>
                      <p className="text-xs text-slate-500 font-bold mt-1">{h.notes}</p>
                    </div>
                  </div>
                  <div className="text-left border-r border-slate-50 pr-8">
                    <p className="text-base font-black text-indigo-600 tracking-wider uppercase">{h.time}</p>
                    <p className="text-[10px] text-slate-400 font-black mt-1">{formatDate(h.date, language, calendarType)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* المساعد الذكي في تفاصيل القضية */}
        {activeTab === 'ai' && (
          <div className="text-center space-y-10 animate-fade-in">
            <div className="bg-gradient-to-br from-legal-sand to-white p-16 rounded-[4rem] border border-legal-gold/10 shadow-premium">
               <div className="w-24 h-24 bg-legal-navy rounded-[2rem] flex items-center justify-center text-5xl mx-auto mb-8 shadow-2xl text-white animate-float">✨</div>
               <h3 className="text-3xl font-black text-legal-navy mb-4">التحليل الاستراتيجي الرقمي</h3>
               <p className="text-slate-500 mb-10 max-w-xl mx-auto font-bold text-lg leading-relaxed">
                 سيقوم المساعد الذكي بمراجعة شاملة لملف القضية، والمستندات المرفقة، لتقديم استراتيجية مرافعة وتوقعات مبنية على البيانات.
               </p>
               {!aiSummary ? (
                 <button 
                   onClick={async () => { setLoadingAi(true); const res = await geminiService.summarizeCase(legalCase); setAiSummary(res); setLoadingAi(false); }} 
                   disabled={loadingAi} 
                   className="legal-btn-primary px-16"
                 >
                   {loadingAi ? 'جاري تحليل الملف بالكامل...' : 'توليد تقرير الذكاء الاصطناعي ✨'}
                 </button>
               ) : (
                 <div className="text-right bg-white p-12 rounded-[3rem] shadow-premium border border-legal-gold/10 whitespace-pre-wrap text-base leading-relaxed text-legal-navy font-bold relative group">
                   <div className="absolute top-6 left-8 text-[10px] font-black text-legal-gold/30 uppercase tracking-widest">Confidential AI Summary</div>
                   <div className="prose prose-slate max-w-none">{aiSummary}</div>
                   <button onClick={() => setAiSummary('')} className="mt-10 text-xs font-black text-rose-500 hover:underline">إعادة التحليل 🔄</button>
                 </div>
               )}
            </div>
          </div>
        )}
        
        {/* التبويبات الأخرى (tasks, finance, documents) يتم تنسيقها بنفس النمط الفاخر */}
        {activeTab === 'tasks' && (
           <div className="space-y-8 animate-fade-in">
             <h3 className="text-2xl font-black text-legal-navy">خطة العمل الإجرائية</h3>
             <div className="bg-legal-sand/30 p-8 rounded-[2.5rem] border-2 border-dashed border-legal-gold/20 no-print flex gap-4">
                <input placeholder="أدخل إجراءً أو مهمة جديدة..." className="flex-1 p-4 border border-slate-100 rounded-2xl text-xs font-bold" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
                <input type="date" className="p-4 border border-slate-100 rounded-2xl text-xs font-bold" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} />
                <button onClick={() => { addItem('tasks', { ...newTask, completed: false }); setNewTask({title:'', dueDate:'', priority:'medium'}); }} className="legal-btn-primary px-10">إضافة</button>
             </div>
             <div className="space-y-4">
                {legalCase.tasks.map(t => (
                  <div key={t.id} className={`flex justify-between items-center p-6 rounded-3xl border transition-all ${t.completed ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-100 shadow-premium'}`}>
                    <div className="flex items-center gap-6">
                      <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t.id)} className="w-6 h-6 accent-legal-gold cursor-pointer rounded-lg" />
                      <span className={`text-sm font-black ${t.completed ? 'line-through text-slate-400' : 'text-legal-navy'}`}>{t.title}</span>
                    </div>
                    <span className="text-[10px] font-black text-legal-gold uppercase tracking-widest">{formatDate(t.dueDate, language, calendarType)}</span>
                  </div>
                ))}
             </div>
           </div>
        )}
        
        {activeTab === 'finance' && (
           <div className="space-y-10 animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-legal-navy p-8 rounded-[2.5rem] text-white shadow-xl">
                  <p className="text-[10px] font-black opacity-50 uppercase mb-2">إجمالي الأتعاب</p>
                  <p className="text-3xl font-black">{legalCase.totalFees.toLocaleString()} <span className="text-xs">ريال</span></p>
                </div>
                <div className="bg-emerald-600 p-8 rounded-[2.5rem] text-white shadow-xl">
                  <p className="text-[10px] font-black opacity-50 uppercase mb-2">المبلغ المحصل</p>
                  <p className="text-3xl font-black">{legalCase.paidFees.toLocaleString()} <span className="text-xs">ريال</span></p>
                </div>
                <div className="bg-legal-gold p-8 rounded-[2.5rem] text-legal-navy shadow-xl">
                  <p className="text-[10px] font-black opacity-50 uppercase mb-2">المتبقي المستحق</p>
                  <p className="text-3xl font-black">{(legalCase.totalFees - legalCase.paidFees).toLocaleString()} <span className="text-xs">ريال</span></p>
                </div>
             </div>
             
             <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-premium">
                <h4 className="font-black text-legal-navy mb-8 flex justify-between items-center">
                  سجل الدفعات المالية
                  <span className="text-[10px] bg-slate-50 px-3 py-1 rounded-full text-slate-400">سجل محاسبي معتمد</span>
                </h4>
                <div className="space-y-4">
                   <div className="grid grid-cols-4 gap-4 no-print mb-8">
                     <input type="number" placeholder="المبلغ" className="p-4 border rounded-2xl text-xs font-bold" value={newPayment.amount || ''} onChange={e => setNewPayment({...newPayment, amount: Number(e.target.value)})} />
                     <input type="date" className="p-4 border rounded-2xl text-xs font-bold" value={newPayment.date} onChange={e => setNewPayment({...newPayment, date: e.target.value})} />
                     <input placeholder="وصف الدفعة..." className="p-4 border rounded-2xl text-xs font-bold col-span-2" value={newPayment.description} onChange={e => setNewPayment({...newPayment, description: e.target.value})} />
                     <button onClick={() => { addItem('payments', newPayment); setNewPayment({amount: 0, date: new Date().toISOString().split('T')[0], description: ''}); }} className="col-span-4 bg-legal-navy text-white py-4 rounded-2xl font-black text-sm">تسجيل الدفعة الآن</button>
                   </div>
                   <div className="overflow-hidden border border-slate-50 rounded-3xl">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 font-black border-b text-slate-400">
                          <tr><th className="p-5">التاريخ</th><th className="p-5">المبلغ</th><th className="p-5">البيان</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {legalCase.payments?.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50 transition">
                              <td className="p-5 font-bold text-slate-600">{formatDate(p.date, language, calendarType)}</td>
                              <td className="p-5 font-black text-emerald-600">{p.amount.toLocaleString()} ريال</td>
                              <td className="p-5 text-slate-400 font-bold">{p.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>
                </div>
             </div>
           </div>
        )}

        {activeTab === 'documents' && (
           <div className="space-y-8 animate-fade-in">
             <div className="flex justify-between items-center no-print">
               <h3 className="text-2xl font-black text-legal-navy">خزانة المستندات والوثائق</h3>
               <button onClick={() => fileInputRef.current?.click()} className="legal-btn-primary">إضافة وثيقة رسمية</button>
               <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {legalCase.documents?.map(doc => (
                 <div key={doc.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex flex-col gap-6 shadow-premium hover:-translate-y-1 transition-all group">
                   <div className="flex items-center gap-6">
                     <div className="text-5xl group-hover:scale-110 transition-transform">{doc.type.includes('pdf') ? '📕' : '🖼️'}</div>
                     <div className="overflow-hidden flex-1">
                       <p className="font-black text-legal-navy text-base truncate">{doc.name}</p>
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{doc.size} • {doc.uploadDate}</p>
                     </div>
                   </div>
                   {doc.ocrText && (
                     <div className="bg-legal-sand/30 p-5 rounded-2xl border border-dashed border-legal-gold/20">
                       <p className="text-[9px] font-black text-legal-gold uppercase mb-2">النص المؤرشف آلياً:</p>
                       <p className="text-[11px] text-slate-600 font-bold line-clamp-3 leading-relaxed italic">{doc.ocrText}</p>
                     </div>
                   )}
                   <div className="flex gap-3">
                     <button onClick={() => { if(doc.data) { const l = document.createElement('a'); l.href = doc.data; l.download = doc.name; l.click(); }}} className="flex-1 bg-slate-50 border border-slate-100 py-4 rounded-xl text-[11px] font-black text-slate-600 hover:bg-white transition shadow-sm">معاينة المستند</button>
                     {doc.type.includes('image') && (
                       <button disabled={ocrLoadingId === doc.id} onClick={() => runOCR(doc)} className={`px-6 bg-legal-gold/10 text-legal-gold border border-legal-gold/20 rounded-xl text-[11px] font-black transition-all ${ocrLoadingId === doc.id ? 'animate-pulse' : 'hover:bg-legal-gold hover:text-white'}`}>
                         {ocrLoadingId === doc.id ? 'جاري الاستخراج...' : 'استخراج النص ✨'}
                       </button>
                     )}
                   </div>
                 </div>
               ))}
               {(!legalCase.documents || legalCase.documents.length === 0) && <div className="col-span-2 py-32 text-center glass-card rounded-[3rem] border-2 border-dashed border-slate-100">
                  <span className="text-5xl block opacity-10 mb-6">📂</span>
                  <p className="text-slate-400 font-black text-lg italic">لا توجد مستندات مرفوعة لهذا الملف حتى الآن.</p>
               </div>}
             </div>
           </div>
        )}

      </div>
    </div>
  );
};

export default CaseDetails;
