import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function AdCover({ uri, iconSize, category }: { uri?: string; iconSize: number; category?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  if (uri && !failed) {
    return <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Foto de capa do anúncio" onError={() => setFailed(true)} />;
  }
  if (uri) return <Text style={s.error}>Não foi possível carregar a foto.</Text>;
  return (
    <>
      <Ionicons name="home" size={iconSize} color={colors.sandDark} />
      {category ? <Text style={s.category}>{category}</Text> : null}
    </>
  );
}

const s = StyleSheet.create({
  category: { marginTop: 4, color: colors.muted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  error: { color: colors.muted, fontSize: 11, textAlign: 'center', paddingHorizontal: 4 },
});
