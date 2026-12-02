import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme';
import Button from '../../components/Button';
import Header from '../../components/Header';
import Input from '../../components/Input';
import { PendingNotice, Steps } from './ForgotShared';
import { isEmail } from '../../utils/format';

export default function ForgotEmailScreen() {
  const nav = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const next = () => {
    if (!isEmail(email)) return setErr('Informe um e-mail válido.');
    setErr('');
    nav.navigate('ForgotCode', { email: email.trim() });
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Recuperar senha" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Steps current={1} />
        <Text style={s.kicker}>RECUPERAÇÃO DE ACESSO</Text>
        <Text style={s.title}>Esqueceu sua senha?</Text>
        <Text style={s.sub}>Informe o e-mail usado no cadastro. Enviaremos um código de seis dígitos para confirmar que é você.</Text>
        <PendingNotice />
        <Input label="E-mail cadastrado" icon="mail-outline" placeholder="voce@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" error={err} />
        <Button title="Enviar código" onPress={next} />
        <TouchableOpacity onPress={() => nav.navigate('Login')} style={{ alignSelf: 'center', marginTop: 18 }}>
          <Text style={{ fontWeight: '700', color: colors.primary }}>← Voltar para o login</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { textAlign: 'center', fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  title: { textAlign: 'center', fontSize: 24, color: colors.text, marginTop: 4 },
  sub: { textAlign: 'center', fontSize: 13, color: colors.muted, marginVertical: 10, marginBottom: 16, lineHeight: 19 },
});
