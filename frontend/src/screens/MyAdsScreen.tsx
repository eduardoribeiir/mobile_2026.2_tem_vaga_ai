import React, { useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import ActionSheet, { SheetOption } from '../components/ActionSheet';
import AdCover from '../components/AdCover';
import Header from '../components/Header';
import StateView from '../components/StateView';
import { useAnuncios } from '../hooks/useAnuncios';
import { deleteAnuncio, updateStatus } from '../services/anuncios';
import { getErrorMessage } from '../services/api';
import { Anuncio, STATUS_LABEL, Status } from '../types';
import { formatPreco } from '../utils/format';

const STATUS_COLOR: Record<Status, string> = {
  published: colors.success, reserved: colors.warn, completed: colors.muted, cancelled: colors.danger,
};

export default function MyAdsScreen() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { data, setData, loading, refreshing, error, reload, retry } = useAnuncios(undefined, true);
  const [menu, setMenu] = useState<Anuncio | null>(null);
  const [statusFor, setStatusFor] = useState<Anuncio | null>(null);

  const mudarStatus = async (a: Anuncio, st: Status) => {
    try {
      await updateStatus(a.id, st);
      setData((cur) => cur.map((x) => (x.id === a.id ? { ...x, status: st } : x)));
      await reload();
    } catch (e) {
      Alert.alert('Não foi possível alterar o status', getErrorMessage(e));
    }
  };

  const excluir = (a: Anuncio) =>
    Alert.alert('Excluir anúncio', `Excluir "${a.titulo}"? Esta ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try {
            await deleteAnuncio(a.id);
            setData((cur) => cur.filter((x) => x.id !== a.id));
            await reload();
          } catch (e) {
            Alert.alert('Não foi possível excluir', getErrorMessage(e));
          }
        },
      },
    ]);

  const menuOptions: SheetOption[] = menu
    ? [
        { label: 'Editar anúncio', onPress: () => nav.navigate('AdForm', { anuncio: menu }) },
        { label: 'Alterar status', onPress: () => setStatusFor(menu) },
        { label: 'Excluir', danger: true, onPress: () => excluir(menu) },
      ]
    : [];
  const statusOptions: SheetOption[] = statusFor
    ? (Object.keys(STATUS_LABEL) as Status[]).map((st) => ({ label: STATUS_LABEL[st] + (statusFor.status === st ? ' (atual)' : ''), onPress: () => mudarStatus(statusFor, st) }))
    : [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Meus anúncios" brand />
      <StateView loading={loading} error={error} onRetry={retry} empty={data.length === 0} emptyTitle="Você ainda não tem anúncios" emptyText='Toque em "Nova vaga" para publicar o primeiro.'>
        <FlatList
          data={data}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ padding: 20, paddingBottom: 110 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={{ marginBottom: 14 }}>
              <Text style={{ fontSize: 20, color: colors.text }}>Suas vagas</Text>
              <Text style={{ fontSize: 12.5, color: colors.muted, marginTop: 2, marginBottom: 10 }}>
                {data.filter((a) => a.status === 'published').length} anúncios ativos
              </Text>
            </View>
          }
          renderItem={({ item: a }) => (
            <Pressable style={s.card} onPress={() => nav.navigate('Detail', { id: a.id, meuAnuncio: true })}>
              <View style={s.thumb}><AdCover uri={a.fotos?.[0]} iconSize={30} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.st, { color: STATUS_COLOR[a.status] }]}>● {STATUS_LABEL[a.status].toUpperCase()}</Text>
                <Text style={s.title} numberOfLines={1}>{a.titulo}</Text>
                <Text style={s.loc} numberOfLines={1}>{a.localizacao}</Text>
                <Text style={s.price}>{formatPreco(a.preco)}/mês</Text>
              </View>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Opções do anúncio ${a.titulo}`} onPress={() => setMenu(a)} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
                <Ionicons name="ellipsis-horizontal" size={22} color={colors.muted} />
              </TouchableOpacity>
            </Pressable>
          )}
        />
      </StateView>
      <TouchableOpacity style={[s.fab, { bottom: 24 + insets.bottom }]} onPress={() => nav.navigate('AdForm')}>
        <Ionicons name="add" size={22} color="#fff" />
        <Text style={s.fabTxt}>Nova vaga</Text>
      </TouchableOpacity>
      <ActionSheet visible={!!menu} title={menu?.titulo} options={menuOptions} onClose={() => setMenu(null)} />
      <ActionSheet visible={!!statusFor} title="Alterar status" options={statusOptions} onClose={() => setStatusFor(null)} />
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: radius.lg, padding: 12, marginBottom: 14, ...shadow },
  thumb: { width: 86, height: 86, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  st: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5 },
  title: { fontSize: 15, color: colors.text, marginTop: 3 },
  loc: { fontSize: 12, color: colors.muted, marginTop: 2 },
  price: { fontSize: 14.5, fontWeight: '800', color: colors.text, marginTop: 5 },
  fab: { position: 'absolute', right: 20, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, paddingHorizontal: 18, height: 50, borderRadius: radius.pill, ...shadow },
  fabTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
