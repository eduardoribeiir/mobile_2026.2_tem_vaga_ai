import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

/** Aviso de integração pendente / informação. */
export default function Notice({ text, tone = 'warn' }: { text: string; tone?: 'warn' | 'info' }) {
  const warn = tone === 'warn';
  return (
    <View style={[s.box, { backgroundColor: warn ? colors.warnBg : colors.sand }]}>
      <Ionicons name={warn ? 'construct-outline' : 'information-circle-outline'} size={18} color={warn ? colors.warn : colors.primary} />
      <Text style={[s.txt, { color: warn ? colors.warn : colors.primary }]}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  box: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: radius.md, marginBottom: 14, alignItems: 'flex-start' },
  txt: { flex: 1, fontSize: 12.5, lineHeight: 17 },
});
