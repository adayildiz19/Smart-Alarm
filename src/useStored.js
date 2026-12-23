import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function useStored(key) {
  const [liste, setListe] = useState([]);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((v) => {
        if (v) setListe(JSON.parse(v));
        setHazir(true); // okuma başarısızsa üzerine yazılmaz
      })
      .catch(() => Alert.alert('Hata', 'Kayıtlar okunamadı. Uygulamayı yeniden açın.'));
  }, [key]);

  useEffect(() => {
    if (hazir) {
      AsyncStorage.setItem(key, JSON.stringify(liste)).catch(() =>
        Alert.alert('Hata', 'Değişiklik kaydedilemedi.')
      );
    }
  }, [key, liste, hazir]);

  return [liste, setListe, hazir];
}
