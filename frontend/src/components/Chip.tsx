import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

export default function Chip({ label, selected, onPress, checkbox }: { label: string; selected?: boolean; onPress?: () => void; checkbox?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole={checkbox ? 'checkbox' : 'button'} accessibilityState={checkbox ? { checked: !!selected } : { selected: !!selected }} style={[s.chip, selected && s.on]}>
      {selected ? <Ionicons name="checkmark" size={14} color={colors.primary} style={{ marginRight: 4 }} /> : null}
      <Text style={[s.txt, selected && { color: colors.primary, fontWeight: '700' }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9, marginRight: 8, marginBottom: 8,
    borderRadius: radius.md, borderWidth: 1.2, borderColor: colors.border, backgroundColor: '#fff',
  },
  on: { backgroundColor: colors.sand, borderColor: colors.sandDark },
  txt: { fontSize: 13.5, color: colors.text },
});
