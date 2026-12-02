import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import Button from '../components/Button';
import Header from '../components/Header';
import Input from '../components/Input';
import { passwordIssues } from '../utils/format';
import { updateAccountPassword } from '../services/auth';
import { getErrorMessage } from '../services/api';

export default function ChangePasswordScreen() {
  const nav = useNavigation<any>();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [conf, setConf] = useState('');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const e: Record<string, string> = {};
    if (!atual) e.atual = 'Informe a senha atual.';
    const iss = passwordIssues(nova);
    if (iss.length) e.nova = 'A senha precisa ter ' + iss.join(', ') + '.';
    if (nova && nova === atual) e.nova = 'Escolha uma senha diferente da atual.';
    if (conf !== nova) e.conf = 'As senhas não coincidem.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await updateAccountPassword(atual, nova);
      Alert.alert('Senha atualizada', 'Sua senha foi alterada com sucesso.', [
        { text: 'OK', onPress: () => nav.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Não foi possível alterar a senha', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Alterar senha" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Input label="Senha atual" icon="lock-closed-outline" value={atual} onChangeText={setAtual} secure error={errs.atual} />
        <Input label="Nova senha" icon="lock-closed-outline" placeholder="Mínimo de 8 caracteres, 1 maiúscula e 1 número" value={nova} onChangeText={setNova} secure error={errs.nova} />
        <Input label="Confirme a nova senha" icon="lock-closed-outline" value={conf} onChangeText={setConf} secure error={errs.conf} />
        <Button title="Salvar nova senha" onPress={save} loading={busy} />
      </ScrollView>
    </View>
  );
}
