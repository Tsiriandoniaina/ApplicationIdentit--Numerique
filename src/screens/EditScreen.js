import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { createIdentification, getIdentification, updateIdentification } from '../db/database';
import PrimaryButton from '../ui/PrimaryButton';
import { colors, radius, spacing, text } from '../ui/theme';

const CATEGORIES = ['Personnel', 'Professionnel', 'Étudiant', 'Membre', 'Autre'];

export default function EditScreen({ route, navigation }) {
  const { id, scanned } = route.params ?? {};
  const isEdit = id != null;
  const [form, setForm] = useState({
    label: '',
    full_name: '',
    identifier: '',
    category: 'Personnel',
    notes: '',
    scanned_payload: '',
    photo_uri: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id == null) return;
    getIdentification(id).then((row) => {
      if (row) {
        const { id: _id, created_at, updated_at, ...rest } = row;
        setForm({
          label: rest.label ?? '',
          full_name: rest.full_name ?? '',
          identifier: rest.identifier ?? '',
          category: rest.category ?? 'Personnel',
          notes: rest.notes ?? '',
          scanned_payload: rest.scanned_payload ?? '',
          photo_uri: rest.photo_uri ?? '',
        });
      }
    });
  }, [id]);

  useEffect(() => {
    if (scanned && !form.scanned_payload) {
      setForm((f) => ({
        ...f,
        scanned_payload: scanned,
        label: f.label || scanned.slice(0, 40),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanned]);

  const setField = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission refusée', 'Autorisez l’accès aux photos dans les réglages.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      setForm((f) => ({ ...f, photo_uri: result.assets[0].uri }));
    }
  };

  const save = async () => {
    if (!form.label.trim()) {
      Alert.alert('Champ requis', 'Donnez au moins un libellé à cet identifiant.');
      return;
    }
    setSaving(true);
    try {
      if (isEdit) await updateIdentification(id, form);
      else await createIdentification(form);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erreur', String(e?.message ?? e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}>
      <Text style={text.h2}>{isEdit ? 'Modifier' : 'Nouvel identifiant'}</Text>
      <Text style={[text.bodyMuted, { marginTop: 4 }]}>
        Renseignez les informations, ou scannez un code depuis l'onglet Scanner.
      </Text>

      <Section title="Identité">
        <Field label="Libellé" placeholder="Ex. Carte d'étudiant" value={form.label} onChangeText={setField('label')} required />
        <Field label="Nom complet" placeholder="Prénom Nom" value={form.full_name} onChangeText={setField('full_name')} />
        <Field label="Identifiant / numéro" placeholder="Ex. 1234567" value={form.identifier} onChangeText={setField('identifier')} />
      </Section>

      <Section title="Catégorie">
        <View style={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = form.category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setField('category')(c)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Détails">
        <Field
          label="Notes"
          placeholder="Remarques, dates d'expiration, etc."
          value={form.notes}
          onChangeText={setField('notes')}
          multiline
        />
        <Field
          label="Code scanné"
          placeholder="(vide — utilisez l'onglet Scanner)"
          value={form.scanned_payload}
          onChangeText={setField('scanned_payload')}
        />
        <Pressable style={styles.photoBtn} onPress={pickPhoto}>
          <Ionicons name={form.photo_uri ? 'image' : 'camera-outline'} size={20} color={colors.primary} />
          <Text style={styles.photoBtnText}>
            {form.photo_uri ? 'Changer la photo' : 'Ajouter une photo'}
          </Text>
        </Pressable>
        {form.photo_uri ? (
          <Text style={[text.small, { marginTop: 6 }]} numberOfLines={1}>
            {form.photo_uri}
          </Text>
        ) : null}
      </Section>

      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        <PrimaryButton label={saving ? 'Enregistrement…' : isEdit ? 'Enregistrer' : 'Créer'} icon="✓" onPress={save} disabled={saving} />
        <PrimaryButton label="Annuler" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScrollView>
  );
}

function Section({ title, children }) {
  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text style={[text.caption, { marginBottom: spacing.sm }]}>{title}</Text>
      <View style={styles.sectionBox}>{children}</View>
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, multiline, required }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[text.caption, { marginBottom: 4 }]}>
        {label}{required ? ' *' : ''}
      </Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.pill, backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  photoBtnText: { color: colors.primary, fontWeight: '600' },
});
