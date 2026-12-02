import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';
import Button from '../../components/Button';
import Header from '../../components/Header';
import Input from '../../components/Input';
import { PendingNotice, Steps } from './ForgotShared';
import { passwordIssues } from '../../utils/format';

export default function ForgotNewPasswordScreen() {
  const nav = useNavigation<any>();
  const [senha, setSenha] = useState('');
  const [conf, setConf] = useState('');
  const [err, setErr] = useState('');
  const issues = passwordIssues(senha);

  const save = () => {
    if (issues.length) return setErr('A senha precisa ter ' + issues.join(', ') + '.');
    if (senha !== conf) return setErr('As senhas não coincidem.');
    setErr('');
    Alert.alert('Integração pendente', 'A senha NÃO foi alterada: a API ainda não possui endpoint de recuperação de senha.', [
      { text: 'Voltar ao login', onPress: () => nav.navigate('Login') },
    ]);
  };

  const req = (ok: boolean, t: string) => (
    <View style={s.req}>
      <Ionicons name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={14} color={ok ? colors.success : colors.muted} />
      <Text style={[s.reqT, ok && { color: colors.success }]}>{t}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Nova senha" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Steps current={3} />
        <Text style={s.kicker}>ÚLTIMA ETAPA</Text>
        <Text style={s.title}>Crie uma nova senha</Text>
        <Text style={s.sub}>Escolha uma senha diferente da anterior para manter sua conta protegida.</Text>
        <PendingNotice />
        <Input label="Nova senha" icon="lock-closed-outline" placeholder="Mínimo de 8 caracteres" value={senha} onChangeText={setSenha} secure />
        <Input label="Confirme a nova senha" icon="lock-closed-outline" placeholder="Digite novamente" value={conf} onChangeText={setConf} secure error={err} />
        <View style={s.reqs}>
          {req(senha.length >= 8, '8 caracteres')}
          {req(/[A-Z]/.test(senha), '1 letra maiúscula')}
          {req(/\d/.test(senha), '1 número')}
        </View>
        <Button title="Salvar nova senha" onPress={save} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { textAlign: 'center', fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  title: { textAlign: 'center', fontSize: 24, color: colors.text, marginTop: 4 },
  sub: { textAlign: 'center', fontSize: 13, color: colors.muted, marginVertical: 10, marginBottom: 16 },
  reqs: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 20 },
  req: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reqT: { fontSize: 12, color: colors.muted },
});
