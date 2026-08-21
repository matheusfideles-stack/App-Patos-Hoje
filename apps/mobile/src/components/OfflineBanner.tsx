import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { typeScale } from '../theme/typography';

/** Barra "Você está offline" — os conteúdos em cache continuam acessíveis. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOffline(state.isConnected === false);
    });
    return unsubscribe;
  }, []);

  if (!offline) return null;
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Text style={styles.text}>Você está offline. Mostrando conteúdos salvos.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#B23B3B', paddingVertical: 6, paddingHorizontal: 16 },
  text: { color: '#FFFFFF', fontSize: typeScale.caption, fontWeight: '600', textAlign: 'center' },
});
