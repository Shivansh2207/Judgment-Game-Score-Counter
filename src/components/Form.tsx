import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';
import { fonts, radius } from '../theme';

export function FormField({ label, error, secureTextEntry, ...props }: TextInputProps & { label: string; error?: string }) {
  const { colors } = useAppTheme();
  const [visible, setVisible] = useState(false);
  return <View style={styles.wrap}><Text style={[styles.label, { color: colors.text }]}>{label}</Text><View style={[styles.inputWrap, { backgroundColor: colors.surface, borderColor: error ? colors.error : colors.border }]}><TextInput placeholderTextColor={colors.secondary} {...props} secureTextEntry={secureTextEntry && !visible} style={[styles.input, { color: colors.text }]} />{secureTextEntry && <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Hide password' : 'Show password'} onPress={() => setVisible((value) => !value)} hitSlop={8}><Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.secondary}/></Pressable>}</View>{error && <Text style={{ color: colors.error, fontSize: 12 }}>{error}</Text>}</View>;
}
const styles = StyleSheet.create({ wrap: { gap: 7 }, label: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: .45 }, inputWrap: { minHeight: 56, borderWidth: 1, borderRadius: 18, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }, input: { flex: 1, fontFamily: fonts.medium, fontSize: 16, paddingVertical: 10 } });
