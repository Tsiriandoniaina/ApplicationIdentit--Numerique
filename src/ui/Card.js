import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, text } from '../ui/theme';

export default function Card({ children, onPress, style }) {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
    >
      {content}
    </Pressable>
  );
}

export function CardRow({ icon, label, value, onPress, right }) {
  return (
    <Card onPress={onPress}>
      <View style={styles.row}>
        {icon ? <Text style={styles.rowIcon}>{icon}</Text> : null}
        <View style={{ flex: 1 }}>
          <Text style={text.caption}>{label}</Text>
          <Text style={[text.body, { marginTop: 2 }]} numberOfLines={2}>{value || '—'}</Text>
        </View>
        {right}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowIcon: { fontSize: 22, marginRight: 8 },
});
