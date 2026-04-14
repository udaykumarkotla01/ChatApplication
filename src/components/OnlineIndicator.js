import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

const OnlineIndicator = ({ isOnline, size = 'medium' }) => {
  const sizeMap = {
    small: { container: 8, dot: 6 },
    medium: { container: 12, dot: 8 },
    large: { container: 16, dot: 12 },
  };

  const dimensions = sizeMap[size] || sizeMap.medium;
  const color = isOnline ? COLORS.success : COLORS.textMuted;

  return (
    <View
      style={[
        styles.container,
        {
          width: dimensions.container,
          height: dimensions.container,
          backgroundColor: isOnline ? COLORS.surface : 'transparent',
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            width: dimensions.dot,
            height: dimensions.dot,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    borderRadius: 9999,
  },
});

export default OnlineIndicator;
