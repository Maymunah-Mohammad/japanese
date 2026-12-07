import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type UserGender = 'male' | 'female';

interface GenderContextValue {
  gender: UserGender;
  setGender: (g: UserGender) => void;
  /** Returns femaleForm when gender === 'female', otherwise maleForm */
  g: (femaleForm: string, maleForm: string) => string;
}

const STORAGE_KEY = 'sumi_user_gender';

const GenderContext = createContext<GenderContextValue>({
  gender: 'female',
  setGender: () => {},
  g: (f) => f,
});

export const GenderProvider: React.FC<{
  userGender?: UserGender | null;
  children: React.ReactNode;
}> = ({ userGender, children }) => {
  const [gender, setGenderState] = useState<UserGender>(() => {
    if (userGender === 'male' || userGender === 'female') return userGender;
    const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return saved === 'male' ? 'male' : 'female';
  });

  useEffect(() => {
    if (userGender === 'male' || userGender === 'female') {
      setGenderState(userGender);
      localStorage.setItem(STORAGE_KEY, userGender);
    }
  }, [userGender]);

  const setGender = (next: UserGender) => {
    setGenderState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  const value = useMemo<GenderContextValue>(
    () => ({
      gender,
      setGender,
      g: (femaleForm: string, maleForm: string) => (gender === 'male' ? maleForm : femaleForm),
    }),
    [gender]
  );

  return <GenderContext.Provider value={value}>{children}</GenderContext.Provider>;
};

export function useGender(): GenderContextValue {
  return useContext(GenderContext);
}

/** Adapts feminine imperative verbs in static curriculum tips when user selects male (هو) */
export function adaptCurricularText(text: string, gender: UserGender): string {
  if (gender === 'female') return text;
  return text
    .replace(/ابدئي/g, 'ابدأ')
    .replace(/اكتبي/g, 'اكتب')
    .replace(/انتبهي/g, 'انتبه')
    .replace(/تدرّبي/g, 'تدرّب')
    .replace(/ركزي/g, 'ركز')
    .replace(/ركّزي/g, 'ركّز')
    .replace(/انظري/g, 'انظر')
    .replace(/ابحثي/g, 'ابحث')
    .replace(/قارني/g, 'قارن')
    .replace(/انزلي/g, 'انزل')
    .replace(/التفي/g, 'التف')
    .replace(/أضيفي/g, 'أضف')
    .replace(/تنسي/g, 'تنسَ');
}
