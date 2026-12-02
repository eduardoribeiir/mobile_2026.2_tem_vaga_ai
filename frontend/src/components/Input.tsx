import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

interface Props extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  secure?: boolean;
}

export default function Input({ label, icon, error, secure, style, ...rest }: Props) {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={[s.box, !!error && { borderColor: colors.danger }, rest.multiline && { height: 110, alignItems: 'flex-start' }]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.muted} style={s.icon} /> : null}
        <TextInput
          placeholderTextColor="#B5A8A1"
          style={[s.input, rest.multiline && { textAlignVertical: 'top', paddingTop: 12 }, style]}
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...rest}
        />
        {secure ? (
          <TouchableOpacity onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={19} color={colors.muted} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  box: {
    flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: radius.md,
    borderWidth: 1.2, borderColor: colors.border, backgroundColor: '#fff', paddingHorizontal: 14,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: colors.text, height: '100%' },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
});
