import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';
import { Anuncio, STATUS_LABEL } from '../types';
import { formatPreco } from '../utils/format';

interface Props {
  anuncio: Anuncio;
  categoria?: string;
  favorito?: boolean;
  onPress: () => void;
  onToggleFav?: () => void;
}

export default function AnuncioCard({ anuncio: a, categoria, favorito, onPress, onToggleFav }: Props) {
  const disponivel = a.status === 'published';
  return (
    <Pressable onPress={onPress} style={s.card}>
      <View style={s.photo}>
        {a.fotos?.[0] ? <Image source={{ uri: a.fotos[0] }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : (
          <>
            <Ionicons name="home" size={46} color={colors.sandDark} />
            {categoria ? <Text style={s.cat}>{categoria}</Text> : null}
          </>
        )}
        <View style={[s.pill, !disponivel && { backgroundColor: 'rgba(78,46,39,0.85)' }]}>
          {disponivel ? <View style={s.dot} /> : null}
          <Text style={s.pillTxt}>{disponivel ? 'Disponível agora' : STATUS_LABEL[a.status]}</Text>
        </View>
        {onToggleFav ? (
          <Pressable style={s.heart} onPress={onToggleFav} hitSlop={8}>
            <Ionicons name={favorito ? 'heart' : 'heart-outline'} size={20} color={favorito ? colors.danger : colors.text} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ padding: 16 }}>
        <Text style={s.price}>
          {formatPreco(a.preco)}
          <Text style={s.mes}>/mês</Text>
        </Text>
        <Text style={s.title} numberOfLines={1}>{a.titulo}</Text>
        <View style={s.row}>
          <Ionicons name="location-outline" size={14} color={colors.muted} />
          <Text style={s.loc} numberOfLines={1}>{a.localizacao}</Text>
        </View>
        <View style={s.sep} />
        <View style={s.row}>
          <Ionicons name="bed-outline" size={15} color={colors.muted} />
          <Text style={s.meta}>{a.quartos} {a.quartos === 1 ? 'quarto' : 'quartos'}</Text>
          <Ionicons name="water-outline" size={15} color={colors.muted} style={{ marginLeft: 14 }} />
          <Text style={s.meta}>{a.banheiros} {a.banheiros === 1 ? 'banheiro' : 'banheiros'}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: radius.lg, marginBottom: 18, overflow: 'hidden', ...shadow },
  photo: { height: 140, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  cat: { marginTop: 4, color: colors.muted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  pill: {
    position: 'absolute', left: 12, bottom: 12, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(30,20,16,0.78)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4ADE80', marginRight: 6 },
  pillTxt: { color: '#fff', fontSize: 11.5, fontWeight: '600' },
  heart: { position: 'absolute', right: 12, top: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  price: { fontSize: 20, fontWeight: '800', color: colors.text },
  mes: { fontSize: 12, fontWeight: '400', color: colors.muted },
  title: { fontSize: 15.5, color: colors.text, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  loc: { flex: 1, marginLeft: 4, fontSize: 13, color: colors.muted },
  sep: { height: 1, backgroundColor: colors.border, marginTop: 12 },
  meta: { marginLeft: 5, fontSize: 12.5, color: colors.muted },
});
