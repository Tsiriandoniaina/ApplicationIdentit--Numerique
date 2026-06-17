import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../ui/Card';
import ScreenHeader from '../ui/ScreenHeader';
import { colors, radius, spacing, text } from '../ui/theme';

export default function HelpScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <ScreenHeader
        title="Aide & À propos"
        subtitle="Tout ce qu'il faut savoir pour bien utiliser l'app."
      />

      <Text style={[text.caption, { marginHorizontal: spacing.lg, marginTop: spacing.lg }]}>
        Mode d'emploi
      </Text>
      <View style={{ marginTop: spacing.sm }}>
        <Help
          icon="1️⃣"
          title="Ajouter un identifiant"
          desc="Touchez le bouton bleu « + » en bas à droite, ou « Ajouter » depuis l'accueil. Renseignez le libellé, le nom, l'identifiant et la catégorie."
        />
        <Help
          icon="2️⃣"
          title="Scanner un code"
          desc="Depuis l'onglet « Scanner », visez un QR code ou code-barres. L'application pré-remplit un nouvel identifiant que vous pouvez compléter."
        />
        <Help
          icon="3️⃣"
          title="Trouver un identifiant"
          desc="L'onglet « Identifications » liste tout. Utilisez la barre de recherche en haut pour filtrer par libellé, nom ou numéro."
        />
        <Help
          icon="4️⃣"
          title="Voir le QR code"
          desc="Touchez un identifiant pour voir sa fiche complète, son QR code d'identification, et l'exporter."
        />
        <Help
          icon="5️⃣"
          title="Exporter en PDF"
          desc="Depuis la fiche, touchez « Exporter en PDF ». Un PDF s'ouvre — vous pouvez l'imprimer ou le partager."
        />
      </View>

      <Text style={[text.caption, { marginHorizontal: spacing.lg, marginTop: spacing.lg }]}>
        Confidentialité
      </Text>
      <Card>
        <View style={styles.privacyRow}>
          <Ionicons name="lock-closed" size={22} color={colors.primary} />
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={text.h3}>100% local</Text>
            <Text style={[text.bodyMuted, { marginTop: 4 }]}>
              Vos données ne quittent jamais votre téléphone. Pas de serveur, pas de cloud, pas de
              compte. L'accès à l'app peut être protégé par FaceID ou votre empreinte.
            </Text>
          </View>
        </View>
      </Card>

      <Text style={[text.caption, { marginHorizontal: spacing.lg, marginTop: spacing.lg }]}>
        Questions fréquentes
      </Text>
      <Card>
        <Text style={text.h3}>Comment changer la catégorie ?</Text>
        <Text style={[text.bodyMuted, { marginTop: 6 }]}>
          Dans le formulaire d'édition, touchez simplement la pastille de la catégorie voulue.
        </Text>
      </Card>
      <Card>
        <Text style={text.h3}>Puis-je synchroniser entre plusieurs appareils ?</Text>
        <Text style={[text.bodyMuted, { marginTop: 6 }]}>
          Pas dans cette version. Pour partager un identifiant entre appareils, utilisez le
          bouton « Partager » qui envoie un texte ou un PDF.
        </Text>
      </Card>

      <Text style={[styles.version, { marginTop: spacing.xl }]}>
        IdentificationApp v1.0.0
      </Text>
    </ScrollView>
  );
}

function Help({ icon, title, desc }) {
  return (
    <Card>
      <View style={styles.helpRow}>
        <Text style={styles.helpIcon}>{icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={text.h3}>{title}</Text>
          <Text style={[text.bodyMuted, { marginTop: 4 }]}>{desc}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  helpRow: { flexDirection: 'row', alignItems: 'flex-start' },
  helpIcon: { fontSize: 22, marginRight: spacing.md, marginTop: 2 },
  privacyRow: { flexDirection: 'row', alignItems: 'flex-start' },
  version: { textAlign: 'center', color: colors.textSubtle, fontSize: 12 },
});
