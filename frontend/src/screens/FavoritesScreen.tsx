import React, { useMemo } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import AnuncioCard from '../components/AnuncioCard';
import Header from '../components/Header';
import Notice from '../components/Notice';
import StateView from '../components/StateView';
import { useAnuncios } from '../hooks/useAnuncios';
import { useApp } from '../contexts/AppContext';
import { useFavorites } from '../contexts/FavoritesContext';

export default function FavoritesScreen() {
  const nav = useNavigation<any>();
  const { ids, toggle } = useFavorites();
  const { categorias } = useApp();
  const { data, loading, refreshing, error, reload, retry } = useAnuncios();
  const favs = useMemo(() => data.filter((a) => ids.includes(a.id)), [data, ids]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Favoritos" brand />
      <StateView loading={loading} error={error} onRetry={retry} empty={favs.length === 0} emptyTitle="Nenhum favorito ainda" emptyText="Toque no coração de um anúncio para salvá-lo aqui e compará-lo depois.">
        <FlatList
          data={favs}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ padding: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={{ marginBottom: 14 }}>
              <Text style={{ fontSize: 20, color: colors.text }}>Anúncios salvos</Text>
              <Text style={{ fontSize: 12.5, color: colors.muted, marginTop: 2, marginBottom: 10 }}>
                {favs.length} {favs.length === 1 ? 'vaga favorita' : 'vagas favoritas'}
              </Text>
              <Notice tone="info" text="Favoritos ficam salvos apenas neste aparelho; a API ainda não possui favoritos por usuário." />
            </View>
          }
          renderItem={({ item }) => (
            <AnuncioCard anuncio={item} categoria={categorias.find((c) => c.id === item.categoriaId)?.nome} favorito onToggleFav={() => toggle(item.id)} onPress={() => nav.navigate('Detail', { id: item.id })} />
          )}
        />
      </StateView>
    </View>
  );
}
