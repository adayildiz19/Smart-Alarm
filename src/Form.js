import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, View, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { s, renk, Dugme, saatYaz } from './ui';
import { sonrakiZaman } from './notifications';

export const GUNLER = [[1, 'Pzt'], [2, 'Sal'], [3, 'Çar'], [4, 'Per'], [5, 'Cum'], [6, 'Cmt'], [0, 'Paz']];

export default function Form({ tur, kayit, onKaydet, onKapat }) {
  const alarm = tur === 'alarm';
  const [baslik, setBaslik] = useState(kayit?.baslik ?? '');
  const [aciklama, setAciklama] = useState(kayit?.aciklama ?? '');
  const [tarih, setTarih] = useState(() => {
    if (kayit?.tarih) return new Date(kayit.tarih);
    if (kayit?.saat) return sonrakiZaman(kayit.saat);
    return new Date(Date.now() + 3600000);
  });
  const [gunler, setGunler] = useState(kayit?.tekrarGunleri ?? []);
  const [erteleme, setErteleme] = useState(kayit?.ertelemeDakikasi ?? 5);
  const [secici, setSecici] = useState(null); // 'date' | 'time'

  function kaydet() {
    if (!baslik.trim()) return Alert.alert('Başlık gerekli', 'Kaydetmek için bir başlık yazın.');
    if (!alarm && tarih <= new Date()) return Alert.alert('Zaman geçmiş', 'İleri bir tarih ve saat seçin.');
    const ortak = { id: kayit?.id ?? Date.now().toString(), baslik: baslik.trim() };
    if (alarm) {
      const saat = saatYaz(tarih);
      onKaydet({
        ...ortak, saat, tekrarGunleri: gunler, ertelemeDakikasi: erteleme,
        aktif: true, tetik: sonrakiZaman(saat).getTime(),
      });
    } else {
      onKaydet({ ...ortak, aciklama: aciklama.trim(), tarih: tarih.toISOString(), tamamlandi: false });
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={onKapat}>
      <SafeAreaView style={s.ekran}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
            <Text style={s.baslik}>{kayit ? 'Düzenle' : alarm ? 'Yeni alarm' : 'Yeni hatırlatıcı'}</Text>
            <TextInput style={s.girdi} placeholder="Başlık" placeholderTextColor={renk.soluk} value={baslik} onChangeText={setBaslik} maxLength={60} />
            {!alarm && (
              <>
                <TextInput style={s.girdi} placeholder="Açıklama" placeholderTextColor={renk.soluk} value={aciklama} onChangeText={setAciklama} multiline />
                <Dugme ad={tarih.toLocaleDateString('tr-TR')} onPress={() => setSecici('date')} />
              </>
            )}
            <Dugme ad={`Saat: ${saatYaz(tarih)}`} onPress={() => setSecici('time')} />
            {secici && (
              <DateTimePicker
                value={tarih}
                mode={secici}
                is24Hour
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(e, d) => {
                  if (Platform.OS === 'android') setSecici(null);
                  if (e.type !== 'dismissed' && d) setTarih(d);
                }}
              />
            )}
            {alarm && (
              <>
                <Text style={s.yazi}>Tekrar günleri</Text>
                <View style={s.satir}>
                  {GUNLER.map(([id, ad]) => (
                    <Dugme key={id} ad={ad} secili={gunler.includes(id)}
                      onPress={() => setGunler((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]))} />
                  ))}
                </View>
                <Text style={s.yazi}>Erteleme süresi</Text>
                <View style={s.satir}>
                  {[5, 10, 15].map((dk) => (
                    <Dugme key={dk} ad={`${dk} dk`} secili={erteleme === dk} onPress={() => setErteleme(dk)} />
                  ))}
                </View>
              </>
            )}
            <Dugme ad="Kaydet" secili onPress={kaydet} />
            <Dugme ad="Vazgeç" onPress={onKapat} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
