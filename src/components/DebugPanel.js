import { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

let externalLog = null;
export function setExternalLogger(fn) {
  externalLog = fn;
}
export function logExternal(label, err) {
  if (externalLog) externalLog(label, err);
  if (typeof console !== 'undefined') {
    console.error(`[${label}]`, err);
  }
}

export default function DebugPanel() {
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(false);

  // Stabilité : on enregistre le logger une seule fois, à vie du module.
  useEffect(() => {
    setExternalLogger((label, err) => {
      setEntries((prev) => {
        const next = [
          {
            ts: new Date().toISOString(),
            label,
            message: String(err?.message ?? err),
            stack: err?.stack ? String(err.stack) : '',
          },
          ...prev,
        ];
        if (next.length > 50) next.length = 50;
        return next;
      });
    });
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const clear = useCallback(() => setEntries([]), []);

  return (
    <>
      <Pressable
        style={[styles.fab, entries.length > 0 && styles.fabHasErrors]}
        onPress={() => setOpen(true)}
      >
        <Text style={styles.fabText}>
          {entries.length > 0 ? `⚠ ${entries.length}` : 'Logs'}
        </Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Journal d'erreurs ({entries.length})</Text>
            <Pressable onPress={close} style={styles.closeBtn}>
              <Text style={styles.closeText}>Fermer</Text>
            </Pressable>
          </View>
          <ScrollView style={styles.scroll}>
            {entries.length === 0 ? (
              <Text style={styles.empty}>Aucune erreur enregistrée.</Text>
            ) : (
              entries.map((e, i) => (
                <View key={`${e.ts}-${i}`} style={styles.entry}>
                  <Text style={styles.entryTs}>{e.ts}</Text>
                  <Text style={styles.entryLabel}>{e.label}</Text>
                  <Text style={styles.entryMsg}>{e.message}</Text>
                  {e.stack ? <Text style={styles.entryStack}>{e.stack}</Text> : null}
                </View>
              ))
            )}
          </ScrollView>
          {entries.length > 0 ? (
            <Pressable onPress={clear} style={styles.clear}>
              <Text style={styles.clearText}>Vider le journal</Text>
            </Pressable>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    backgroundColor: '#444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    zIndex: 9999,
  },
  fabHasErrors: { backgroundColor: '#c0392b' },
  fabText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  modal: { flex: 1, backgroundColor: '#0e0e10', padding: 12, paddingTop: 60 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  closeBtn: { padding: 8 },
  closeText: { color: '#1f6feb' },
  scroll: { flex: 1 },
  empty: { color: '#888', textAlign: 'center', marginTop: 40 },
  entry: {
    backgroundColor: '#1b1b1f',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  entryTs: { color: '#888', fontSize: 10 },
  entryLabel: { color: '#ff6b6b', fontWeight: '700', marginTop: 2 },
  entryMsg: { color: '#fff', marginTop: 2 },
  entryStack: {
    color: '#888',
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 10,
    marginTop: 4,
  },
  clear: { padding: 12, alignItems: 'center', marginTop: 8 },
  clearText: { color: '#1f6feb' },
});
