import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, radius } from '../theme';
import Header from '../components/Header';
import { useAuth } from '../contexts/AuthContext';
import { initials } from '../utils/format';
import { getErrorMessage } from '../services/api';

type Item = { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string; onPress: () => void; danger?: boolean };

export default function ProfileScreen() {
  const nav = useNavigation<any>();
  const { perfil, signOut } = useAuth();

  const sair = () =>
    Alert.alert('Sair da conta', 'Deseja desconectar deste dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          void signOut().catch((error) =>
            Alert.alert('Sessão encerrada neste aparelho', getErrorMessage(error)),
          );
        },
      },
    ]);

  const Group = ({ title, items }: { title: string; items: Item[] }) => (
    <View style={{ marginBottom: 18 }}>
      <Text style={s.group}>{title}</Text>
      <View style={s.card}>
        {items.map((it, i) => (
          <TouchableOpacity key={it.title} style={[s.item, i > 0 && s.border]} onPress={it.onPress}>
            <View style={[s.ico, it.danger && { backgroundColor: colors.dangerBg }]}>
              <Ionicons name={it.icon} size={20} color={it.danger ? colors.danger : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.itTitle, it.danger && { color: colors.danger }]}>{it.title}</Text>
              <Text style={[s.itSub, it.danger && { color: colors.danger }]}>{it.sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Perfil" brand />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={{ alignItems: 'center', marginVertical: 16 }}>
          <View style={s.avatar}><Text style={s.avTxt}>{initials(perfil?.nome)}</Text></View>
          <Text style={s.nome}>{perfil?.nome}</Text>
          <Text style={s.email}>{perfil?.email}</Text>
          <View style={s.tag}><Text style={s.tagTxt}>Conta autenticada</Text></View>
        </View>
        <Group title="SUA CONTA" items={[
          { icon: 'person-outline', title: 'Informações pessoais', sub: 'Nome, e-mail e telefone', onPress: () => nav.navigate('PersonalInfo') },
          { icon: 'lock-closed-outline', title: 'Alterar senha', sub: 'Atualize sua segurança', onPress: () => nav.navigate('ChangePassword') },
        ]} />
        <Group title="MAIS OPÇÕES" items={[
          { icon: 'heart-outline', title: 'Vagas favoritas', sub: 'Veja o que você salvou', onPress: () => nav.navigate('Favoritos') },
          { icon: 'log-out-outline', title: 'Sair da conta', sub: 'Desconectar deste dispositivo', onPress: sair, danger: true },
        ]} />
        <Text style={s.ver}>Tem Vaga Aí? · Versão 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avTxt: { color: '#fff', fontSize: 28, fontWeight: '800' },
  nome: { fontSize: 22, color: colors.text, marginTop: 12 },
  email: { fontSize: 13, color: colors.muted, marginTop: 2 },
  tag: { marginTop: 10, backgroundColor: colors.sand, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill },
  tagTxt: { fontSize: 11.5, fontWeight: '600', color: colors.primary },
  group: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.muted, marginBottom: 8 },
  card: { backgroundColor: '#fff', borderRadius: radius.lg, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  ico: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  itTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  itSub: { fontSize: 12, color: colors.muted, marginTop: 1 },
  ver: { textAlign: 'center', fontSize: 11.5, color: colors.muted, marginTop: 6 },
});
