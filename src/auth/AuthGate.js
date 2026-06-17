import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export default function AuthGate({ children }) {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Sur Web, pas de biométrie native.
      if (Platform.OS === 'web') {
        if (!cancelled) setStatus('unlocked');
        return;
      }
      try {
        const LocalAuthentication = require('expo-local-authentication').default;
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (!cancelled) {
          setStatus(hasHardware && isEnrolled ? 'locked' : 'unlocked');
        }
      } catch (e) {
        if (!cancelled) {
          setError(String(e));
          setStatus('unlocked');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const authenticate = async () => {
    try {
      setError(null);
      const LocalAuthentication = require('expo-local-authentication').default;
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Déverrouiller vos identifications',
        cancelLabel: 'Annuler',
        fallbackLabel: 'Utiliser le code',
      });
      if (result.success) setStatus('unlocked');
      else if (result.error && result.error !== 'user_cancel') setError(result.error);
    } catch (e) {
      setError(String(e));
    }
  };

  if (status === 'checking') {
    return null;
  }

  if (status === 'unlocked') {
    return children;
  }

  return (
    <View style={styles.center}>
      <Text style={styles.title}>IdentificationApp</Text>
      <Text style={styles.subtitle}>
        Authentification requise pour accéder à vos identifiants.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={authenticate}
      >
        <Text style={styles.buttonText}>Déverrouiller</Text>
      </Pressable>
      <Pressable onPress={() => setStatus('unlocked')} style={styles.skip}>
        <Text style={styles.skipText}>Continuer sans biométrie</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 14, textAlign: 'center', color: '#444', marginBottom: 24 },
  error: { color: '#c00', marginBottom: 12, textAlign: 'center' },
  button: {
    backgroundColor: '#1f6feb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonPressed: { opacity: 0.7 },
  buttonText: { color: '#fff', fontWeight: '600' },
  skip: { marginTop: 16, padding: 8 },
  skipText: { color: '#1f6feb' },
});
