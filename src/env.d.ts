interface Window {
  theme?: {
    themeValue: string;
    skinValue: string;
    setPreference: () => void;
    setSkinPreference: () => void;
    reflectPreference: () => void;
    getTheme: () => string;
    setTheme: (val: string) => void;
    getSkin: () => string;
    setSkin: (val: string) => void;
  };
}
