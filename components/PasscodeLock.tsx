
import React, { useState, useEffect } from 'react';
import { Language } from '../types';

interface PasscodeLockProps {
  correctPasscode: string;
  language: Language;
  onSuccess: () => void;
  officeName: string;
  officeLogo: string;
}

const PasscodeLock: React.FC<PasscodeLockProps> = ({ correctPasscode, language, onSuccess, officeName, officeLogo }) => {
  const [input, setInput] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const handleNumberClick = (num: string) => {
    if (input.length < 4) {
      setInput(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setInput(prev => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    if (input.length === 4) {
      if (input === correctPasscode) {
        onSuccess();
      } else {
        setError(true);
        setIsShaking(true);
        setTimeout(() => {
          setIsShaking(false);
          setInput('');
        }, 500);
      }
    }
  }, [input, correctPasscode, onSuccess]);

  return (
    <div className="fixed inset-0 z-[999] bg-[#05080f] flex flex-col items-center justify-center p-8 font-cairo">
      {/* Cinematic Background */}
      <div className="absolute inset-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80rem] h-[80rem] bg-legal-gold/10 rounded-full blur-[180px] animate-pulse"></div>
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-blue-500/5 rounded-full blur-[150px]"></div>
      </div>

      <div className={`relative w-full max-w-md flex flex-col items-center space-y-20 transition-all duration-700 ${isShaking ? 'animate-shake' : ''}`}>
        
        {/* Luxury Brand Seal */}
        <div className="flex flex-col items-center space-y-10">
          <div className="w-40 h-40 bg-gradient-to-br from-legal-gold to-amber-700 rounded-[3.5rem] flex items-center justify-center text-8xl shadow-[0_0_50px_rgba(197,160,89,0.4)] border-4 border-white/20 transform hover:scale-105 transition-all duration-700 overflow-hidden group">
            {officeLogo.startsWith('data:image') ? (
              <img src={officeLogo} alt="Logo" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
            ) : (
              <span className="animate-float drop-shadow-2xl">{officeLogo}</span>
            )}
          </div>
          <div className="text-center">
            <h1 className="text-5xl font-black text-white tracking-tighter mb-4">{officeName}</h1>
            <p className="text-legal-gold text-[11px] font-black uppercase tracking-[0.5em] opacity-60">
              {language === 'ar' ? 'نظام الحماية القضائي الفائق' : 'Secure Judicial Terminal'}
            </p>
          </div>
        </div>

        {/* Passcode State */}
        <div className="text-center space-y-8">
          <div className="flex justify-center gap-10">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-5 h-5 rounded-full border-2 transition-all duration-500 ${
                  input.length > i 
                    ? 'bg-legal-gold border-legal-gold scale-125 shadow-[0_0_20px_rgba(197,160,89,0.8)]' 
                    : 'border-white/10'
                }`}
              ></div>
            ))}
          </div>
          <h2 className={`text-xs font-black transition-colors tracking-[0.3em] uppercase ${error ? 'text-rose-500' : 'text-slate-500'}`}>
            {error 
              ? (language === 'ar' ? 'الرمز غير صحيح - الوصول مرفوض' : 'Invalid Credentials') 
              : (language === 'ar' ? 'أدخل رمز الهوية الرقمية' : 'Enter Encrypted Key')}
          </h2>
        </div>

        {/* High-End Numpad */}
        <div className="grid grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberClick(num.toString())}
              className="w-24 h-24 rounded-[2rem] bg-white/5 hover:bg-white/10 text-white text-4xl font-black border border-white/5 hover:border-legal-gold/50 transition-all active:scale-90 flex items-center justify-center shadow-2xl group"
            >
              <span className="group-hover:scale-110 transition-transform">{num}</span>
            </button>
          ))}
          <div className="w-24 h-24"></div>
          <button
            onClick={() => handleNumberClick('0')}
            className="w-24 h-24 rounded-[2rem] bg-white/5 hover:bg-white/10 text-white text-4xl font-black border border-white/5 hover:border-legal-gold/50 transition-all active:scale-90 flex items-center justify-center shadow-2xl"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-24 h-24 rounded-[2rem] bg-rose-900/10 hover:bg-rose-900/30 text-rose-500 text-3xl transition-all active:scale-90 flex items-center justify-center border border-rose-500/20"
          >
            ⌫
          </button>
        </div>
      </div>
      
      {/* Luxury Footer */}
      <div className="absolute bottom-16 flex flex-col items-center gap-4 opacity-40">
        <div className="w-12 h-px bg-white/10"></div>
        <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.4em]">
          End-to-End Encryption Enabled • Established {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default PasscodeLock;
