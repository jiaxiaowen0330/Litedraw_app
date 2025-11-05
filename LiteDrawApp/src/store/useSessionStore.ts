import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  SessionRecord, 
  SessionListItem, 
  PlaybackState,
  SessionStorageConfig,
  DEFAULT_STORAGE_CONFIG,
} from '../types/session';

const STORAGE_KEY_PREFIX = '@LiteDraw:sessions';
const STORAGE_KEY_LIST = `${STORAGE_KEY_PREFIX}:list`;
const STORAGE_KEY_CONFIG = `${STORAGE_KEY_PREFIX}:config`;

/**
 * SessionStore 状态接口
 */
interface SessionStoreState {
  // 内存中的会话列表（仅元数据）
  sessions: SessionListItem[];
  
  // 回放状态
  playbackState: PlaybackState;
  
  // 配置
  config: SessionStorageConfig;
  
  // 加载状态
  isLoading: boolean;
  isInitialized: boolean;
  
  // 方法
  initialize: () => Promise<void>;
  saveSession: (session: SessionRecord) => Promise<void>;
  loadSession: (sessionId: string) => Promise<SessionRecord | null>;
  loadSessions: () => Promise<void>;
  toggleFavorite: (sessionId: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  clearAllSessions: () => Promise<void>;
  
  // 回放相关
  startPlayback: (sessionId: string) => Promise<void>;
  stopPlayback: () => void;
  getCurrentSession: () => SessionRecord | null;
  
  // 工具方法
  getFavoriteSessions: () => SessionListItem[];
  getTotalStorageSize: () => Promise<number>;
}

/**
 * 创建 SessionStore
 */
export const useSessionStore = create<SessionStoreState>((set, get) => ({
  sessions: [],
  playbackState: {
    isPlayback: false,
    sessionId: null,
    currentStepIndex: 0,
    session: null,
  },
  config: DEFAULT_STORAGE_CONFIG,
  isLoading: false,
  isInitialized: false,

  /**
   * 初始化：加载会话列表
   */
  initialize: async () => {
    if (get().isInitialized) {
      return;
    }

    set({ isLoading: true });
    
    try {
      // 加载配置
      const configStr = await AsyncStorage.getItem(STORAGE_KEY_CONFIG);
      if (configStr) {
        const config = JSON.parse(configStr);
        set({ config: { ...DEFAULT_STORAGE_CONFIG, ...config } });
      }

      // 加载会话列表
      await get().loadSessions();
      
      set({ isInitialized: true });
    } catch (error) {
      console.error('Failed to initialize SessionStore:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * 保存会话
   */
  saveSession: async (session: SessionRecord) => {
    try {
      const { sessions, config } = get();
      
      // 生成标题（如果为空）
      if (!session.title) {
        session.title = session.initialPrompt.substring(0, 20) + (session.initialPrompt.length > 20 ? '...' : '');
      }

      // 保存完整会话数据
      const sessionKey = `${STORAGE_KEY_PREFIX}:${session.sessionId}`;
      await AsyncStorage.setItem(sessionKey, JSON.stringify(session));

      // 创建列表项
      const listItem: SessionListItem = {
        sessionId: session.sessionId,
        title: session.title,
        timestamp: session.timestamp,
        isFavorite: session.isFavorite,
        thumbnailUri: session.thumbnailUri,
        stepCount: session.steps.length,
      };

      // 更新会话列表
      const existingIndex = sessions.findIndex(s => s.sessionId === session.sessionId);
      let newSessions: SessionListItem[];
      
      if (existingIndex >= 0) {
        // 更新现有会话
        newSessions = [...sessions];
        newSessions[existingIndex] = listItem;
      } else {
        // 添加新会话
        newSessions = [listItem, ...sessions];
        
        // 检查是否超过限制
        if (newSessions.length > config.maxSessions) {
          // 删除最旧的非收藏会话
          const toDelete = newSessions
            .filter(s => !s.isFavorite)
            .sort((a, b) => a.timestamp - b.timestamp)
            .slice(0, newSessions.length - config.maxSessions);
          
          for (const item of toDelete) {
            await get().deleteSession(item.sessionId);
          }
          
          newSessions = newSessions.filter(s => !toDelete.includes(s));
        }
      }

      // 保存列表到存储
      await AsyncStorage.setItem(STORAGE_KEY_LIST, JSON.stringify(newSessions));
      
      set({ sessions: newSessions });
      
      console.log(`✅ Session saved: ${session.sessionId}`);
    } catch (error) {
      console.error('Failed to save session:', error);
      throw error;
    }
  },

  /**
   * 加载单个会话的完整数据
   */
  loadSession: async (sessionId: string) => {
    try {
      const sessionKey = `${STORAGE_KEY_PREFIX}:${sessionId}`;
      const sessionStr = await AsyncStorage.getItem(sessionKey);
      
      if (!sessionStr) {
        console.warn(`Session not found: ${sessionId}`);
        return null;
      }

      const session: SessionRecord = JSON.parse(sessionStr);
      return session;
    } catch (error) {
      console.error(`Failed to load session ${sessionId}:`, error);
      return null;
    }
  },

  /**
   * 加载会话列表（仅元数据）
   */
  loadSessions: async () => {
    try {
      const listStr = await AsyncStorage.getItem(STORAGE_KEY_LIST);
      
      if (!listStr) {
        set({ sessions: [] });
        return;
      }

      const sessions: SessionListItem[] = JSON.parse(listStr);
      
      // 按时间倒序排列
      sessions.sort((a, b) => b.timestamp - a.timestamp);
      
      set({ sessions });
      
      console.log(`✅ Loaded ${sessions.length} sessions`);
    } catch (error) {
      console.error('Failed to load sessions:', error);
      set({ sessions: [] });
    }
  },

  /**
   * 切换收藏状态
   */
  toggleFavorite: async (sessionId: string) => {
    try {
      const { sessions } = get();
      const session = await get().loadSession(sessionId);
      
      if (!session) {
        return;
      }

      // 更新会话
      session.isFavorite = !session.isFavorite;
      await get().saveSession(session);

      // 更新列表
      const newSessions = sessions.map(s =>
        s.sessionId === sessionId
          ? { ...s, isFavorite: session.isFavorite }
          : s
      );

      set({ sessions: newSessions });
      
      console.log(`✅ Toggled favorite for session: ${sessionId}`);
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  },

  /**
   * 删除会话
   */
  deleteSession: async (sessionId: string) => {
    try {
      const { sessions } = get();
      
      // 删除存储
      const sessionKey = `${STORAGE_KEY_PREFIX}:${sessionId}`;
      await AsyncStorage.removeItem(sessionKey);

      // 更新列表
      const newSessions = sessions.filter(s => s.sessionId !== sessionId);
      await AsyncStorage.setItem(STORAGE_KEY_LIST, JSON.stringify(newSessions));
      
      set({ sessions: newSessions });
      
      console.log(`✅ Deleted session: ${sessionId}`);
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  },

  /**
   * 清空所有会话
   */
  clearAllSessions: async () => {
    try {
      const { sessions } = get();
      
      // 删除所有会话
      for (const session of sessions) {
        const sessionKey = `${STORAGE_KEY_PREFIX}:${session.sessionId}`;
        await AsyncStorage.removeItem(sessionKey);
      }

      // 清空列表
      await AsyncStorage.removeItem(STORAGE_KEY_LIST);
      
      set({ sessions: [] });
      
      console.log('✅ Cleared all sessions');
    } catch (error) {
      console.error('Failed to clear sessions:', error);
    }
  },

  /**
   * 开始回放
   */
  startPlayback: async (sessionId: string) => {
    try {
      const session = await get().loadSession(sessionId);
      
      if (!session) {
        console.error(`Cannot start playback: session ${sessionId} not found`);
        return;
      }

      set({
        playbackState: {
          isPlayback: true,
          sessionId,
          currentStepIndex: 0,
          session,
        },
      });
      
      console.log(`✅ Started playback for session: ${sessionId}`);
    } catch (error) {
      console.error('Failed to start playback:', error);
    }
  },

  /**
   * 停止回放
   */
  stopPlayback: () => {
    set({
      playbackState: {
        isPlayback: false,
        sessionId: null,
        currentStepIndex: 0,
        session: null,
      },
    });
    
    console.log('✅ Stopped playback');
  },

  /**
   * 获取当前回放的会话
   */
  getCurrentSession: () => {
    return get().playbackState.session;
  },

  /**
   * 获取收藏的会话列表
   */
  getFavoriteSessions: () => {
    return get().sessions.filter(s => s.isFavorite);
  },

  /**
   * 计算总存储大小
   */
  getTotalStorageSize: async () => {
    try {
      const { sessions } = get();
      let totalSize = 0;
      
      for (const item of sessions) {
        const sessionKey = `${STORAGE_KEY_PREFIX}:${item.sessionId}`;
        const sessionStr = await AsyncStorage.getItem(sessionKey);
        if (sessionStr) {
          totalSize += sessionStr.length;
        }
      }
      
      return totalSize;
    } catch (error) {
      console.error('Failed to calculate storage size:', error);
      return 0;
    }
  },
}));

