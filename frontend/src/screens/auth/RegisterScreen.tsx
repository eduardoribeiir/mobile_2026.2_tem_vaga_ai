import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme';
import Button from '../../components/Button';
import Header from '../../components/Header';
import Input from '../../components/Input';
import Notice from '../../components/Notice';
import { useAuth } from '../../contexts/AuthContext';
import { isEmail, isTelefone, passwordIssues } from '../../utils/format';
import { getErrorMessage } from '../../services/api';

export default function RegisterScreen() {
  const nav = useNavigation<any>();
  const { register, authError } = useAuth();
  const [f, setF] = useState({ nome: '', email: '', telefone: '', senha: '', conf: '' });
  const [aceito, setAceito] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    const e: Record<string, string> = {};
    if (f.nome.trim().length < 3) e.nome = 'Informe seu nome completo.';
    if (!isEmail(f.email)) e.email = 'Informe um e-mail válido.';
    if (!isTelefone(f.telefone)) e.telefone = 'Informe o telefone com DDD (10 ou 11 dígitos).';
    const senhaIssues = passwordIssues(f.senha);
    if (senhaIssues.length) e.senha = `A senha precisa ter ${senhaIssues.join(', ')}.`;
    if (f.conf !== f.senha) e.conf = 'As senhas não coincidem.';
    if (!aceito) e.termos = 'Aceite os Termos de Uso e a Política de Privacidade.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await register(f.nome, f.email, f.senha, f.telefone);
    } catch (error) {
      Alert.alert('Não foi possível criar a conta', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Criar conta" back />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <View style={s.badge}><Ionicons name="person-outline" size={26} color={colors.primary} /></View>
          <Text style={s.kicker}>É RÁPIDO E GRATUITO</Text>
          <Text style={s.title}>Vamos criar seu perfil</Text>
          <Text style={s.sub}>Seus dados ajudam a tornar a comunidade mais segura para todos.</Text>
          {authError ? <Notice text={authError} /> : null}
          <Input label="Nome completo" icon="person-outline" placeholder="Como você quer ser chamado?" value={f.nome} onChangeText={set('nome')} autoCapitalize="words" error={errs.nome} />
          <Input label="E-mail universitário ou pessoal" icon="mail-outline" placeholder="voce@email.com" value={f.email} onChangeText={set('email')} keyboardType="email-address" error={errs.email} />
          <Input label="Telefone / WhatsApp para contato" icon="call-outline" placeholder="(88) 99999-9999" value={f.telefone} onChangeText={set('telefone')} keyboardType="phone-pad" error={errs.telefone} />
          <Text style={s.phoneHint}>Este número ficará visível nos seus anúncios.</Text>
          <Input label="Senha" icon="lock-closed-outline" placeholder="8 caracteres, 1 maiúscula e 1 número" value={f.senha} onChangeText={set('senha')} secure error={errs.senha} />
          <Input label="Confirme sua senha" icon="lock-closed-outline" placeholder="Digite a senha novamente" value={f.conf} onChangeText={set('conf')} secure error={errs.conf} />
          <Pressable style={s.terms} onPress={() => setAceito((a) => !a)}>
            <Ionicons name={aceito ? 'checkbox' : 'square-outline'} size={22} color={colors.primary} />
            <Text style={s.termsTxt}>Li e aceito os <Text style={s.b}>Termos de Uso</Text> e a <Text style={s.b}>Política de Privacidade</Text>.</Text>
          </Pressable>
          {errs.termos ? <Text style={s.err}>{errs.termos}</Text> : null}
          <Button title="Criar minha conta" onPress={submit} loading={busy} style={{ marginTop: 16 }} />
          <TouchableOpacity onPress={() => nav.navigate('Login')} style={{ alignSelf: 'center', marginTop: 18 }}>
            <Text style={{ color: colors.muted }}>Já possui uma conta? <Text style={s.b}>Entrar</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  badge: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  kicker: { textAlign: 'center', fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent, marginTop: 10 },
  title: { textAlign: 'center', fontSize: 24, color: colors.text, marginTop: 4 },
  sub: { textAlign: 'center', fontSize: 13, color: colors.muted, marginVertical: 8, marginBottom: 18 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  termsTxt: { flex: 1, fontSize: 12.5, color: colors.muted },
  b: { fontWeight: '700', color: colors.primary },
  err: { color: colors.danger, fontSize: 12, marginTop: 4 },
  phoneHint: { fontSize: 12, color: colors.muted, marginTop: -8, marginBottom: 14 },
});
