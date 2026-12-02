import React, { useState } from 'react';
import { Alert, Image, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radius } from '../../theme';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Notice from '../../components/Notice';
import { useAuth } from '../../contexts/AuthContext';
import { isEmail } from '../../utils/format';
import { getErrorMessage } from '../../services/api';

export default function LoginScreen() {
  const nav = useNavigation<any>();
  const { signIn, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errs, setErrs] = useState<{ email?: string; senha?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: typeof errs = {};
    if (!isEmail(email)) e.email = 'Informe um e-mail válido.';
    if (!senha) e.senha = 'Informe sua senha.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await signIn(email, senha);
    } catch (error) {
      Alert.alert('Não foi possível entrar', getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.primary }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <ImageBackground source={require('../../../assets/quixada.jpg')} style={s.hero} resizeMode="cover">
          <View style={s.overlay} />
          <Image source={require('../../../assets/logo.png')} style={s.logo} resizeMode="contain" />
        </ImageBackground>
        <View style={s.card}>
          <Text style={s.kicker}>BOAS-VINDAS</Text>
          <Text style={s.title}>Entre na sua conta</Text>
          <Text style={s.sub}>Encontre um lugar que combine com você.</Text>
          {authError ? <Notice text={authError} /> : null}
          <Input label="E-mail" icon="mail-outline" placeholder="voce@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" error={errs.email} />
          <Input label="Senha" icon="lock-closed-outline" placeholder="Sua senha" value={senha} onChangeText={setSenha} secure error={errs.senha} />
          <TouchableOpacity onPress={() => nav.navigate('ForgotEmail')} style={{ alignSelf: 'flex-end', marginBottom: 16 }}>
            <Text style={s.link}>Esqueci minha senha</Text>
          </TouchableOpacity>
          <Button title="Entrar" onPress={submit} loading={busy} />
          <Text style={s.ou}>ou</Text>
          <Button title="Criar uma conta" variant="outline" onPress={() => nav.navigate('Register')} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  hero: { height: 300, alignItems: 'center', justifyContent: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(40,20,12,0.38)' },
  logo: { width: 220, height: 150 },
  card: { flex: 1, marginTop: -28, backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  title: { fontSize: 24, color: colors.text, marginTop: 4 },
  sub: { fontSize: 13.5, color: colors.muted, marginTop: 4, marginBottom: 16 },
  link: { fontSize: 13, fontWeight: '700', color: colors.primary },
  ou: { textAlign: 'center', color: colors.muted, marginVertical: 12, fontSize: 12 },
});
