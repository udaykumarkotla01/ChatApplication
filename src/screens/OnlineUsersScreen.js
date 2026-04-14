import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import { UserListItem, EmptyState, OnlineIndicator } from '../components';
import { COLORS, SPACING, FONTS, BORDER_RADIUS } from '../constants/theme';

const OnlineUsersScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { onlineUsers, connected } = useWebSocket();

  const handleUserPress = useCallback((selectedUser) => {
    navigation.navigate('Chat', { user: selectedUser });
  }, [navigation]);

  const handleLogout = useCallback(() => {
    logout();
  }, [logout]);

  const renderItem = useCallback(({ item }) => (
    <UserListItem user={item} onPress={handleUserPress} />
  ), [handleUserPress]);

  const keyExtractor = useCallback((item) => item.id || item.username, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.userInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.userDetails}>
          <Text style={styles.username}>{user?.displayName || 'User'}</Text>
          <View style={styles.connectionStatus}>
            <OnlineIndicator isOnline={connected} size="small" />
            <Text style={styles.connectionText}>
              {connected ? 'Connected' : 'Connecting...'}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {renderHeader()}

      {!connected && (
        <View style={styles.reconnectBanner}>
          <ActivityIndicator size="small" color={COLORS.warning} />
          <Text style={styles.reconnectText}>Reconnecting...</Text>
        </View>
      )}

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Online Users</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{onlineUsers.length}</Text>
        </View>
      </View>

      {onlineUsers.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No one online"
          subtitle="Wait for other users to join the chat"
        />
      ) : (
        <FlatList
          data={onlineUsers}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    color: COLORS.surface,
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.semibold,
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.text,
    marginBottom: 2,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionText: {
    fontSize: FONTS.size.sm,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
  },
  logoutButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.borderLight,
  },
  logoutText: {
    fontSize: FONTS.size.sm,
    color: COLORS.textSecondary,
    fontWeight: FONTS.weight.medium,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  listTitle: {
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.text,
  },
  countBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    minWidth: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  countText: {
    color: COLORS.surface,
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.semibold,
  },
  listContent: {
    paddingVertical: SPACING.xs,
  },
  reconnectBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.warning + '20', // 20% opacity
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  reconnectText: {
    fontSize: FONTS.size.sm,
    color: COLORS.warning,
    fontWeight: FONTS.weight.medium,
  },
});

export default OnlineUsersScreen;
