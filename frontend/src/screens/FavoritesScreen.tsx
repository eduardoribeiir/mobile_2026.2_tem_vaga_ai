import React, { useCallback, useEffect } from 'react';
import { AppState, FlatList, RefreshControl, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import AnuncioCard from '../components/AnuncioCard';
import Header from '../components/Header';
import StateView from '../components/StateView';
import { useApp } from '../contexts/AppContext';
import { useFavorites } from '../contexts/FavoritesContext';

export default function FavoritesScreen() {
  const nav = useNavigation<any>();
  const { anuncios: favs, toggle, loading, refreshing, error, reload } = useFavorites();
  const { categorias } = useApp();
  const focused = useIsFocused();

  useFocusEffect(useCallback(() => { void reload(); }, [reload]));
  useEffect(() => {
    if (!focused || !error) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void reload(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [focused, error, reload]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Favoritos" brand />
      <StateView loading={loading} error={error} onRetry={() => { void reload(); }} empty={favs.length === 0} emptyTitle="Nenhum favorito ainda" emptyText="Toque no coração de um anúncio para salvá-lo aqui e compará-lo depois.">
        <FlatList
          data={favs}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ padding: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void reload(true); }} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={{ marginBottom: 14 }}>
              <Text style={{ fontSize: 20, color: colors.text }}>Anúncios salvos</Text>
              <Text style={{ fontSize: 12.5, color: colors.muted, marginTop: 2, marginBottom: 10 }}>
                {favs.length} {favs.length === 1 ? 'vaga favorita' : 'vagas favoritas'}
              </Text>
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
