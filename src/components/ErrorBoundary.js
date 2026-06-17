import { Component } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
    this._log = [];
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
    const entry = {
      ts: new Date().toISOString(),
      message: String(error?.message ?? error),
      stack: String(error?.stack ?? ''),
      componentStack: String(info?.componentStack ?? ''),
    };
    this._log.unshift(entry);
    if (this._log.length > 50) this._log.length = 50;
    if (typeof console !== 'undefined') {
      console.error('[ErrorBoundary]', error, info);
    }
  }

  logExternal = (label, err) => {
    const entry = {
      ts: new Date().toISOString(),
      message: `[${label}] ${String(err?.message ?? err)}`,
      stack: err?.stack ? String(err.stack) : '',
      componentStack: '',
    };
    this._log.unshift(entry);
    if (this._log.length > 50) this._log.length = 50;
  };

  reset = () => {
    this.setState({ error: null, info: null });
  };

  render() {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Une erreur est survenue</Text>
          <Text style={styles.subtitle}>{String(this.state.error.message ?? this.state.error)}</Text>
          <ScrollView style={styles.scroll}>
            <Text style={styles.label}>Stack</Text>
            <Text style={styles.code}>{String(this.state.error.stack ?? '')}</Text>
            {this.state.info ? (
              <>
                <Text style={styles.label}>Component stack</Text>
                <Text style={styles.code}>{String(this.state.info.componentStack ?? '')}</Text>
              </>
            ) : null}
          </ScrollView>
          <Pressable style={styles.btn} onPress={this.reset}>
            <Text style={styles.btnText}>Réessayer</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1b1b1f',
    padding: 16,
    paddingTop: 60,
  },
  title: { color: '#ff6b6b', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#fff', marginTop: 4, marginBottom: 12 },
  scroll: { flex: 1, backgroundColor: '#000', borderRadius: 8, padding: 8 },
  label: { color: '#888', marginTop: 8, fontSize: 11, textTransform: 'uppercase' },
  code: { color: '#d0d0d0', fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier', fontSize: 11 },
  btn: { backgroundColor: '#1f6feb', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#fff', fontWeight: '600' },
});
