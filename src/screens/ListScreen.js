import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { listIdentifications } from '../db/database';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import PrimaryButton from '../ui/PrimaryButton';
import ScreenHeader from '../ui/ScreenHeader';
import { colors, radius, spacing, text } from '../ui/theme';

const CATEGORY_ICONS = {
  Personnel: '👤',
  Professionnel: '💼',
  Étudiant: '🎓',
  Membre: '🎟️',
  Autre: '🔖',
};

export default function ListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    const rows = await listIdentifications();
    setItems(rows);
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [load, navigation]);

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (it) =>
        (it.label || '').toLowerCase().includes(q) ||
        (it.full_name || '').toLowerCase().includes(q) ||
        (it.identifier || '').toLowerCase().includes(q) ||
        (it.category || '').toLowerCase().includes(q)
    );
  }, [items, query]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Mes identifiants"
        subtitle={`${items.length} enregistré${items.length > 1 ? 's' : ''}`}
      />

      {items.length > 0 ? (
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textSubtle} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher…"
            placeholderTextColor={colors.textSubtle}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={filtered.length === 0 ? styles.emptyWrap : { paddingBottom: 120 }}
        ListEmptyComponent={
          items.length === 0 ? (
            <EmptyState
              icon="🪪"
              title="Aucun identifiant pour l'instant"
              subtitle="Commencez par ajouter une carte, ou scannez un QR pour pré-remplir."
              action={
                <PrimaryButton
                  label="Ajouter un identifiant"
                  icon="＋"
                  onPress={() => navigation.navigate('Edit', {})}
                />
              }
            />
          ) : (
            <View style={{ padding: spacing.xl, alignItems: 'center' }}>
              <Text style={text.bodyMuted}>Aucun résultat pour « {query} »</Text>
            </View>
          )
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <Card onPress={() => navigation.navigate('Detail', { id: item.id })}>
            <View style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <Text style={{ fontSize: 24 }}>
                  {CATEGORY_ICONS[item.category] || '🪪'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={text.h3} numberOfLines={1}>{item.label}</Text>
                {item.full_name ? (
                  <Text style={[text.bodyMuted, { marginTop: 2 }]} numberOfLines={1}>
                    {item.full_name}
                  </Text>
                ) : null}
                {item.category ? (
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{item.category}</Text>
                  </View>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSubtle} />
            </View>
          </Card>
        )}
      />

      <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigation.navigate('Edit', {})}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    height: 44,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text, padding: 0 },
  emptyWrap: { flexGrow: 1 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  itemIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  tagText: { fontSize: 11, color: colors.primary, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },
});
