import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';
import Notice from '../../components/Notice';

export const PENDING_TEXT =
  'Recuperação de senha ainda não existe na API. Esta tela é apenas a interface: nenhum e-mail é enviado e o código não é verificado.';

export function Steps({ current }: { current: 1 | 2 | 3 }) {
  const labels = ['E-mail', 'Código', 'Nova senha'];
  return (
    <View style={s.row}>
      {labels.map((l, i) => {
        const n = i + 1;
        const done = n < current;
        const on = n <= current;
        return (
          <React.Fragment key={l}>
            {i > 0 ? <View style={[s.line, on && { backgroundColor: colors.primary }]} /> : null}
            <View style={{ alignItems: 'center', width: 64 }}>
              <View style={[s.dot, on && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                {done ? <Ionicons name="checkmark" size={14} color="#fff" /> : <Text style={[s.n, on && { color: '#fff' }]}>{n}</Text>}
              </View>
              <Text style={s.l}>{l}</Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export const PendingNotice = () => <Notice text={PENDING_TEXT} />;

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 20 },
  line: { height: 2, width: 40, backgroundColor: colors.border, marginTop: 13 },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  n: { fontSize: 12, color: colors.muted, fontWeight: '700' },
  l: { fontSize: 10.5, color: colors.muted, marginTop: 4 },
});
