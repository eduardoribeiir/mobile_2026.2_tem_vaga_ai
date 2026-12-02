import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius } from '../../theme';
import Button from '../../components/Button';
import Header from '../../components/Header';
import { PendingNotice, Steps } from './ForgotShared';

export default function ForgotCodeScreen() {
  const nav = useNavigation<any>();
  const { email } = useRoute<any>().params as { email: string };
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const ref = useRef<TextInput>(null);

  const next = () => {
    if (code.length !== 6) return setErr('Digite os 6 números do código.');
    setErr('');
    nav.navigate('ForgotNewPassword', { email });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Confirmar código" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Steps current={2} />
        <Text style={s.kicker}>CÓDIGO</Text>
        <Text style={s.title}>Digite o código</Text>
        <Text style={s.sub}>Informe os seis números para <Text style={{ fontWeight: '700', color: colors.text }}>{email}</Text>.</Text>
        <PendingNotice />
        <Pressable onPress={() => ref.current?.focus()} style={s.boxes}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={[s.box, i === code.length && { borderColor: colors.primary }]}>
              <Text style={s.digit}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </Pressable>
        <TextInput ref={ref} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} style={s.hidden} autoFocus />
        {err ? <Text style={s.err}>{err}</Text> : null}
        <Button title="Confirmar código" onPress={next} style={{ marginTop: 20 }} />
        <Text style={s.small}>Não recebeu? <Text style={{ fontWeight: '700', color: colors.muted }}>Reenvio indisponível (pendente na API)</Text></Text>
        <TouchableOpacity onPress={() => nav.goBack()} style={{ alignSelf: 'center', marginTop: 14 }}>
          <Text style={{ fontWeight: '700', color: colors.primary }}>Alterar e-mail</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { textAlign: 'center', fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  title: { textAlign: 'center', fontSize: 24, color: colors.text, marginTop: 4 },
  sub: { textAlign: 'center', fontSize: 13, color: colors.muted, marginVertical: 10, marginBottom: 16 },
  boxes: { flexDirection: 'row', justifyContent: 'space-between' },
  box: { width: 48, height: 56, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 22, fontWeight: '700', color: colors.text },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
  err: { color: colors.danger, fontSize: 12, marginTop: 8 },
  small: { textAlign: 'center', fontSize: 12.5, color: colors.muted, marginTop: 18 },
});
