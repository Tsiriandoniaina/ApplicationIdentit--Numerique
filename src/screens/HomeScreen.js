import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../ui/PrimaryButton';
import ScreenHeader from '../ui/ScreenHeader';
import { colors, spacing, text } from '../ui/theme';

export default function HomeScreen({ navigation }) {
  const goToScanTab = () => {
    const parent = navigation.getParent?.();
    if (parent) parent.navigate('Scanner');
    else navigation.navigate('Scanner');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <ScreenHeader
        title="IdentificationApp"
        subtitle="Stockez vos cartes d'identification en sécurité, sur votre téléphone."
      />

      <View style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Ionicons name="shield-checkmark" size={36} color={colors.primary} />
        </View>
        <Text style={[text.h2, { marginTop: spacing.md }]}>Vos identifiants, à portée de main</Text>
        <Text style={[text.bodyMuted, { marginTop: 6, textAlign: 'center' }]}>
          Cartes, badges, QR codes : tout reste local, protégé par la biométrie de votre téléphone.
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Ajouter un identifiant"
          icon="＋"
          onPress={() => navigation.navigate('Edit', {})}
        />
        <View style={{ height: spacing.md }} />
        <PrimaryButton
          label="Scanner un QR / code-barres"
          variant="secondary"
          icon="📷"
          onPress={goToScanTab}
        />
      </View>

      <View style={styles.tips}>
        <Text style={text.caption}>Comment ça marche</Text>
        <Tip icon="1️⃣" title="Ajoutez" desc="Saisissez un identifiant ou scannez un code pour le pré-remplir." />
        <Tip icon="2️⃣" title="Rangez" desc="Tout est stocké localement, protégé par FaceID ou empreinte." />
        <Tip icon="3️⃣" title="Partagez" desc="Générez un QR code, exportez en PDF ou partagez en un tap." />
      </View>
    </ScrollView>
  );
}

function Tip({ icon, title, desc }) {
  return (
    <View style={styles.tip}>
      <Text style={styles.tipIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={text.h3}>{title}</Text>
        <Text style={[text.bodyMuted, { marginTop: 2 }]}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  heroCard: {
    margin: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  actions: { paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  tips: { paddingHorizontal: spacing.lg, marginTop: spacing.xl },
  tip: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipIcon: { fontSize: 22, marginRight: spacing.md },
});
