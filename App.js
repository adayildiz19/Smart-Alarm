import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Switch, Pressable, Alert, Linking } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import useStored from '../SmartAlarmApp/src/useStored';
import Form, { GUNLER } from '../SmartAlarmApp/src/Form';
import { s, renk, Dugme, saatYaz } from '../SmartAlarmApp/src/ui';
import { hazirla, esitle, ertele, sonrakiZaman } from '../SmartAlarmApp/src/notifications';

export default function App() {
  const [alarmlar, setAlarmlar, alarmHazir] = useStored('@smartalarm_alarmlar');
  const [notlar, setNotlar, notHazir] = useStored('@smartalarm_hatirlaticilar');
  const [sekme, setSekme] = useState('alarm');
  const [form, setForm] = useState(null); // { kayit }
  const [izin, setIzin] = useState(null);
  const [simdi, setSimdi] = useState(new Date());
  const yanit = Notifications.useLastNotificationResponse();
  const hazir = alarmHazir && notHazir;

  useEffect(() => {
    hazirla().then(setIzin).catch(() => setIzin(false));
    const t = setInterval(() => setSimdi(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (hazir && izin) esitle(alarmlar, notlar);
  }, [alarmlar, notlar, hazir, izin]);

  // Çalmış tek seferlik alarmları kapat
  useEffect(() => {
    const gecti = (a) => a.aktif && !a.tekrarGunleri?.length && !(a.tetik > simdi.getTime());
    if (alarmHazir && alarmlar.some(gecti)) {
      setAlarmlar((l) => l.map((a) => (gecti(a) ? { ...a, aktif: false } : a)));
    }
  }, [simdi, alarmlar, alarmHazir]);

  useEffect(() => {
    if (!yanit || !alarmHazir) return;
    const a = alarmlar.find((x) => x.id === yanit.notification.request.content.data?.alarmId);
    if (a && yanit.actionIdentifier === 'ERTELE') ertele(a);
    Notifications.dismissNotificationAsync(yanit.notification.request.identifier);
    Notifications.clearLastNotificationResponse?.();
  }, [yanit, alarmHazir]);

  const alarm = sekme === 'alarm';
  const liste = alarm ? alarmlar : [...notlar].sort((a, b) => a.tarih.localeCompare(b.tarih));
  const guncelle = alarm ? setAlarmlar : setNotlar;
  const degistir = (id, yama) => guncelle((l) => l.map((x) => (x.id === id ? { ...x, ...yama } : x)));

  const sil = (k) =>
    Alert.alert('Silinsin mi?', k.baslik, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => guncelle((l) => l.filter((x) => x.id !== k.id)) },
    ]);

  function kaydet(k) {
    guncelle((l) => (l.some((x) => x.id === k.id) ? l.map((x) => (x.id === k.id ? k : x)) : [...l, k]));
    setForm(null);
  }

  const siradaki = alarmlar
    .filter((a) => a.aktif)
    .map((a) => (a.tekrarGunleri?.length ? sonrakiZaman(a.saat, a.tekrarGunleri, simdi) : new Date(a.tetik)))
    .filter((t) => t > simdi)
    .sort((a, b) => a - b)[0];
  const dk = siradaki ? Math.ceil((siradaki - simdi) / 60000) : 0;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.ekran}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={s.icerik}>
          <Text style={s.dev}>{saatYaz(simdi)}</Text>
          <Text style={s.yazi}>
            {siradaki ? `Sonraki alarma ${Math.floor(dk / 60)} sa ${dk % 60} dk` : 'Kurulu alarm yok'}
          </Text>

          {izin === false && (
            <Dugme ad="Bildirim izni kapalı, alarmlar çalmaz. Ayarları aç" onPress={() => Linking.openSettings()} />
          )}

          <View style={s.satir}>
            <Dugme style={{ flex: 1 }} ad="Alarmlar" secili={alarm} onPress={() => setSekme('alarm')} />
            <Dugme style={{ flex: 1 }} ad="Hatırlatıcılar" secili={!alarm} onPress={() => setSekme('not')} />
          </View>

          {!hazir && <Text style={s.soluk}>Yükleniyor...</Text>}
          {hazir && !liste.length && (
            <Text style={s.soluk}>Henüz kayıt yok. Aşağıdaki düğmeyle ilkini ekleyin.</Text>
          )}

          {liste.map((k) => (
            <View key={k.id} style={s.kart}>
              <Pressable style={{ flex: 1 }} onPress={() => setForm({ kayit: k })} accessibilityHint="Düzenlemek için dokunun">
                {alarm && <Text style={[s.saat, !k.aktif && { color: renk.soluk }]}>{k.saat}</Text>}
                <Text style={[s.yazi, k.tamamlandi && { textDecorationLine: 'line-through' }]}>{k.baslik}</Text>
                <Text style={s.soluk}>
                  {alarm
                    ? GUNLER.filter(([g]) => k.tekrarGunleri?.includes(g)).map(([, ad]) => ad).join(', ') || 'Bir kez'
                    : `${new Date(k.tarih).toLocaleDateString('tr-TR')} ${saatYaz(new Date(k.tarih))}`}
                </Text>
                {!!k.aciklama && <Text style={s.soluk}>{k.aciklama}</Text>}
              </Pressable>
              {alarm ? (
                <Switch
                  value={k.aktif}
                  trackColor={{ true: renk.vurgu, false: renk.cizgi }}
                  onValueChange={(aktif) => degistir(k.id, { aktif, tetik: sonrakiZaman(k.saat).getTime() })}
                />
              ) : (
                <Dugme ad="✓" secili={k.tamamlandi} onPress={() => degistir(k.id, { tamamlandi: !k.tamamlandi })} />
              )}
              <Pressable onPress={() => sil(k)} hitSlop={12}>
                <Text style={{ color: renk.sil }}>Sil</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
        <View style={{ padding: 16 }}>
          <Dugme secili ad={alarm ? 'Alarm ekle' : 'Hatırlatıcı ekle'} onPress={() => hazir && setForm({ kayit: null })} />
        </View>
        {form && <Form tur={sekme} kayit={form.kayit} onKaydet={kaydet} onKapat={() => setForm(null)} />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
