import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../ui/theme';

export default function PrimaryButton({ label, onPress, variant = 'primary', icon, disabled }) {
  const stylesByVariant = {
    primary: { bg: colors.primary, fg: '#fff' },
    secondary: { bg: colors.primarySoft, fg: colors.primary },
    outline: { bg: 'transparent', fg: colors.primary, border: colors.primary },
    danger: { bg: colors.danger, fg: '#fff' },
    ghost: { bg: 'transparent', fg: colors.textMuted },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: stylesByVariant.bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        stylesByVariant.border ? { borderWidth: 1.5, borderColor: stylesByVariant.border } : null,
      ]}
    >
      <View style={styles.inner}>
        {icon ? <Text style={[styles.icon, { color: stylesByVariant.fg }]}>{icon}</Text> : null}
        <Text style={[styles.label, { color: stylesByVariant.fg }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { fontSize: 18, marginRight: 4 },
  label: { fontSize: 15, fontWeight: '600' },
});
