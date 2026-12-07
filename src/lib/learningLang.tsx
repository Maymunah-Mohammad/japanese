import React, { createContext, useContext, useMemo, useState } from 'react';
import type { LearningLang } from '../data/kanaData';

interface LearningLangContextValue {
  learningLang: LearningLang;
  setLearningLang: (next: LearningLang) => void;
}

const STORAGE_KEY = 'sumi_learning_lang';

const LearningLangContext = createContext<LearningLangContextValue>({
  learningLang: 'ja',
  setLearningLang: () => {},
});

export const LearningLangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [learningLang, setLearningLangState] = useState<LearningLang>(() => {
    if (typeof window === 'undefined') return 'ja';
    const param = new URLSearchParams(window.location.search).get('course');
    if (param === 'ja' || param === 'ko' || param === 'zh') return param;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ja' || saved === 'ko' || saved === 'zh') return saved;
    return 'ja';
  });

  const setLearningLang = (next: LearningLang) => {
    setLearningLangState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, next);
    }
  };

  const value = useMemo(
    () => ({ learningLang, setLearningLang }),
    [learningLang]
  );

  return (
    <LearningLangContext.Provider value={value}>{children}</LearningLangContext.Provider>
  );
};

export function useLearningLang(): LearningLangContextValue {
  return useContext(LearningLangContext);
}
