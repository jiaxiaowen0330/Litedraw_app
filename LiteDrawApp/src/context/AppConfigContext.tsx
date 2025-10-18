import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppConfig {
  demoMode: boolean;
  setDemoMode: (value: boolean) => void;
}

const AppConfigContext = createContext<AppConfig | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
  defaultDemoMode?: boolean;
}

export const AppConfigProvider: React.FC<AppConfigProviderProps> = ({
  children,
  defaultDemoMode = true,
}) => {
  const [demoMode, setDemoMode] = useState(defaultDemoMode);

  return (
    <AppConfigContext.Provider value={{ demoMode, setDemoMode }}>
      {children}
    </AppConfigContext.Provider>
  );
};

export const useAppConfig = (): AppConfig => {
  const context = useContext(AppConfigContext);

  if (!context) {
    throw new Error('useAppConfig must be used within an AppConfigProvider');
  }

  return context;
};
