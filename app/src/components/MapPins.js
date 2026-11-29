import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export function EventPin({ event, onPress, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(event)}
      style={[styles.pinWrap, style]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <View
        style={[
          styles.eventPin,
          { backgroundColor: event.color },
          event.mine && { borderColor: colors.gold, borderWidth: 3 },
        ]}
      >
        <Ionicons name={event.icon} size={17} color="#fff" />
      </View>
      <View style={[styles.pinPointer, { borderTopColor: event.color }]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  eventPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  pinPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
});
