import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { useSessionStore } from '../store/useSessionStore';
import { SessionListItem } from '../types/session';
import SessionCard from './SessionCard';

interface SessionDrawerProps {
  visible: boolean;
  onClose: () => void;
  onSelectSession: (sessionId: string) => void;
}

/**
 * 会话历史侧边栏组件
 * 显示所有历史记录，支持搜索、筛选和管理
 */
const SessionDrawer: React.FC<SessionDrawerProps> = ({
  visible,
  onClose,
  onSelectSession,
}) => {
  const { 
    sessions, 
    toggleFavorite, 
    deleteSession,
    clearAllSessions,
    loadSessions,
    initialize,
    isInitialized,
  } = useSessionStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  // 初始化
  useEffect(() => {
    if (visible && !isInitialized) {
      initialize();
    }
  }, [visible, isInitialized]);

  // 刷新列表
  useEffect(() => {
    if (visible) {
      loadSessions();
    }
  }, [visible]);

  // 过滤和搜索
  const filteredSessions = sessions.filter((session) => {
    // 应用过滤器
    if (filter === 'favorites' && !session.isFavorite) {
      return false;
    }

    // 应用搜索
    if (searchQuery) {
      return session.title.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });

  const handleSelectSession = (sessionId: string) => {
    onSelectSession(sessionId);
    onClose();
  };

  const handleToggleFavorite = async (sessionId: string) => {
    await toggleFavorite(sessionId);
  };

  const handleDeleteSession = (sessionId: string) => {
    Alert.alert(
      '删除会话',
      '确定要删除这个会话吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            await deleteSession(sessionId);
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      '清空所有会话',
      '确定要删除所有历史记录吗？此操作无法撤销。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清空',
          style: 'destructive',
          onPress: async () => {
            await clearAllSessions();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.drawer}>
          {/* 头部 */}
          <View style={styles.header}>
            <Text style={styles.title}>历史记录</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* 搜索栏 */}
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="搜索会话..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* 过滤器 */}
          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'all' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('all')}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'all' && styles.filterTextActive,
                ]}
              >
                全部 ({sessions.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'favorites' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('favorites')}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'favorites' && styles.filterTextActive,
                ]}
              >
                收藏 ({sessions.filter(s => s.isFavorite).length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* 会话列表 */}
          <ScrollView
            style={styles.sessionList}
            contentContainerStyle={styles.sessionListContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredSessions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  {filter === 'favorites' ? '暂无收藏的会话' : '暂无历史记录'}
                </Text>
              </View>
            ) : (
              filteredSessions.map((session) => (
                <SessionCard
                  key={session.sessionId}
                  session={session}
                  onPress={() => handleSelectSession(session.sessionId)}
                  onToggleFavorite={() => handleToggleFavorite(session.sessionId)}
                />
              ))
            )}
          </ScrollView>

          {/* 底部操作 */}
          {sessions.length > 0 && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearAll}
              >
                <Text style={styles.clearButtonText}>清空所有</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  drawer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    marginLeft: 60,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    fontSize: 24,
    color: '#6B7280',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1F2937',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterButtonActive: {
    backgroundColor: '#7667FA',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  sessionList: {
    flex: 1,
  },
  sessionListContent: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  clearButton: {
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DC2626',
  },
});

export default SessionDrawer;

