import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function ScanScreen({ navigation }) {
  if (Platform.OS === 'web') {
    return <WebScanScreen navigation={navigation} />;
  }
  return <NativeScanScreen navigation={navigation} />;
}

function WebScanScreen({ navigation }) {
  const [value, setValue] = useState('');
  return (
    <View style={[styles.center, { backgroundColor: '#fff3cd' }]}>
      <Text style={styles.title}>Scanner indisponible sur Web</Text>
      <Text style={styles.subtitle}>
        Le scan caméra requiert un device physique (Android/iOS).
        Sur Web, vous pouvez quand même tester le flux : entrez ou collez
        un code ci-dessous pour pré-remplir un identifiant.
      </Text>
      <View style={styles.manual}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          placeholder="Ex. BEGIN:VCARD..."
          multiline
        />
        <Pressable
          style={[styles.btn, !value.trim() && { opacity: 0.5 }]}
          onPress={() =>
            value.trim() && navigation.replace('Edit', { scanned: value.trim() })
          }
          disabled={!value.trim()}
        >
          <Text style={styles.btnText}>Utiliser ce code</Text>
        </Pressable>
        <Pressable onPress={() => navigation.goBack()} style={styles.cancel}>
          <Text style={styles.cancelText}>Annuler</Text>
        </Pressable>
      </View>
    </View>
  );
}

function NativeScanScreen({ navigation }) {
  const [Camera, setCamera] = useState(null);

  useEffect(() => {
    let mounted = true;
    // require dynamique pour que le bundle Web n'inclue pas expo-camera
    // (le module natif n'a pas d'impl Web stable).
    require('expo-camera').then((mod) => {
      if (mounted) setCamera(mod);
    }).catch(() => {
      // fallback synchrone si jamais
      try {
        const mod = require('expo-camera');
        if (mounted) setCamera(mod);
      } catch (e) {
        if (mounted) setCamera({ __error: e });
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!Camera) {
    return (
      <View style={styles.center}>
        <Text>Chargement de la caméra…</Text>
      </View>
    );
  }

  if (Camera.__error) {
    return (
      <View style={styles.center}>
        <Text style={styles.denied}>
          Caméra indisponible : {String(Camera.__error?.message ?? Camera.__error)}
        </Text>
        <Pressable onPress={() => navigation.goBack()} style={styles.cancel}>
          <Text style={styles.cancelText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return <NativeCameraView navigation={navigation} Camera={Camera} />;
}

function NativeCameraView({ navigation, Camera }) {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text>Demande d'accès à la caméra…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.denied}>
          Accès à la caméra refusé. Activez-le dans les réglages pour scanner.
        </Text>
        <Pressable onPress={() => navigation.goBack()} style={styles.cancel}>
          <Text style={styles.cancelText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <Camera.CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: [
            'qr',
            'ean13',
            'ean8',
            'code128',
            'code39',
            'upc_a',
            'upc_e',
            'pdf417',
            'aztec',
            'datamatrix',
          ],
        }}
        onBarcodeScanned={
          scanned
            ? undefined
            : (event) => {
                setScanned(true);
                const data = event?.data ?? event?.nativeEvent?.data;
                if (data) navigation.replace('Edit', { scanned: String(data) });
              }
        }
      />
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.frame} />
        <Text style={styles.hint}>Visez un code-barres ou un QR code</Text>
      </View>
      {scanned ? (
        <Pressable style={styles.retry} onPress={() => setScanned(false)}>
          <Text style={styles.retryText}>Scanner à nouveau</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  subtitle: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
    marginBottom: 16,
  },
  manual: { width: '100%', maxWidth: 400 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  btn: {
    marginTop: 12,
    backgroundColor: '#1f6feb',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '600' },
  cancel: { marginTop: 12, padding: 8 },
  cancelText: { color: '#1f6feb' },
  denied: { textAlign: 'center', color: '#444', marginBottom: 12 },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 16,
  },
  hint: { color: '#fff', marginTop: 16 },
  retry: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#1f6feb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryText: { color: '#fff', fontWeight: '600' },
});