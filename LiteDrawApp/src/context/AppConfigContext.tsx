import React, { createContext, useContext, useState, ReactNode } from 'react';
import { SessionRecord } from '../types/session';

interface AppConfig {
  offlineMode: boolean;
  setOfflineMode: (value: boolean) => void;
  currentPlaybackSession: SessionRecord | null;
  setPlaybackSession: (session: SessionRecord | null) => void;
}

const AppConfigContext = createContext<AppConfig | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
}

export const AppConfigProvider: React.FC<AppConfigProviderProps> = ({
  children,
}) => {
  const [offlineMode, setOfflineMode] = useState(false);
  const [currentPlaybackSession, setPlaybackSession] = useState<SessionRecord | null>(null);

  return (
    <AppConfigContext.Provider 
      value={{ 
        offlineMode, 
        setOfflineMode,
        currentPlaybackSession,
        setPlaybackSession,
      }}
    >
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
