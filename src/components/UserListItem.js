import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useWebSocket } from '../context/WebSocketContext';
import OnlineIndicator from './OnlineIndicator';
import { COLORS, SPACING, FONTS, SHADOWS, BORDER_RADIUS } from '../constants/theme';

const UserListItem = ({ user, onPress }) => {
  const { isUserTyping } = useWebSocket();
  const isTyping = isUserTyping(user.username);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(user)}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.displayName?.charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.indicatorContainer}>
          <OnlineIndicator isOnline={user.isOnline !== false} size="small" />
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.username} numberOfLines={1}>
          {user.displayName || user.username}
        </Text>
        <Text style={styles.status} numberOfLines={1}>
          {isTyping ? 'typing...' : user.isOnline !== false ? 'Online' : 'Offline'}
        </Text>
      </View>

      <View style={styles.chevron}>
        <Text style={styles.chevronText}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    ...SHADOWS.small,
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.surface,
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.semibold,
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  username: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.text,
    marginBottom: 2,
  },
  status: {
    fontSize: FONTS.size.sm,
    color: COLORS.textMuted,
  },
  chevron: {
    marginLeft: SPACING.sm,
  },
  chevronText: {
    fontSize: FONTS.size.xl,
    color: COLORS.textMuted,
    fontWeight: FONTS.weight.medium,
  },
});

export default UserListItem;
