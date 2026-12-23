import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const { DATE, WEEKLY } = Notifications.SchedulableTriggerInputTypes;

export async function hazirla() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('alarm', {
      name: 'Alarmlar',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'default',
      vibrationPattern: [0, 500, 400, 500, 400, 500],
      audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM },
    });
    await Notifications.setNotificationChannelAsync('hatirlatici', {
      name: 'Hatırlatıcılar',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  await Notifications.setNotificationCategoryAsync('alarm', [
    { identifier: 'ERTELE', buttonTitle: 'Ertele', options: { opensAppToForeground: true } },
    { identifier: 'KAPAT', buttonTitle: 'Kapat', options: { opensAppToForeground: true } },
  ]);
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

export function sonrakiZaman(saat, gunler = [], simdi = new Date()) {
  const [h, m] = saat.split(':').map(Number);
  for (let i = 0; i <= 7; i++) {
    const t = new Date(simdi);
    t.setDate(t.getDate() + i);
    t.setHours(h, m, 0, 0);
    if (t > simdi && (!gunler.length || gunler.includes(t.getDay()))) return t;
  }
  return null;
}

const alarmIcerigi = (a) => ({
  title: a.baslik,
  body: `${a.saat} alarmı`,
  sound: 'default',
  categoryIdentifier: 'alarm',
  data: { alarmId: a.id },
});

export function ertele(a) {
  return Notifications.scheduleNotificationAsync({
    identifier: `ertele-${a.id}`,
    content: alarmIcerigi(a),
    trigger: {
      type: DATE,
      date: new Date(Date.now() + (a.ertelemeDakikasi || 5) * 60000),
      channelId: 'alarm',
    },
  });
}

async function planla(alarmlar, hatirlaticilar) {
  // Bekleyen ertelemeler, alarmı hâlâ duruyorsa korunur
  const bekleyen = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of bekleyen) {
    const id = n.identifier;
    if (id.startsWith('ertele-') && alarmlar.some((a) => `ertele-${a.id}` === id)) continue;
    await Notifications.cancelScheduledNotificationAsync(id);
  }

  for (const a of alarmlar.filter((x) => x.aktif)) {
    const [hour, minute] = a.saat.split(':').map(Number);
    if (a.tekrarGunleri?.length) {
      for (const gun of a.tekrarGunleri) {
        await Notifications.scheduleNotificationAsync({
          content: alarmIcerigi(a),
          trigger: { type: WEEKLY, weekday: gun + 1, hour, minute, channelId: 'alarm' },
        });
      }
    } else if (a.tetik > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        content: alarmIcerigi(a),
        trigger: { type: DATE, date: new Date(a.tetik), channelId: 'alarm' },
      });
    }
  }

  for (const h of hatirlaticilar) {
    const date = new Date(h.tarih);
    if (h.tamamlandi || date <= new Date()) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: h.baslik, body: h.aciklama || 'Hatırlatıcı', sound: 'default' },
      trigger: { type: DATE, date, channelId: 'hatirlatici' },
    });
  }
}

// Art arda değişikliklerde planlamalar sırayla çalışır
let kuyruk = Promise.resolve();
export function esitle(alarmlar, hatirlaticilar) {
  kuyruk = kuyruk.then(() => planla(alarmlar, hatirlaticilar)).catch(console.warn);
  return kuyruk;
}
