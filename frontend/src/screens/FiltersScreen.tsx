import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Header from '../components/Header';
import Input from '../components/Input';
import Notice from '../components/Notice';
import { useApp } from '../contexts/AppContext';

const PRECOS = [500, 800, 1200, 2000];

export default function FiltersScreen() {
  const nav = useNavigation<any>();
  const { filters, setFilters, categorias, categoriasError, reloadCategorias } = useApp();
  const [precoMax, setPrecoMax] = useState(filters.precoMax ? String(filters.precoMax) : '');
  const [categoriaId, setCategoriaId] = useState(filters.categoriaId);
  const [quartosMin, setQuartosMin] = useState(filters.quartosMin);

  const apply = () => {
    const p = Number(precoMax.replace(',', '.'));
    setFilters({ precoMax: p > 0 ? p : undefined, categoriaId, quartosMin });
    nav.goBack();
  };
  const clear = () => {
    setFilters({});
    nav.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header title="Filtrar vagas" back />
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h}>Preço máximo (R$/mês)</Text>
        <View style={s.row}>
          {PRECOS.map((p) => (
            <Chip key={p} label={`Até R$ ${p}`} selected={precoMax === String(p)} onPress={() => setPrecoMax(precoMax === String(p) ? '' : String(p))} />
          ))}
        </View>
        <Input placeholder="Outro valor, ex.: 950" value={precoMax} onChangeText={(t) => setPrecoMax(t.replace(/[^\d.,]/g, ''))} keyboardType="numeric" />

        <Text style={s.h}>Tipo de moradia</Text>
        {categoriasError ? (
          <Notice text={`Não foi possível carregar as categorias: ${categoriasError}`} />
        ) : (
          <View style={s.row}>
            {categorias.map((c) => (
              <Chip key={c.id} label={c.nome} selected={categoriaId === c.id} onPress={() => setCategoriaId(categoriaId === c.id ? undefined : c.id)} />
            ))}
          </View>
        )}
        {categoriasError ? <Button title="Recarregar categorias" variant="outline" onPress={reloadCategorias} style={{ marginBottom: 16 }} /> : null}

        <Text style={s.h}>Quartos (mínimo)</Text>
        <View style={s.row}>
          {[1, 2, 3].map((n) => (
            <Chip key={n} label={n === 3 ? '3 ou mais' : String(n)} selected={quartosMin === n} onPress={() => setQuartosMin(quartosMin === n ? undefined : n)} />
          ))}
        </View>

        <Notice tone="info" text="A busca por bairro é feita na tela inicial. Filtros por bairro cadastrado, comodidades e distância dependem de campos que a API ainda não possui." />
        <Button title="Aplicar filtros" onPress={apply} />
        <Button title="Limpar filtros" variant="ghost" onPress={clear} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 8, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
});
