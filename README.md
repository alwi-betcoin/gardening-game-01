# 🌱 Kebun Empat Musim

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/alwi-betcoin/gardening-game-01/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/alwi-betcoin/gardening-game-01/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sebuah game berkebun kecil yang hidup sepanjang tahun, dibuat untuk bounty
make.fun **"Make the best gardening game"** (best-gardening-game-20261201-2200).
Vanilla JavaScript + canvas 2D, tanpa library, tanpa network — semua art digambar
di canvas dan semua suara disintesis dengan WebAudio.

## Cara bermain

Tanam 6 tanaman di 24 petak bedengan, siram setiap hari, dan panen saat matang.
Tanaman hanya tumbuh di pergantian hari bila tanahnya lembap; tanaman yang
kering dua hari akan layu (siram lagi untuk memulihkannya). Hujan menyiram
semua petak gratis.

- **Tanam**: pilih benih (klik baris benih atau tombol `1`–`6`), lalu klik petak kosong.
- **Siram**: alat penyiram (`W`), lalu klik petak. Tanah yang lembap tampak lebih gelap.
- **Panen**: alat panen (`H`), lalu klik tanaman yang sudah bertanda `✦ PANEN`.
- **Jual**: tombol Jual atau `S` — panen dijual jadi koin untuk membeli benih baru.
- **Akhiri hari**: `Spasi` atau tombol Akhiri Hari. Cuaca diundi setiap hari.
- **Lainnya**: `B` pilih benih, `M` bisu, `P` jeda, `R` mulai ulang.

## Musim

Satu tahun terdiri dari 4 musim × 8 hari: **Semi 🌸, Panas ☀️, Gugur 🍂, Dingin ❄️**.
Kalender 32 hari selalu terlihat di layar. Setiap tanaman punya musim favorit
yang membuat harga jualnya 1,5× — jadi ada pilihan nyata: tanam apa sekarang?
Musim Dingin memperlambat semua pertumbuhan menjadi setengah, kecuali Wortel
dan Labu yang tahan dingin.

## Tanaman

| Tanaman | Tumbuh | Harga benih | Harga jual | Musim favorit |
| --- | --- | --- | --- | --- |
| Wortel | 2 hari | 3 | 6 | Dingin ❄️ |
| Tomat | 3 hari | 5 | 11 | Panas ☀️ |
| Cabai | 4 hari | 6 | 14 | Panas ☀️ |
| Labu | 5 hari | 8 | 18 | Gugur 🍂 |
| Stroberi | 4 hari | 7 | 16 | Semi 🌸 |
| Bunga Matahari | 6 hari | 9 | 20 | Panas ☀️ |

Empat misi memberi bonus koin: panen 10 Wortel, panen 25 tanaman, raih 200 koin,
dan panen 5 Stroberi. Skor akhir = koin + total panen.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Screenshot deterministik: `?shot=start|play|harvest|season&seed=1` memainkan
aturan asli secara autopilot dari seed yang sama, sehingga tiap screenshot
adalah keadaan game nyata yang bisa direproduksi.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
