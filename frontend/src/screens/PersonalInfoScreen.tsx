import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import Button from '../components/Button';
import Header from '../components/Header';
import Input from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { isEmail, isTelefone } from '../utils/format';
import { getErrorMessage } from '../services/api';

export default function PersonalInfoScreen() {
  const nav = useNavigation<any>();
  const { perfil, updatePerfil } = useAuth();
  const [nome, setNome] = useState(perfil?.nome ?? '');
  const [email, setEmail] = useState(perfil?.email ?? '');
  const [tel, setTel] = useState(perfil?.telefone ?? '');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const e: Record<string, string> = {};
    if (nome.trim().length < 3) e.nome = 'Informe seu nome completo.';
    if (!isEmail(email)) e.email = 'Informe um e-mail válido.';
    if (!isTelefone(tel)) e.tel = 'Informe o telefone com DDD (10 ou 11 dígitos).';
    setErrs(e);
    if (Object.keys(e).length) return;
    if (!perfil) return;
    setBusy(true);
    try {
      await updatePerfil({
        ...perfil,
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        telefone: tel.trim() || undefined,
      });
      Alert.alert('Salvo', 'Informações atualizadas na sua conta.', [{ text: 'OK', onPress: () => nav.goBack() }]);
    } catch (error) {
      Alert.alert('Não foi possível salvar', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Informações pessoais" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Input label="Nome completo" icon="person-outline" value={nome} onChangeText={setNome} autoCapitalize="words" error={errs.nome} />
        <Input label="E-mail" icon="mail-outline" value={email} onChangeText={setEmail} keyboardType="email-address" error={errs.email} />
        <Input label="Telefone / WhatsApp dos anúncios" icon="call-outline" placeholder="(88) 99999-9999" value={tel} onChangeText={setTel} keyboardType="phone-pad" error={errs.tel} />
        <Button title="Salvar alterações" onPress={save} loading={busy} />
      </ScrollView>
    </View>
  );
}
