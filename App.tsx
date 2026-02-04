
import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CaseManager from './components/CaseManager';
import ClientManager from './components/ClientManager';
import HearingCalendar from './components/HearingCalendar';
import CaseDetails from './components/CaseDetails';
import SmartAssistant from './components/SmartAssistant';
import Settings from './components/Settings';
import FinanceManager from './components/FinanceManager';
import PasscodeLock from './components/PasscodeLock';
import { LegalCase, ViewType, CaseStatus, CaseOutcome, StaffMember, OfficeExpense, Language, CalendarType, AppConfig, SidebarMenuItem, Hearing } from './types';

const DEFAULT_MENU: SidebarMenuItem[] = [
  { id: 'dashboard', label: { ar: 'لوحة التحكم', en: 'Dashboard' }, icon: '📊', visible: true },
  { id: 'cases', label: { ar: 'القضايا النشطة', en: 'Active Cases' }, icon: '📁', visible: true },
  { id: 'clients', label: { ar: 'قاعدة الموكلين', en: 'Clients Database' }, icon: '👥', visible: true },
  { id: 'hearings', label: { ar: 'أجندة الجلسات', en: 'Hearing Schedule' }, icon: '🏛️', visible: true },
  { id: 'finance', label: { ar: 'الأتعاب والمالية', en: 'Finance & Fees' }, icon: '💰', visible: true },
  { id: 'archive', label: { ar: 'الأرشيف', en: 'Archive' }, icon: '📚', visible: true },
  { id: 'assistant', label: { ar: 'المساعد الذكي', en: 'Smart Assistant' }, icon: '✨', visible: true },
  { id: 'settings', label: { ar: 'الإعدادات', en: 'Settings' }, icon: '⚙️', visible: true },
];

