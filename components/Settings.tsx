
import React, { useState, useRef } from 'react';
import { Language, CalendarType, AppConfig, LegalCase, StaffMember, OfficeExpense } from '../types';
import { TRANSLATIONS } from '../constants';

interface SettingsProps {
  currentPasscode: string;
  language: Language;
  calendarType: CalendarType;
  setLanguage: (l: Language) => void;
  setCalendarType: (c: CalendarType) => void;
  onUpdatePasscode: (newPasscode: string) => void;
  appConfig: AppConfig;
  onUpdateConfig: (config: AppConfig) => void;
  allData: { cases: LegalCase[], staff: StaffMember[], expenses: OfficeExpense[] };
  onImportData: (data: any) => void;
  onRepairData: () => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  language, 
  calendarType, 
  setLanguage, 
  setCalendarType, 
  appConfig, 
  onUpdateConfig,
  allData,
  onImportData,
  onRepairData
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'preferences' | 'customization' | 'security' | 'data'>('preferences');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataStr = JSON.stringify({ ...allData, config: appConfig, exportDate: new Date().toISOString() }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `lawyer_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    fileReader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        try {
          const parsed = JSON.parse(result);
          onImportData(parsed);
        } catch (err) {
          alert(language === 'ar' ? 'خطأ: الملف الذي اخترته غير صالح.' : 'Error: Invalid file.');
        }
      }
    };
    if (event.target.files?.[0]) {
      fileReader.readAsText(event.target.files[0]);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-20">
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="bg-slate-900 p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl"></div>
          <h2 className="text-3xl font-black flex items-center gap-4">
            <span className="text-amber-500">⚙️</span> {t.settings}
          </h2>
          
          <div className="flex gap-4 mt-8 border-b border-white/10 overflow-x-auto no-scrollbar">
            {['preferences', 'customization', 'data'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)} 
                className={`pb-4 px-2 font-black text-sm transition-all ${activeTab === tab ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {tab === 'preferences' ? (language === 'ar' ? 'تفضيلات النظام' : 'Preferences') : 
                 tab === 'customization' ? (language === 'ar' ? 'تخصيص الواجهة' : 'Customization') : 
                 (language === 'ar' ? 'إدارة البيانات' : 'Data Management')}
              </button>
            ))}
          </div>
        </div>

        <div className="p-10 min-h-[500px]">
          {activeTab === 'preferences' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">لغة النظام</p>
                <div className="flex gap-3 bg-white p-1 rounded-2xl border border-slate-200">
                  <button onClick={() => setLanguage('ar')} className={`flex-1 py-3 rounded-xl font-black transition ${language === 'ar' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>العربية</button>
                  <button onClick={() => setLanguage('en')} className={`flex-1 py-3 rounded-xl font-black transition ${language === 'en' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>English</button>
                </div>
              </div>
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">صيانة النظام</p>
                 <button 
                   onClick={() => { onRepairData(); alert(language === 'ar' ? 'تم فحص وإصلاح هيكل البيانات بنجاح!' : 'Data structures healed!'); }}
                   className="w-full py-4 bg-emerald-600/10 text-emerald-700 border border-emerald-200 rounded-2xl font-black text-xs hover:bg-emerald-600 hover:text-white transition-all"
                 >
                   تشغيل المعالجة الذاتية يدوياً 🛠️
                 </button>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 relative overflow-hidden">
                <div className="flex items-center gap-6 mb-8 relative z-10">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">🛡️</div>
                  <div>
                    <h3 className="text-xl font-black text-indigo-900">مركز حماية ونقل البيانات</h3>
                    <p className="text-sm text-indigo-700">بياناتك مُخزنة محلياً ويتم فحصها تلقائياً ضد التلف.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  <button onClick={handleExport} className="bg-white p-8 rounded-[2rem] border border-indigo-100 flex flex-col items-center hover:bg-indigo-600 hover:text-white transition-all group">
                    <span className="text-4xl mb-4 group-hover:scale-110 transition">📥</span>
                    <p className="font-black text-sm">تصدير النسخة الاحتياطية</p>
                  </button>

                  <label className="bg-white p-8 rounded-[2rem] border border-indigo-100 flex flex-col items-center hover:bg-indigo-600 hover:text-white transition-all group cursor-pointer">
                    <span className="text-4xl mb-4 group-hover:scale-110 transition">📤</span>
                    <p className="font-black text-sm">استيراد بيانات سابقة</p>
                    <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
