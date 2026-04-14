import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatTime } from '../utils/dateUtils';
import { COLORS, SPACING, FONTS, BORDER_RADIUS } from '../constants/theme';

const ChatBubble = ({ message, isOwn }) => {
  const formattedTime = formatTime(message.timestamp);

  return (
    <View
      style={[
        styles.container,
        isOwn ? styles.ownContainer : styles.otherContainer,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isOwn ? styles.ownBubble : styles.otherBubble,
        ]}
      >
        <Text
          style={[
            styles.content,
            isOwn ? styles.ownContent : styles.otherContent,
          ]}
        >
          {message.content}
        </Text>
        <Text
          style={[
            styles.timestamp,
            isOwn ? styles.ownTimestamp : styles.otherTimestamp,
          ]}
        >
          {formattedTime}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    flexDirection: 'row',
  },
  ownContainer: {
    justifyContent: 'flex-end',
  },
  otherContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  ownBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  content: {
    fontSize: FONTS.size.md,
    lineHeight: 22,
    marginBottom: SPACING.xs,
  },
  ownContent: {
    color: COLORS.surface,
  },
  otherContent: {
    color: COLORS.text,
  },
  timestamp: {
    fontSize: FONTS.size.xs,
    alignSelf: 'flex-end',
  },
  ownTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherTimestamp: {
    color: COLORS.textMuted,
  },
});

export default ChatBubble;
