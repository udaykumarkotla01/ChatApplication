import React, {
  useRef,
  useCallback,
  useEffect,
  useState,
  useLayoutEffect,
} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import {
  ChatBubble,
  ChatInput,
  TypingIndicator,
  EmptyState,
  OnlineIndicator,
} from '../components';
import { COLORS, SPACING, FONTS, BORDER_RADIUS } from '../constants/theme';

const ChatScreen = ({ route, navigation }) => {
  const { user: currentUser } = useAuth();
  const { onlineUsers, sendMessage, sendTyping, getMessagesForUser } = useWebSocket();

  const chatPartner = route.params?.user;
  const flatListRef = useRef(null);
  const messages = chatPartner ? getMessagesForUser(chatPartner.username) : [];

  const isUserOnline = chatPartner ? onlineUsers.some(
    (u) => u.username === chatPartner.username
  ) : false;

  const isPartnerTyping = chatPartner ? onlineUsers.some(
    (u) => u.username === chatPartner.username && u.isTyping
  ) : false;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={styles.headerContainer}>
          {chatPartner ? (
            <>
              <View style={styles.headerAvatar}>
                <Text style={styles.headerAvatarText}>
                  {chatPartner.displayName?.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.headerName} numberOfLines={1}>
                  {chatPartner.displayName}
                </Text>
                <View style={styles.headerStatus}>
                  <OnlineIndicator isOnline={isUserOnline} size="small" />
                  <Text style={styles.headerStatusText}>
                    {isUserOnline ? 'Online' : 'Offline'}
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.headerName}>Chat</Text>
          )}
        </View>
      ),
      headerBackTitle: 'Back',
    });
  }, [navigation, chatPartner, isUserOnline]);

  const handleSend = useCallback(
    (content) => {
      if (chatPartner) {
        sendMessage(chatPartner.username, content);
      }
    },
    [sendMessage, chatPartner]
  );

  const handleTyping = useCallback(
    (typing) => {
      if (chatPartner) {
        sendTyping(chatPartner.username, typing);
      }
    },
    [sendTyping, chatPartner]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <ChatBubble
        message={item}
        isOwn={item.from === currentUser?.username}
      />
    ),
    [currentUser?.username]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  // Web-compatible layout
  const isWeb = Platform.OS === 'web';

  const renderContent = () => (
    <>
      <View style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <EmptyState
            icon="💭"
            title={chatPartner ? `Start chatting with ${chatPartner.displayName}` : 'Select a user to chat'}
            subtitle="Send a message to begin the conversation"
          />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }}
          />
        )}
      </View>

      {chatPartner && isPartnerTyping && (
        <TypingIndicator username={chatPartner.displayName} />
      )}

      <ChatInput onSend={handleSend} onTyping={handleTyping} />
    </>
  );

  if (isWeb) {
    return (
      <View style={styles.container}>
        {renderContent()}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {renderContent()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messagesContainer: {
    flex: 1,
  },
  listContent: {
    paddingVertical: SPACING.sm,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  headerAvatarText: {
    color: COLORS.surface,
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.semibold,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.text,
  },
  headerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerStatusText: {
    fontSize: FONTS.size.xs,
    color: COLORS.textMuted,
    marginLeft: SPACING.xs,
  },
});

export default ChatScreen;
