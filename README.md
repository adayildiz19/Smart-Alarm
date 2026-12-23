# SmartAlarmApp

React Native (Expo) ile geliştirilmiş akıllı alarm ve hatırlatıcı uygulaması.

## Özellikler

* **Alarm / Hatırlatıcı Formu:** Yeni alarm oluşturma ve düzenleme (`src/Form.js`).
* **Bildirim Yönetimi:** Yerel/zamanlanmış bildirim akışı (`src/notifications.js`).
* **Kalıcı Veri Saklama:** Kullanıcı kayıtlarının cihazda tutulması (`src/useStored.js`).
* **Arayüz Bileşenleri:** Modüler UI yapısı (`src/ui.js` ve `App.js`).

## Proje Yapısı

```text
SmartAlarmApp/
├── .claude/
├── assets/
├── src/
│   ├── Form.js
│   ├── notifications.js
│   ├── ui.js
│   └── useStored.js
├── AGENTS.md
├── App.js
├── app.json
├── index.js
├── package.json
└── package-lock.json
```

## Kurulum ve Çalıştırma

1. Depoyu klonlayın:
   ```bash
   git clone <repo-url>
   cd SmartAlarmApp
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Geliştirme sunucusunu başlatın:
   ```bash
   npx expo start
   ```

Android veya iOS emülatöründe açmak ya da fiziksel cihazda **Expo Go** ile QR kodu taramak için terminaldeki kısayolları kullanabilirsiniz.

## Yapılandırma Notları

* Uygulama meta verileri ve izin ayarları `app.json` üzerinden yönetilir.
* Hassas anahtarlar veya ortam değişkenleri varsa repoya eklenmemeli, `.gitignore` kapsamında tutulmalıdır.

## Katkı Sağlama

1. Yeni bir dal (branch) açın: `git checkout -b ozellik/aciklama`
2. Değişikliklerinizi commit edin: `git commit -m "feat: kısa açıklama"`
3. Dalı uzak depoya gönderin ve Pull Request açın.

## Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakın.
