import { PreviewSnapshot } from '../types/preview';

const GLOBAL_KEY = '__LiteDrawPreviewSnapshot__';

const getGlobalStore = (): Record<string, any> => {
  if (!(globalThis as any)[GLOBAL_KEY]) {
    (globalThis as any)[GLOBAL_KEY] = {};
  }
  return (globalThis as any)[GLOBAL_KEY];
};

export const savePreviewSnapshot = async (snapshot: PreviewSnapshot): Promise<boolean> => {
  try {
    const store = getGlobalStore();
    store.snapshot = snapshot;
    store.timestamp = snapshot.timestamp;
    return true;
  } catch (error) {
    console.warn('保存预览快照失败', error);
    return false;
  }
};

export const loadPreviewSnapshot = async (): Promise<PreviewSnapshot | null> => {
  try {
    const store = getGlobalStore();
    if (!store.snapshot) {
      return null;
    }
    return store.snapshot as PreviewSnapshot;
  } catch (error) {
    console.warn('加载预览快照失败', error);
    return null;
  }
};

export const clearPreviewSnapshot = async (): Promise<void> => {
  try {
    const store = getGlobalStore();
    store.snapshot = null;
    store.timestamp = Date.now();
  } catch (error) {
    console.warn('清理预览快照失败', error);
  }
};
