import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

export interface SheetOption {
  label: string;
  onPress: () => void;
  danger?: boolean;
}

export default function ActionSheet({ visible, title, options, onClose }: {
  visible: boolean; title?: string; options: SheetOption[]; onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet}>
          {title ? <Text style={s.title}>{title}</Text> : null}
          {options.map((o) => (
            <Pressable key={o.label} style={s.opt} onPress={() => { onClose(); o.onPress(); }}>
              <Text style={[s.optTxt, o.danger && { color: colors.danger }]}>{o.label}</Text>
            </Pressable>
          ))}
          <Pressable style={s.opt} onPress={onClose}>
            <Text style={[s.optTxt, { color: colors.muted }]}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,15,10,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 12, paddingBottom: 28 },
  title: { fontSize: 14, fontWeight: '700', color: colors.muted, textAlign: 'center', padding: 12 },
  opt: { paddingVertical: 15, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border },
  optTxt: { fontSize: 16, color: colors.text, fontWeight: '600' },
});
