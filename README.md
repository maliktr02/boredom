# boredom

Klasik zekâ ve tahta oyunları merkezi — tamamen çevrimdışı, reklamsız,
hesapsız, açık kaynak. Tek indirme, tüm platformlar.

**Stack:** TypeScript + React (Vite) · Mobil: Capacitor (Android öncelikli) ·
Masaüstü: Tauri (planlı)

## Oyunlar

| Oyun | Durum |
| --- | --- |
| 2048 | ✅ oynanabilir (sürükle/kaydır + klavye, geri alma, rekor) |
| Sudoku | 🚧 planlı |
| Mayın Tarlası | 🚧 planlı |
| Satranç (çevrimdışı yapay zekâ + 2 kişilik) | 🚧 planlı |

Sonraki: Reversi, Mahjong Solitaire, Klondike, Amiral Battı…

## Geliştirme

```sh
npm install
npm run dev          # tarayıcıda geliştirme (http://localhost:5173)
npm test             # oyun kuralları birim testleri
npm run build        # tip kontrolü + web derlemesi
```

### Android (APK)

```sh
npm run sync         # build + cap sync
npm run apk          # debug APK üretir → android/app/build/outputs/apk/debug/
```

Gereksinimler: Android SDK (`ANDROID_HOME`), JDK 21+.

## Mimari

- `src/games/<oyun>/logic.ts` — saf, framework'ten bağımsız kurallar (test edilebilir)
- `src/games/<oyun>/store.ts` — zustand durumu + kalıcı kayıt (localStorage)
- `src/platform/bridge.ts` — tek platform köprüsü; oyun kodu **asla**
  `@capacitor/*` veya Tauri API'sını doğrudan import etmez
- `src/i18n/` — TR/EN; yeni diller ARB mantığıyla genişletilir
- Tema: `#e7e2d8` / `#24282e` temel tonları, açık/koyu/sistem

## Lisans

Açık kaynak (lisans seçimi bekleniyor).
