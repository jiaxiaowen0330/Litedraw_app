import React, { createContext, useContext, ReactNode } from 'react';

interface AppConfig {
  // Reserved for future app-wide configuration
}

const AppConfigContext = createContext<AppConfig | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
}

export const AppConfigProvider: React.FC<AppConfigProviderProps> = ({
  children,
}) => {
  return (
    <AppConfigContext.Provider value={{}}>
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
