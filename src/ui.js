import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';

export const renk = {
  zemin: '#17152B', kart: '#242141', cizgi: '#37335C',
  yazi: '#F6F3FF', soluk: '#ABA6CC', vurgu: '#FFB547', sil: '#FF7B8A',
};

export const saatYaz = (d) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export function Dugme({ ad, onPress, secili, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!secili }}
      onPress={onPress}
      style={({ pressed }) => [s.dugme, secili && s.secili, pressed && { opacity: 0.7 }, style]}
    >
      <Text style={[s.dugmeYazi, secili && { color: renk.zemin }]}>{ad}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: renk.zemin },
  icerik: { padding: 20, gap: 12 },
  dev: { color: renk.vurgu, fontSize: 68, fontWeight: '200', fontVariant: ['tabular-nums'] },
  baslik: { color: renk.yazi, fontSize: 22, fontWeight: '700' },
  yazi: { color: renk.yazi, fontSize: 16 },
  soluk: { color: renk.soluk, fontSize: 13, marginTop: 3 },
  saat: { color: renk.yazi, fontSize: 36, fontWeight: '300' },
  kart: { backgroundColor: renk.kart, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  satir: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dugme: { minHeight: 48, minWidth: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: renk.cizgi, alignItems: 'center', justifyContent: 'center' },
  secili: { backgroundColor: renk.vurgu },
  dugmeYazi: { color: renk.yazi, fontWeight: '600' },
  girdi: { backgroundColor: renk.kart, color: renk.yazi, borderRadius: 14, padding: 14, fontSize: 16 },
});
