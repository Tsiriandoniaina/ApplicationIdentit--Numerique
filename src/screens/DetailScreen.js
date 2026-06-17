import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { deleteIdentification, getIdentification } from '../db/database';
import { exportIdentificationAsPdf } from '../utils/pdf';
import Card, { CardRow } from '../ui/Card';
import PrimaryButton from '../ui/PrimaryButton';
import { colors, radius, spacing, text } from '../ui/theme';

export default function DetailScreen({ route, navigation }) {
  const { id } = route.params ?? {};
  const [item, setItem] = useState(null);

  useEffect(() => {
    if (id == null) return;
    getIdentification(id).then(setItem);
  }, [id]);

  if (!item) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Text style={text.bodyMuted}>Chargement…</Text>
      </View>
    );
  }

  const onDelete = () => {
    Alert.alert(
      'Supprimer cet identifiant ?',
      'Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteIdentification(item.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const onShare = async () => {
    const payload = JSON.stringify({
      label: item.label,
      full_name: item.full_name,
      identifier: item.identifier,
      category: item.category,
    });
    try {
      await Share.share({ message: payload });
    } catch {}
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="id-card" size={32} color={colors.primary} />
        </View>
        <Text style={[text.h1, { textAlign: 'center', marginTop: spacing.md }]}>{item.label}</Text>
        {item.category ? (
          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>{item.category}</Text>
          </View>
        ) : null}
        <View style={styles.qrBox}>
          <QRCode value={String(item.id)} size={170} />
          <Text style={[text.small, { marginTop: 8 }]}>
            QR code d'identification #{item.id}
          </Text>
        </View>
      </View>

      <Text style={[text.caption, { marginHorizontal: spacing.lg, marginTop: spacing.lg }]}>
        Informations
      </Text>
      <View style={{ marginTop: spacing.sm }}>
        <CardRow icon="👤" label="Nom complet" value={item.full_name} />
        <CardRow icon="#️⃣" label="Identifiant" value={item.identifier} />
        <CardRow icon="📝" label="Notes" value={item.notes} />
        {item.scanned_payload ? (
          <CardRow icon="📷" label="Code scanné" value={item.scanned_payload} />
        ) : null}
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.sm }}>
        <PrimaryButton
          label="Modifier"
          icon="✎"
          onPress={() => navigation.navigate('Edit', { id: item.id })}
        />
        <PrimaryButton
          label="Exporter en PDF"
          variant="secondary"
          icon="📄"
          onPress={() => exportIdentificationAsPdf(item)}
        />
        <PrimaryButton
          label="Partager"
          variant="outline"
          icon="↗"
          onPress={onShare}
        />
        <PrimaryButton
          label="Supprimer"
          variant="danger"
          icon="🗑"
          onPress={onDelete}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  heroTag: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  heroTagText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  qrBox: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.bg,
    borderRadius: 16,
    alignItems: 'center',
  },
});
