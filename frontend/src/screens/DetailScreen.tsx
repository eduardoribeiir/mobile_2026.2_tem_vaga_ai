import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useIsFocused, useNavigation, usePreventRemove, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme';
import Button from '../components/Button';
import Header from '../components/Header';
import PhotoViewer from '../components/PhotoViewer';
import StateView from '../components/StateView';
import { useApp } from '../contexts/AppContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { deleteAnuncio, getAnuncio } from '../services/anuncios';
import { getErrorMessage } from '../services/api';
import { Anuncio, STATUS_LABEL } from '../types';
import { formatPreco } from '../utils/format';

export default function DetailScreen() {
  const { id, meuAnuncio = false } = useRoute<any>().params as { id: number; meuAnuncio?: boolean };
  const nav = useNavigation<any>();
  const { categorias } = useApp();
  const { isFav, toggle } = useFavorites();
  const [a, setA] = useState<Anuncio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<number, boolean>>({});
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const inFlight = useRef(false);
  const deletingRef = useRef(false);
  const focused = useIsFocused();
  const { width } = useWindowDimensions();

  usePreventRemove(deleting, () => {
    Alert.alert('Aguarde', 'A exclusão do anúncio está em andamento.');
  });
  useEffect(() => {
    if (deleted && !deleting && nav.isFocused()) nav.goBack();
  }, [deleted, deleting, nav]);

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      setA(await getAnuncio(id));
      setError(null);
      setPhotoIndex(0);
      setFailedPhotos({});
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [id]);
  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  useEffect(() => {
    if (!focused || !error) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void load();
    }, 5000);
    return () => clearInterval(timer);
  }, [focused, error, load]);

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

  const confirmarExclusao = () => {
    if (!a || deletingRef.current) return;
    Alert.alert('Excluir anúncio', `Excluir "${a.titulo}"? Esta ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          if (deletingRef.current) return;
          deletingRef.current = true;
          setDeleting(true);
          try {
            await deleteAnuncio(id);
            setDeleted(true);
          } catch (e) {
            Alert.alert('Não foi possível excluir', getErrorMessage(e));
          } finally {
            deletingRef.current = false;
            setDeleting(false);
          }
        },
      },
    ]);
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
                <View style={s.gallery}>
                  <ScrollView
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={(event) => setPhotoIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
                  >
                    {a.fotos.map((foto, index) => (
                      <Pressable key={index} accessibilityRole="imagebutton" accessibilityLabel={`Ampliar foto ${index + 1}`} onPress={() => setViewingPhoto(foto)} style={[s.galleryPage, { width }]}>
                        {failedPhotos[index] ? <Text style={s.photoTxt}>Não foi possível carregar esta foto.</Text> : (
                          <Image source={{ uri: foto }} style={s.galleryImage} resizeMode="contain" onError={() => setFailedPhotos((current) => ({ ...current, [index]: true }))} />
                        )}
                      </Pressable>
                    ))}
                  </ScrollView>
                  <Text style={s.counter}>{Math.min(photoIndex + 1, a.fotos.length)}/{a.fotos.length}</Text>
                </View>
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
                {meuAnuncio ? (
                  <View style={s.ownerActions}>
                    <Button title="Editar anúncio" variant="outline" disabled={deleting} onPress={() => nav.navigate('AdForm', { anuncio: a })} style={s.ownerButton} />
                    <Button title="Excluir anúncio" variant="danger" loading={deleting} onPress={confirmarExclusao} style={s.ownerButton} />
                  </View>
                ) : null}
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
                  <View style={s.stat}>
                    <Ionicons name="people-outline" size={22} color={colors.primary} />
                    <Text style={s.statTxt}>{a.moradores == null ? 'Moradores não informados' : `${a.moradores} ${a.moradores === 1 ? 'morador' : 'moradores'}`}</Text>
                  </View>
                </View>

                <Text style={s.h}>Descrição</Text>
                <Text style={s.desc}>{a.descricao || 'Sem descrição.'}</Text>

                <Text style={s.h}>Regras da casa</Text>
                {a.regras?.length || a.outrasRegras ? (
                  <View style={s.rules}>
                    {a.regras?.map((regra) => <Text key={regra} style={s.rule}>• {regra}</Text>)}
                    {a.outrasRegras ? <Text style={s.rule}>{a.outrasRegras}</Text> : null}
                  </View>
                ) : <Text style={s.desc}>Nenhuma regra informada.</Text>}

                <Text style={s.h}>Comodidades</Text>
                {a.comodidades?.length ? (
                  <View style={s.rules}>
                    {a.comodidades.map((comodidade) => <Text key={comodidade} style={s.rule}>• {comodidade}</Text>)}
                  </View>
                ) : <Text style={s.desc}>Nenhuma comodidade informada.</Text>}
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
            {viewingPhoto ? <PhotoViewer uri={viewingPhoto} onClose={() => setViewingPhoto(null)} /> : null}
          </>
        ) : null}
      </StateView>
    </View>
  );
}

const s = StyleSheet.create({
  photo: { height: 200, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  gallery: { height: 240, backgroundColor: colors.sand },
  galleryPage: { height: 240, alignItems: 'center', justifyContent: 'center' },
  galleryImage: { width: '100%', height: '100%' },
  counter: { position: 'absolute', right: 12, bottom: 12, overflow: 'hidden', color: '#fff', backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  photoTxt: { fontSize: 11.5, color: colors.muted, marginTop: 6 },
  body: { padding: 20, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  tags: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.accent },
  status: { backgroundColor: colors.successBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  statusTxt: { fontSize: 11.5, fontWeight: '700', color: colors.success },
  title: { fontSize: 24, color: colors.text, marginTop: 6 },
  ownerActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  ownerButton: { flex: 1, paddingHorizontal: 8 },
  price: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 8 },
  mes: { fontSize: 13, fontWeight: '400', color: colors.muted },
  loc: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4 },
  locTxt: { fontSize: 13.5, color: colors.muted, flex: 1 },
  stats: { flexDirection: 'row', marginVertical: 18, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statTxt: { fontSize: 12.5, fontWeight: '700', color: colors.text, textAlign: 'center' },
  h: { fontSize: 17, color: colors.text, marginBottom: 6 },
  desc: { fontSize: 14, lineHeight: 21, color: colors.muted, marginBottom: 18 },
  rules: { marginBottom: 18, gap: 5 },
  rule: { fontSize: 14, lineHeight: 21, color: colors.muted },
  footer: { padding: 16, paddingBottom: 24, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.border },
  safe: { fontSize: 11.5, color: colors.muted, marginBottom: 10, textAlign: 'center' },
  pend: { fontSize: 11, color: colors.warn, textAlign: 'center', marginTop: 8 },
});
