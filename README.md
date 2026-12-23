# Labuan Efootball Champions League
Portal demo 1v1 dengan lima tab utama: Home, Competition, LECL.tv, Fantasy dan More. Competition mengandungi Jadual & keputusan, Table dan Bracket. More mengandungi Players, Stats, Grouping dan Format Kejohanan. LECL.tv dan Fantasy ialah paparan awal.

- Fasa liga: 36 slot individu, 8 lawan berbeza setiap pemain, 4 di tempat sendiri dan 4 di tempat lawan; 2 lawan dari setiap balang. Penjana tempatan menghasilkan 144 padanan contoh, bukan undian sebenar.
- 1–8 terus ke Pusingan 16; 9–24 ke play-off; 25–36 tersingkir. Semua pusingan kalah mati dari play-off hingga final guna Best of 3 ikut kemenangan: Game 1 dan 2 tanpa masa tambahan atau penalti; jika kemenangan sama, Game 3 guna masa tambahan dan penalti jika diperlukan. Pasangan bracket yang dipapar ialah contoh berseed.
- Kedudukan menggunakan mata, beza gol, gol, gol tempat lawan, kemenangan, kemenangan tempat lawan, serta jumlah mata, beza gol dan gol lawan. Jika masih seri, masukkan susunan yang diluluskan penganjur dalam `order`; kedudukan yang menjejaskan bracket tidak disahkan secara automatik.
- `data/individu.js` memuatkan nama, skor, metadata dan susunan yang disahkan. Fail 4v4 lama tidak dimuat dalam laman. Skor simulator berasingan daripada rekod pertandingan dan tidak disimpan selepas meninggalkan sesi pelayar.
- Ujian: `node tests/engine.test.cjs && node tests/ui.test.cjs`.

- Labuan flag: local SVG redraw based on [Jabatan Penerangan Malaysia](https://dbook.penerangan.gov.my/dbook/dmdocuments/bendera_negeri_dan_wilayah/files/downloads/bendera_negeri_dan_wilayah.pdf#page=84) and the [Wikimedia Commons flag reference](https://commons.wikimedia.org/wiki/File:Flag_of_Labuan.svg). Demo esports logos are original illustrations.
