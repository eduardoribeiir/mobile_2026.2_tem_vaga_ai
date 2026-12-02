import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme';
import Button from '../components/Button';
import Header from '../components/Header';
import Notice from '../components/Notice';
import StateView from '../components/StateView';
import { useApp } from '../contexts/AppContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { getAnuncio } from '../services/anuncios';
import { getErrorMessage } from '../services/api';
import { Anuncio, STATUS_LABEL } from '../types';
import { formatPreco } from '../utils/format';

export default function DetailScreen() {
  const { id } = useRoute<any>().params as { id: number };
  const { categorias } = useApp();
  const { isFav, toggle } = useFavorites();
  const [a, setA] = useState<Anuncio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setA(await getAnuncio(id));
      setError(null);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  const cat = a ? categorias.find((c) => c.id === a.categoriaId)?.nome : undefined;
  const contactar = async () => {
    if (!a?.telefone) return;
    const url = `https://wa.me/55${a.telefone.replace(/\D/g, '')}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Não foi possível abrir o WhatsApp', getErrorMessage(error));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header
        title="Detalhes da vaga"
        back
        right={
          a ? (
            <TouchableOpacity onPress={() => toggle(a.id)} hitSlop={10}>
              <Ionicons name={isFav(a.id) ? 'heart' : 'heart-outline'} size={24} color={isFav(a.id) ? colors.danger : colors.text} />
            </TouchableOpacity>
          ) : null
        }
      />
      <StateView loading={loading} error={error} onRetry={load}>
        {a ? (
          <>
            <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
              {a.fotos?.length ? (
                <ScrollView horizontal showsHorizontalScrollIndicator>
                  {a.fotos.map((foto, index) => <Image key={index} source={{ uri: foto }} style={s.galleryImage} resizeMode="cover" />)}
                </ScrollView>
              ) : (
                <View style={s.photo}>
                  <Ionicons name="home" size={64} color={colors.sandDark} />
                  <Text style={s.photoTxt}>Este anúncio não possui fotos.</Text>
                </View>
              )}
              <View style={s.body}>
                <View style={s.tags}>
                  {cat ? <Text style={s.kicker}>{cat.toUpperCase()}</Text> : null}
                  <View style={[s.status, a.status !== 'published' && { backgroundColor: colors.sand }]}>
                    <Text style={[s.statusTxt, a.status !== 'published' && { color: colors.primary }]}>{STATUS_LABEL[a.status]}</Text>
                  </View>
                </View>
                <Text style={s.title}>{a.titulo}</Text>
                <Text style={s.price}>
                  {formatPreco(a.preco)}
                  <Text style={s.mes}> / mês</Text>
                </Text>
                <View style={s.loc}>
                  <Ionicons name="location-outline" size={16} color={colors.muted} />
                  <Text style={s.locTxt}>{a.localizacao}</Text>
                </View>

                <View style={s.stats}>
                  <View style={s.stat}>
                    <Ionicons name="bed-outline" size={22} color={colors.primary} />
                    <Text style={s.statTxt}>{a.quartos} {a.quartos === 1 ? 'quarto' : 'quartos'}</Text>
                  </View>
                  <View style={s.stat}>
                    <Ionicons name="water-outline" size={22} color={colors.primary} />
                    <Text style={s.statTxt}>{a.banheiros} {a.banheiros === 1 ? 'banheiro' : 'banheiros'}</Text>
                  </View>
                </View>

                <Text style={s.h}>Descrição</Text>
                <Text style={s.desc}>{a.descricao || 'Sem descrição.'}</Text>

                <Notice tone="info" text="Comodidades, regras da casa e número de moradores ainda não estão disponíveis." />
              </View>
            </ScrollView>
            <View style={s.footer}>
              <Text style={s.safe}>Antes de pagar ou enviar dados pessoais, confirme condições, endereço e identidade do anunciante.</Text>
              {a.telefone ? (
                <>
                  <Text style={s.safe}>Telefone do anunciante: {a.telefone}</Text>
                  <Button title="Chamar no WhatsApp" variant="outline" onPress={contactar} />
                </>
              ) : <Text style={s.pend}>Este anúncio não possui telefone de contato.</Text>}
            </View>
          </>
        ) : null}
      </StateView>
    </View>
  );
}

const s = StyleSheet.create({
  photo: { height: 200, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  galleryImage: { width: 300, height: 200 },
  photoTxt: { fontSize: 11.5, color: colors.muted, marginTop: 6 },
  body: { padding: 20, marginTop: -20, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  tags: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  status: { backgroundColor: colors.successBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  statusTxt: { fontSize: 11.5, fontWeight: '700', color: colors.success },
  title: { fontSize: 24, color: colors.text, marginTop: 6 },
  price: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 8 },
  mes: { fontSize: 13, fontWeight: '400', color: colors.muted },
  loc: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4 },
  locTxt: { fontSize: 13.5, color: colors.muted, flex: 1 },
  stats: { flexDirection: 'row', marginVertical: 18, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statTxt: { fontSize: 12.5, fontWeight: '700', color: colors.text },
  h: { fontSize: 17, color: colors.text, marginBottom: 6 },
  desc: { fontSize: 14, lineHeight: 21, color: colors.muted, marginBottom: 18 },
  footer: { padding: 16, paddingBottom: 24, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.border },
  safe: { fontSize: 11.5, color: colors.muted, marginBottom: 10, textAlign: 'center' },
  pend: { fontSize: 11, color: colors.warn, textAlign: 'center', marginTop: 8 },
});
