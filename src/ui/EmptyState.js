import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, text } from './theme';

export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>{icon || '🪪'}</Text>
      </View>
      <Text style={[text.h2, { textAlign: 'center', marginTop: spacing.lg }]}>{title}</Text>
      {subtitle ? (
        <Text style={[text.bodyMuted, { textAlign: 'center', marginTop: spacing.sm, maxWidth: 320 }]}>
          {subtitle}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: spacing.lg }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 48 },
});