const INITIAL_CASES: LegalCase[] = [
  {
    id: '1',
    caseNumber: '123/2024',
    title: 'قضية تجريبية - نظام الإدارة',
    clientId: '1000000000',
    clientName: 'موكل افتراضي',
    mainCategory: 'عامة',
    subClassification: 'أخرى',
    status: CaseStatus.ACTIVE,
    outcome: CaseOutcome.PENDING,
    totalFees: 0,
    paidFees: 0,
    description: 'قضية لتهيئة النظام.',
    hearings: [],
    documents: [],
    payments: [],
    tasks: [],
    createdAt: new Date().toLocaleDateString('ar-SA')
  }
];

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewType>('dashboard');
  
  // دالة المعالجة الذاتية للبيانات
  const validateAndHealData = (data: any[]): LegalCase[] => {
    return data.map(item => ({
      ...item,
      id: item.id || Math.random().toString(36).substr(2, 9),
      caseNumber: item.caseNumber || 'N/A',
      title: item.title || 'عنوان مفقود',
      clientId: item.clientId || '0000000000',
      clientName: item.clientName || 'اسم مفقود',
      hearings: Array.isArray(item.hearings) ? item.hearings : [],
      documents: Array.isArray(item.documents) ? item.documents : [],
      payments: Array.isArray(item.payments) ? item.payments : [],
      tasks: Array.isArray(item.tasks) ? item.tasks : [],
      status: item.status || CaseStatus.ACTIVE,
      outcome: item.outcome || CaseOutcome.PENDING,
      totalFees: Number(item.totalFees) || 0,
      paidFees: Number(item.paidFees) || 0,
      createdAt: item.createdAt || new Date().toLocaleDateString('ar-SA')
    }));
  };

  const [cases, setCases] = useState<LegalCase[]>(() => {
    try {
      const saved = localStorage.getItem('lawyerpro_cases');
      const parsed = saved ? JSON.parse(saved) : INITIAL_CASES;
      return validateAndHealData(parsed);
    } catch (e) {
      console.error("Critical: Storage corrupted, attempting healing...");
      return INITIAL_CASES;
    }
  });

  const [staff, setStaff] = useState<StaffMember[]>(() => {
    const saved = localStorage.getItem('lawyerpro_staff');
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<OfficeExpense[]>(() => {
    const saved = localStorage.getItem('lawyerpro_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [globalSearch, setGlobalSearch] = useState('');
  
  const [config, setConfig] = useState<AppConfig>(() => {
    const saved = localStorage.getItem('lawyerpro_config');
    return saved ? JSON.parse(saved) : {
      officeName: 'مكتب المحاماة والتحكيم',
      officeLogo: '⚖️',
      menuItems: DEFAULT_MENU
    };
  });

  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('lawyerpro_lang') as Language) || 'ar');
  const [calendarType, setCalendarType] = useState<CalendarType>(() => (localStorage.getItem('lawyerpro_cal') as CalendarType) || 'gregorian');
  const [passcode, setPasscode] = useState<string>(() => localStorage.getItem('lawyerpro_passcode') || '1234');

  useEffect(() => { localStorage.setItem('lawyerpro_cases', JSON.stringify(cases)); }, [cases]);
  useEffect(() => { localStorage.setItem('lawyerpro_staff', JSON.stringify(staff)); }, [staff]);
  useEffect(() => { localStorage.setItem('lawyerpro_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('lawyerpro_config', JSON.stringify(config)); }, [config]);
  useEffect(() => { localStorage.setItem('lawyerpro_lang', language); }, [language]);
  useEffect(() => { localStorage.setItem('lawyerpro_cal', calendarType); }, [calendarType]);

  const filteredSearchResults = useMemo(() => {
    if (!globalSearch) return [];
    const term = globalSearch.toLowerCase();
    return cases.filter(c => 
      c.title.toLowerCase().includes(term) || 
      c.clientName.toLowerCase().includes(term) || 
      c.caseNumber.toLowerCase().includes(term) ||
      c.clientId.toLowerCase().includes(term)
    ).slice(0, 5);
  }, [globalSearch, cases]);

  const handleUpdateHearing = (caseId: string, hearingId: string, updates: Partial<Hearing>) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        return {
          ...c,
          hearings: c.hearings.map(h => h.id === hearingId ? { ...h, ...updates } : h)
        };
      }
      return c;
    }));
  };

  const handleUpdateOCR = (caseId: string, docId: string, text: string) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        return {
          ...c,
          documents: c.documents.map(d => d.id === docId ? { ...d, ocrText: text } : d)
        };
      }
      return c;
    }));
  };

  const handleImportData = (data: any) => {
    if (data.cases) setCases(validateAndHealData(data.cases));
    if (data.staff) setStaff(data.staff);
    if (data.expenses) setExpenses(data.expenses);
    if (data.config) setConfig(data.config);
    alert(language === 'ar' ? 'تم استيراد البيانات وإصلاح الهيكل بنجاح!' : 'Data imported and healed successfully!');
  };

  const renderContent = () => {
    if (selectedCaseId) {
      const selectedCase = cases.find(c => c.id === selectedCaseId);
      if (selectedCase) {
        return (
          <CaseDetails 
            legalCase={selectedCase} 
            language={language}
            calendarType={calendarType}
            onBack={() => setSelectedCaseId(null)} 
            onUpdateOCR={handleUpdateOCR}
            onToggleHearingDoc={() => {}}
            onUpdateCaseField={(id, updates) => setCases(prev => prev.map(c => c.id === id ? {...c, ...updates} : c))}
            onUpdateHearing={handleUpdateHearing}
            officeLogo={config.officeLogo}
            officeName={config.officeName}
          />
        );
      }
    }

    switch (currentView) {
      case 'dashboard': return <Dashboard cases={cases} language={language} calendarType={calendarType} onUpdateHearing={handleUpdateHearing} onToggleHearingDoc={() => {}} officeName={config.officeName} officeLogo={config.officeLogo} />;
      case 'cases': return <CaseManager cases={cases} language={language} calendarType={calendarType} onAddCase={(c) => setCases(prev => [...prev, c])} onViewCase={(c) => setSelectedCaseId(c.id)} />;
      case 'clients': return <ClientManager cases={cases} language={language} onViewCase={(c) => setSelectedCaseId(c.id)} />;
      case 'hearings': return <HearingCalendar cases={cases} language={language} calendarType={calendarType} />;
      case 'archive': return <CaseManager isArchive cases={cases} language={language} calendarType={calendarType} onAddCase={() => {}} onViewCase={(c) => setSelectedCaseId(c.id)} />;
      case 'finance': return <FinanceManager cases={cases} staff={staff} expenses={expenses} language={language} calendarType={calendarType} onAddStaff={(s) => setStaff(prev => [...prev, s])} onAddExpense={(e) => setExpenses(prev => [...prev, e])} />;
      case 'assistant': return <SmartAssistant language={language} />;
      case 'settings': return (
        <Settings 
          currentPasscode={passcode} 
          language={language} 
          calendarType={calendarType} 
          setLanguage={setLanguage} 
          setCalendarType={setCalendarType} 
          onUpdatePasscode={(p) => { setPasscode(p); localStorage.setItem('lawyerpro_passcode', p); }}
          appConfig={config}
          onUpdateConfig={setConfig}
          allData={{ cases, staff, expenses }}
          onImportData={handleImportData}
          onRepairData={() => setCases(prev => validateAndHealData(prev))}
        />
      );
      default: return <div className="text-center p-20 text-slate-400">🚧 Under Construction</div>;
    }
  };

  if (!isUnlocked) return <PasscodeLock correctPasscode={passcode} language={language} onSuccess={() => setIsUnlocked(true)} officeLogo={config.officeLogo} officeName={config.officeName} />;

  return (
    <div className={`flex bg-slate-50 min-h-screen ${language === 'en' ? 'font-sans' : 'font-cairo'}`}>
      <Sidebar 
        currentView={currentView} 
        language={language} 
        setView={setView} 
        menuItems={config.menuItems}
        officeName={config.officeName}
        officeLogo={config.officeLogo}
        onLock={() => setIsUnlocked(false)}
      />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-center bg-white p-5 rounded-3xl shadow-sm border border-slate-100 gap-4 no-print">
          <div className="flex-1 w-full relative">
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">🔍</div>
            <input 
              type="text"
              placeholder={language === 'ar' ? 'بحث شامل في القضايا والموكلين...' : 'Global search in cases and clients...'}
              className="w-full bg-slate-50 border-none rounded-2xl py-3 pr-12 pl-4 focus:ring-2 focus:ring-legal-gold/50 outline-none transition-all text-sm font-medium"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
            {globalSearch && filteredSearchResults.length > 0 && (
              <div className="absolute top-full right-0 left-0 bg-white mt-2 rounded-2xl shadow-premium border border-slate-100 z-50 overflow-hidden animate-fade-in">
                {filteredSearchResults.map(res => (
                  <button 
                    key={res.id}
                    onClick={() => { setSelectedCaseId(res.id); setGlobalSearch(''); }}
                    className="w-full text-right p-4 hover:bg-slate-50 flex justify-between items-center transition"
                  >
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{res.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{res.clientName} | {res.clientId}</p>
                    </div>
                    <span className="text-xs font-black text-legal-gold bg-legal-gold/10 px-3 py-1.5 rounded-xl">فتح الملف</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="bg-slate-100 px-4 py-2 rounded-xl text-[10px] font-black hover:bg-white transition border border-slate-200">
              {language === 'ar' ? 'English' : 'العربية'}
            </button>
            <div className="text-right hidden lg:block">
              <p className="font-black text-legal-navy leading-tight">{config.officeName}</p>
              <p className="text-[10px] text-legal-gold font-black tracking-widest uppercase">نظام الإدارة الرقمي</p>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
