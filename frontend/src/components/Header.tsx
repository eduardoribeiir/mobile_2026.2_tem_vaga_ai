import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme';

interface Props {
  title: string;
  back?: boolean; // seta de voltar (telas de pilha)
  brand?: boolean; // logomarca à esquerda (telas de abas)
  right?: React.ReactNode;
}

export default function Header({ title, back, brand, right }: Props) {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<any>();
  return (
    <View style={[s.bar, { paddingTop: insets.top + 8 }]}>
      {back ? (
        <TouchableOpacity onPress={() => nav.goBack()} hitSlop={12} style={s.side}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
      ) : brand ? (
        <View style={s.brand}>
          <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
        </View>
      ) : (
        <View style={s.side} />
      )}
      <Text style={[s.title, brand && { textAlign: 'left', marginLeft: 12 }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[s.side, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  side: { width: 40 },
  brand: { width: 70, height: 38, borderRadius: 10, backgroundColor: colors.primary, padding: 5 },
  logo: { width: '100%', height: '100%' },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: colors.text },
});
