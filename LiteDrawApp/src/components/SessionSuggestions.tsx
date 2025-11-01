import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSessionStore } from '../store/useSessionStore';
import { SessionListItem } from '../types/session';

interface SessionSuggestionsProps {
  onSelectSuggestion: (prompt: string, sessionId: string) => void;
  visible: boolean;
}

/**
 * 会话建议泡泡组件
 * 纵向排列，从下往上显示最多3行
 * 只在离线模式下显示收藏的会话
 */
const SessionSuggestions: React.FC<SessionSuggestionsProps> = ({
  onSelectSuggestion,
  visible,
}) => {
  const [suggestions, setSuggestions] = useState<SessionListItem[]>([]);
  const { getFavoriteSessions } = useSessionStore();

  useEffect(() => {
    if (visible) {
      const favorites = getFavoriteSessions();
      // 最多显示3个
      setSuggestions(favorites.slice(0, 3));
    } else {
      setSuggestions([]);
    }
  }, [visible]);

  if (!visible || suggestions.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {suggestions.map((session, index) => (
        <TouchableOpacity
          key={session.sessionId}
          style={[
            styles.suggestionBubble,
            { marginBottom: index < suggestions.length - 1 ? 8 : 0 },
          ]}
          onPress={() => onSelectSuggestion(session.title, session.sessionId)}
          activeOpacity={0.7}
        >
          <Text style={styles.suggestionText} numberOfLines={1}>
            {session.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'column-reverse', // 从下往上排列
  },
  suggestionBubble: {
    backgroundColor: '#F0ECFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#7667FA',
    alignSelf: 'flex-start',
    maxWidth: '80%',
  },
  suggestionText: {
    fontSize: 14,
    color: '#5746D6',
    fontWeight: '500',
  },
});

export default SessionSuggestions;

