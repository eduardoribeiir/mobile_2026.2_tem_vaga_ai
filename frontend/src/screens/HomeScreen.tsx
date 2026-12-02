import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';
import AnuncioCard from '../components/AnuncioCard';
import StateView from '../components/StateView';
import { useAnuncios } from '../hooks/useAnuncios';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { firstName, initials } from '../utils/format';

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { perfil } = useAuth();
  const { filters, categorias } = useApp();
  const { isFav, toggle } = useFavorites();
  const { data, loading, refreshing, error, reload, retry } = useAnuncios(filters.categoriaId);
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return data.filter(
      (a) =>
        a.status === 'published' &&
        (!q || a.localizacao.toLowerCase().includes(q) || a.titulo.toLowerCase().includes(q)) &&
        (!filters.precoMax || a.preco <= filters.precoMax) &&
        (!filters.quartosMin || a.quartos >= filters.quartosMin),
    );
  }, [data, busca, filters]);

  const ativos = [filters.precoMax, filters.categoriaId, filters.quartosMin].filter(Boolean).length;
  const catNome = (id: number) => categorias.find((c) => c.id === id)?.nome;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[s.top, { paddingTop: insets.top + 12 }]}>
        <View style={s.hello}>
          <View style={{ flex: 1 }}>
            <Text style={s.olá}>Olá, {firstName(perfil?.nome)}</Text>
            <Text style={s.title}>Encontre seu novo lar</Text>
          </View>
          <TouchableOpacity style={s.avatar} onPress={() => nav.navigate('Perfil')}>
            <Text style={s.avTxt}>{initials(perfil?.nome)}</Text>
          </TouchableOpacity>
        </View>
        <View style={s.searchRow}>
          <View style={s.search}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput style={s.input} placeholder="Busque por bairro..." placeholderTextColor="#B5A8A1" value={busca} onChangeText={setBusca} />
            {busca ? (
              <TouchableOpacity onPress={() => setBusca('')} hitSlop={10}>
                <Ionicons name="close" size={18} color={colors.muted} />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity style={s.filterBtn} onPress={() => nav.navigate('Filters')}>
            <Ionicons name="options-outline" size={22} color="#fff" />
            {ativos > 0 ? <View style={s.badge}><Text style={s.badgeTxt}>{ativos}</Text></View> : null}
          </TouchableOpacity>
        </View>
      </View>

      <StateView
        loading={loading}
        error={error}
        onRetry={retry}
        empty={lista.length === 0}
        emptyTitle="Nenhum anúncio encontrado na sua localidade."
        emptyText={ativos || busca ? 'Nenhum anúncio corresponde à busca ou aos filtros. Tente limpá-los.' : undefined}
        onEmptyRetry={retry}
      >
        <FlatList
          data={lista}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ padding: 20, paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={{ marginBottom: 14 }}>
              <Text style={s.section}>Vagas perto de você</Text>
              <Text style={s.count}>{lista.length} {lista.length === 1 ? 'opção encontrada' : 'opções encontradas'}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <AnuncioCard
              anuncio={item}
              categoria={catNome(item.categoriaId)}
              favorito={isFav(item.id)}
              onToggleFav={() => toggle(item.id)}
              onPress={() => nav.navigate('Detail', { id: item.id })}
            />
          )}
        />
      </StateView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { backgroundColor: colors.sand, paddingHorizontal: 20, paddingBottom: 18, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  hello: { flexDirection: 'row', alignItems: 'center' },
  olá: { fontSize: 13, color: colors.muted },
  title: { fontSize: 24, color: colors.text, marginTop: 2 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  searchRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, paddingHorizontal: 14, height: 50, ...shadow },
  input: { flex: 1, marginLeft: 8, fontSize: 15, color: colors.text },
  filterBtn: { width: 50, height: 50, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badgeTxt: { color: '#fff', fontSize: 10, fontWeight: '800' },
  section: { fontSize: 18, color: colors.text },
  count: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
});
