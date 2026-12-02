import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import Button from './Button';

interface Props {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyText?: string;
  onRetry?: () => void;
  onEmptyRetry?: () => void;
  children: React.ReactNode;
}

/** Renderiza carregamento, erro (com "tentar novamente"), lista vazia ou o conteúdo. */
export default function StateView({ loading, error, empty, emptyTitle, emptyText, onRetry, onEmptyRetry, children }: Props) {
  if (loading)
    return (
      <View style={s.c}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  if (error)
    return (
      <View style={s.c}>
        <Ionicons name="cloud-offline-outline" size={44} color={colors.muted} />
        <Text style={s.t}>Algo deu errado</Text>
        <Text style={s.p}>{error}</Text>
        {onRetry ? <Button title="Tentar novamente" onPress={onRetry} style={{ marginTop: 16 }} /> : null}
      </View>
    );
  if (empty)
    return (
      <View style={s.c}>
        <Ionicons name="home-outline" size={44} color={colors.muted} />
        <Text style={s.t}>{emptyTitle ?? 'Nada por aqui'}</Text>
        {emptyText ? <Text style={s.p}>{emptyText}</Text> : null}
        {onEmptyRetry ? <Button title="Atualizar anúncios" onPress={onEmptyRetry} style={{ marginTop: 16 }} /> : null}
      </View>
    );
  return <>{children}</>;
}

const s = StyleSheet.create({
  c: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  t: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 12 },
  p: { fontSize: 13.5, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});
