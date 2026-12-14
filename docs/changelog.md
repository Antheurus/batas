# batas Changelog

## v0.32.0 — Upgrade UX menyeluruh: custom dropdown & repo combobox, Command Palette ⌘K, Activity Log tanpa potong, Automated Test Suite (8 uji), & Live MCP Playground

- **Dropdown & Searchable Repo Combobox**: seluruh dropdown (`Last 24h`, `All clients`, `All events`, `Kind`, `50 / pg`, dll.) kini memakai popover custom dengan navigasi keyboard & tanda centang (bebas panah dobel native OS), ditambah **Searchable Repo Combobox** (ketik untuk filter 155+ repo lengkap dengan label Brighty/Personal & jumlah own/bound) di Simulator, filter Activity Log, dan editor `repos:` di Entry Inspector, plus toggle switch custom.
- **Navbar & Command Palette (`⌘K`)**: topbar diperbarui ke 6 tab (`Overview`, `Test Suite`, `Projects`, `Explorer`, `Activity`, `MCP & Health`) dengan sinkronisasi URL hash (aman di-reload/Back/Forward), pill status `MCP Live · 16.4k vec` tanpa PID mentah, dan **Command Palette (`Cmd+K` / `Ctrl+K`)** untuk loncat cepat ke halaman, aksi, 155 repo, dan pencarian live corpus.
- **Activity Log & Search/Filter**: kolom `Bytes` dan `Latency` tidak lagi terpotong di layar desktop (badge `Fired items` dibatasi maks 3 + `+N`), header kolom bisa di-sort (`Time`, `Bytes`, `Latency`), tersedia pagination (`Prev / Next`), active filter chips + tombol `Clear all`, tombol clear `×` + live debounce di semua kolom pencarian, serta **Log Event Inspector Drawer** saat mengklik baris log mana pun (termasuk filter cepat per `Session ID`).
- **Automated Test Suite (8 Uji Live)**: tab **Test Suite** kini punya mode uji otomatis 1-klik (`Run all 8 tests`) langsung terhadap corpus & `batasd` live (`8/8 PASSED`) lengkap dengan evidence detail dan tombol **Open in Simulator →** di setiap kasus.
- **Live MCP Tool Workbench**: tab **MCP & Health** kini menampilkan katalog 8 tool MCP (lengkap dengan badge `alwaysLoad` & `try live`), form eksekusi langsung untuk `recall`, `check`, `get`, dan `status`, tombol salin `curl` JSON-RPC, serta **Undo** pada notifikasi mute/unmute.

---

## v0.31.2 — Logo custom batas (icon, lockup light/dark, & favicon webapp)

- Mengganti ikon perisai generik dengan logo custom **batas** (squircle obsidian + bingkai isolasi putih tebal `[ ]` + inti belah-ketupat mint elektrik `#34F59E`) pada topbar dan `/favicon.svg` di `http://127.0.0.1:3481/`.
- Menyediakan aset siap pakai untuk portofolio di folder `assets/` (SVG + PNG 512×512 & lockup light/dark 821×344).

---

## v0.31.1 — Redesign tampilan Batas Workbench (Overview dashboard, grafik live 24 jam, slide-over drawer)

- Tampilan `http://127.0.0.1:3481/` dirombak total meninggalkan sidebar gelap + indigo generik ke top-bar obsidian bersih dengan tipografi `Plus Jakarta Sans` + `JetBrains Mono`.
- Halaman utama baru **Guardrail Overview** menampilkan 3 kartu KPI asimetris, grafik aktivitas hook 24 jam interaktif dari `hook.log.jsonl`, half-circle gauge budget konteks, vertical-tick barcode komposisi corpus, dan tabel isolasi seluruh repo lengkap dengan bar isolasi.
- Detail repo dan inspektor memori kini terbuka lewat **slide-over drawer** di sisi kanan (termasuk editor chip interaktif untuk tag `repos:`) tanpa kehilangan posisi tabel.

---

## v0.31.0 — Webapp Batas Workbench di http://127.0.0.1:3481/

- Kini tersedia webapp lokal `batas workbench` di `http://127.0.0.1:3481/` (berjalan di server HTTP yang sama dengan `/mcp`, bisa dibuka lewat `just ui` di repo `batas`).
- **Simulator**: uji langsung prompt, subagent brief, perintah Bash, edit file, atau balasan Stop untuk repo/worktree mana pun (tersedia 7 preset siap klik), lengkap dengan ringkasan isolasi (`own`, `bound`, `foreign walled off`), meter byte konteks, output Antigravity/Claude JSON, serta perbandingan vektor `batasd` strict hook vs cross-project recall.
- **Projects & Scope**: lihat seluruh repo (Brighty & Personal), daftar memori milik sendiri vs terikat `repos:` vs memori asing yang diblokir, plus tombol unbind langsung.
- **Memories & Rules Explorer**: cari lokal atau semantic (`batasd`), buka isi lengkap, edit tag `repos:` langsung ke file markdown (otomatis sync `batasd`), dan mute/unmute permanen.
- **Live Activity Log & Mutes/Health**: pantau `hook.log.jsonl` real-time (dengan auto-refresh 5 detik yang bisa dijeda), cek status `dev.batas.mcp` dan `batasd`, lihat batas injeksi aktif, dan kelola mute permanen.

---

## v0.30.0 — Isolasi memori ketat per-project di hook, bebas sampah lintas-project

- Hook `batas` (prompt, semantic, `Stop`, dan subagent) sekarang hanya menyuntik memori milik **project aktif** (termasuk subfolder dan git worktree-nya) serta memori dari project lain yang memang eksplisit men-tag `repos:` ke repo aktif. Memori dari project acak (`mendadak-pos`, `otofiliate`, `video-maker`, dll.) tidak lagi bocor ke repo lain seperti TurboEA / Brighty atau `cc-toriq`.
- Pencarian lintas-project tetap berfungsi penuh saat dibutuhkan secara eksplisit lewat `mcp__batas__recall`.
- Daftar kata pemicu mentah (` · triggers: ...`) tidak lagi ikut ditempel ke konteks AI saat memori disuntik, dan batas daftar tambahan dirapikan ke maksimal 5 baris (`maxMemories: 2` full body) agar konteks tetap ramping.
- Tidak perlu tindakan tambahan; `batasd` sudah disinkronkan dan perubahan langsung aktif di sesi berikutnya.

---

## v0.29.1 — Hook lintas-project cukup memberi satu baris pengingat recall

- Saat memulai sesi di repo yang punya keputusan lintas-project, hook `batas` sekarang hanya menampilkan satu baris pengingat singkat untuk memanggil `recall` bila relevan — tidak lagi langsung memuat daftar judul memori dari project lain di prompt pertama.
- Subagent juga tidak lagi ikut ketarik isi penuh memori lintas-project yang tidak relevan dengan brief-nya.
- Empat memori WA/DM/KITAPOS di `mendadak-pos` dan `video-maker` dilepas dari tag `repos: cc-toriq` sehingga tidak muncul di sesi `cc-toriq` kecuali kata pemicunya memang disebut.
- Tidak perlu tindakan tambahan; berlaku langsung di sesi berikutnya.

---

## v0.29.0 — Dukungan native hook Antigravity di batas

- Hook `batas` sekarang mendukung Antigravity secara native di `PreInvocation`, `PreToolUse`, `PostToolUse`, dan `Stop` dengan output strict protojson (tidak lagi butuh shim Python tambahan dan tidak gagal-buka karena key yang tidak dikenal).
- `PreInvocation` hanya berjalan sekali di awal turn (`invocationNum == 0`), `Stop` membaca balasan terakhir dari transkrip Antigravity (termasuk `transcript_full.jsonl` jika terpotong) dan hanya memblokir maksimal sekali saat `continuationActive` false, serta `PostToolUse` mencatat `batas.record` dan file yang disentuh shell tanpa menimpa output tool.
- Tidak perlu tindakan tambahan selain memulai sesi Antigravity baru agar `hooks.json` dan rule `batas-first.md` yang diperbarui aktif.

---

## v0.28.2 — Test suite no longer breaks on shell variables or a busy machine

- Internal change, no user-visible effect: `just check` ignores a `BATAS_TRIGGERS` exported in your shell, and the speed tests no longer fail when the machine is busy; they still fail if the hook really gets slower.

## v0.28.1 — Kelompok pembanding: sekarang bisa dilihat bagian mana yang benar-benar bekerja

- Sekitar 20% sesi sengaja tidak mendapat pengingat `recall` setelah tool gagal, dan sekitar 20% sesi lain mendapat `recall`/`check` yang masih tersembunyi di balik `ToolSearch`, seperti sebelum v0.28.0. Pembagiannya acak dan tetap per sesi.
- `just eval` bagian 5 sekarang membandingkan tiap perubahan dengan kelompok pembandingnya pada hari-hari yang sama. Jadi kalau angkanya naik, kelihatan apakah yang berjasa pengingatnya atau `alwaysLoad`-nya. Hanya sesi yang dimulai sejak 27 Nov 00:00 WIB yang dihitung.
- Satu hal yang belum bisa dipisah: deskripsi tool baru berlaku untuk semua sesi, jadi efeknya tetap tercampur.
- Harganya: 20% sesi tidak mendapat masing-masing perbaikan. Persentasenya bisa diubah lewat `BATAS_HOLDOUT_CUE` dan `BATAS_HOLDOUT_ALWAYSLOAD` (isi 0 untuk mematikan kelompok pembanding).
- Tidak perlu tindakan apa pun. Setelah sekitar dua minggu, jalankan `just eval` di repo batas dan baca baris "CONTROL GROUPS".

---

## v0.28.0 — Agent lebih sering bertanya ke batas sendiri, dan ada angkanya

- Baru di `just eval`: bagian 5 "Inisiatif". Bagian ini menghitung berapa kali agent memanggil `recall` atau `check` atas inisiatif sendiri, di dua momen yang paling penting: setelah sebuah tool gagal, dan sebelum perintah yang merusak seperti `reset --hard`, `push --force` atau `DROP TABLE`. Pakai `--cutover=<tanggal>` untuk membandingkan sebelum dan sesudah sebuah perubahan.
- Angka awal, 30 hari sampai 26 Nov, sebelum perubahan di bawah: setelah tool gagal, agent bertanya ke batas di 0,2% kasus (11 dari 6.151). Sebelum perintah destruktif: 0 dari 534. Dari 3.437 sesi, cuma 118 yang pernah bertanya ke batas sama sekali.
- `recall` dan `check` sekarang langsung tersedia di setiap sesi baru. Sebelumnya tool ini harus dimuat dulu lewat `ToolSearch`, dan langkah tambahan itu ada di 92 dari 118 sesi yang pernah memanggil batas.
- Setiap kali sebuah tool gagal, agent mendapat satu baris pengingat untuk memanggil `recall` dengan pesan error itu. Pengingat muncul sekali per jenis error dan paling banyak 5 kali per sesi. Pencariannya tetap ditulis agent sendiri, supaya pertanyaannya sesuai dengan apa yang ia pahami.
- `recall` sekarang juga menyebut memori yang terhubung lewat `[[link]]`, ke dua arah. Contohnya: sebuah keputusan, insiden yang melatarbelakanginya, dan memori lama yang ia gantikan muncul bersama.
- Tidak perlu tindakan apa pun. Perubahan ini berlaku di sesi Claude berikutnya. Untuk melihat apakah inisiatif agent naik, jalankan `just eval 7 --cutover=2026-11-26T00:00` di repo batas setelah beberapa hari kerja.

---

## v0.27.0 — just eval: rapor batas dengan angka yang bisa dicek, plus 4 rule baru dari kesalahan yang paling sering

- Baru: `just eval` di repo batas. Satu perintah, sekitar 4 menit, dan hasilnya empat angka dari 30 hari sesi asli: apakah kesalahan berkurang setelah agent diingatkan, apakah memori yang disuntik nyambung dengan permintaan, berapa banyak kesalahan berulang yang sudah punya rule, dan apakah hasilnya datang tepat waktu. Setiap angka disertai rentang kepercayaan 95% dan pembanding, dan setiap run dibandingkan dengan run sebelumnya.
- Angka pertama: kesalahan yang rule-nya sudah disuntik diulang di 11,3% sesi, sedangkan kesalahan tanpa rule diulang di 14,3%. Turunnya kecil (sekitar 3 poin) tapi terukur. Memori yang dipanggil kata pemicu relevan di sekitar 72% kasus menurut label tangan.
- Rule baru dan yang diperbarui: `grep` dan `find` di mesin ini dibungkus rtk, jadi `(` atau `{` di pola grep dan `find -exec` gagal (pakai `-F`, `/usr/bin/grep`, `/usr/bin/find`). Loop menunggu harus jalan di background. `python3` sistem tidak punya paket tambahan, jadi pakai `uv run --with`. Cek dulu kolom tabel sebelum query `psql`. Bersama-sama ini menaikkan porsi kesalahan berulang yang punya rule dari 38,6% jadi 49,5%.
- Kata pemicu yang terbukti noise dibuang dari 19 memori (misalnya 'video', 'kasir', 'handover'), dan alarm palsu `'1'` di trigger-audit sudah hilang.
- Label relevansi di `evals/relevance-labels.json` dibuat oleh agent. Kalau kamu mau angka relevansinya lebih bisa dipercaya, koreksi atau tambah label lewat `just eval-label`.

---

## v0.26.2 — Audit efektivitas batas bisa dijalankan lagi, dan laporannya tidak membocorkan password

- `just rule-audit`, `just effect-audit` dan `just lesson-mine` sempat mati semua gara-gara satu link folder sesi lama yang sudah terhapus. Sekarang link seperti itu dilewati dan audit jalan sampai selesai.
- Laporan `just lesson-mine` sekarang menyamarkan password, token, key, URL database dan header Authorization yang terbawa di contoh perintahnya.
- Yang perlu kamu lakukan: ganti password database prod salesos. Laporan versi lama sempat mencetaknya ke dalam satu sesi agent.

---

## v0.26.1 — Pengingat progress/changelog tidak lagi menyalahkan sesi yang tidak mengubah apa-apa

- Kalau dua sesi Claude bekerja di repo yang sama, file yang diedit satu sesi bisa ikut tercatat sebagai editan sesi lain yang kebetulan sedang menjalankan perintah Bash. Akibatnya, sesi yang tidak mengubah apa pun terus diblokir dan diminta menulis progress/changelog. Sekarang file yang sudah diklaim sesi lain tidak lagi ikut tercatat.
- Tidak ada yang perlu kamu lakukan.

## v0.26.0 — batas sekarang jalan juga di Cursor

- Di Cursor, batas sebelumnya tidak pernah memberi peringatan apa pun, karena Cursor menamai kejadiannya dengan cara lain. Sekarang batas mengenali nama-nama Cursor, jadi aturan dan catatan yang sama muncul saat agent menjalankan perintah, mengedit file, atau saat kamu mengirim pesan.
- Pemeriksaan isi jawaban terakhir agent belum bisa jalan di Cursor, karena Cursor tidak mengirim isi jawaban itu ke hook.
- Tidak ada yang perlu dilakukan.

---

## v0.25.3 — Push tidak diblok lagi kalau isinya cuma commit lu sendiri

- Waktu ada sesi Claude lain aktif di repo yang sama, batas dulu memblok setiap push sampai agent menambahkan izin khusus. Agent jadi terbiasa selalu menambahkan izin itu, sehingga pengamannya tidak berguna. Sekarang batas memeriksa isi push: kalau semua commit-nya dibuat sesi itu sendiri, push langsung jalan. Kalau ada commit sesi lain ikut terbawa, tetap diblok.
- Pengecekan git yang dijalankan batas di belakang layar tidak lagi mengunci index repo, jadi tidak bisa bikin `git commit` di sesi lain gagal dengan pesan index.lock.
- Catatan per sesi milik batas sekarang disimpan utuh sekaligus, jadi tidak bisa rusak setengah jalan kalau prosesnya terhenti di tengah.
- Tidak ada yang perlu dilakukan.

---

## v0.25.2 — batas nggak mati lagi gara-gara gangguan baca folder sesaat

- Server batas bersama dulu bisa mati sendiri kalau macOS memotong pembacaan folder sumbernya sesaat. Akibatnya alat batas di semua sesi Claude ikut putus. Sekarang gangguan sesaat itu cuma dilewati dan dicatat di log, servernya tetap hidup.
- Tidak ada yang perlu dilakukan.

---

## v0.25.1 — `just rule-audit`: daftar NEVER FIRED tidak lagi penuh item tanpa pola

- Daftar NEVER FIRED sekarang hanya memuat aturan yang punya pola cmd/path/code dan tidak pernah menyala. Item every-turn yang tabel trigger-nya sengaja kosong tidak ikut lagi (sebelumnya 79 dari 80 baris), jadi sinyal sungguhan seperti `lessons:C12` terlihat.
- Tidak ada perubahan perilaku hook; hanya laporan audit.

## v0.25.0 — `just delivery-check`: cek ulang apakah aturan global yang dipindah masih sampai ke agen

- Satu perintah, `just delivery-check`, menjalankan 6 sesi `claude -p` (4 aturan global yang dipindah atau dikonversi di Fase 2-3, ditambah 2 kontrol). Tiap sesi hanya membuka satu file tak berbahaya di folder sementara pada path fixture aturan itu, lalu harus mengutip aturan yang masuk ke konteksnya.
- Hasil disimpan ke `.delivery-eval-rules.json`. Run berikutnya dengan set kasus yang sama keluar dengan kode 1 dan menyebut kasus yang turun, atau kontrol yang ikut mengutip aturan. Run pertama hanya menyimpan baseline.
- Run pertama (2026-10-19): 2 dari 4 aturan sampai, kontrol bersih 2 dari 2. `cs:20` dan `ver:3` belum sampai dan dicatat sebagai temuan, pemicunya tidak diubah.
- Dijalankan manual setelah memindah aturan, bukan terjadwal, dan tidak ada di `just check`.
- Perbaikan penilaian: yang dinilai kini sampai-tidaknya aturan ke sesi (id `### <id>` dari blok hook), bukan opini model soal aturan mana yang "khusus" untuk file itu. `cs:20` dan `ver:3` yang gagal di run pertama ternyata sudah diinjeksi hook; run ulang (6 sesi) menunggu user dan menjadi baseline baru. `bun scripts/delivery-eval.ts --precheck` menjalankan hook asli tanpa sesi.

---

## v0.24.0 — Enam file aturan always-on terakhir kini bernomor, teks lengkapnya datang dari batas

- `gitnexus-first.md`, `batas-first.md`, `primitive.md`, `progress-changelog.md`, `commit-message.md` dan `python-c-over-bash.md` kini bernomor permanen (`gnx:N`, `bf:N`, `prim:N`, `pc:N`, `cm:N`, `py:N`). Teks lengkap tiap butir ada di `~/.claude/references/rules-full/` dan disuntikkan batas saat pemicunya menyala, misalnya `npx gitnexus clean` memunculkan `gnx:9`, `just mcp-status` memunculkan `bf:11`.
- Semua nama alat, perintah, path, angka dan format tetap di baris always-on: baris `ToolSearch` GitNexus dan batas tidak berubah satu byte pun, begitu juga template commit, format header progress/changelog, dan perintah sapu env yang menyamarkan nilai.
- Karena enam file ini sudah ringkas, korpus always-on justru naik sedikit, 65.825 ke 66.863 byte per giliran. Yang didapat adalah alamat permanen dan teks lengkap tepat saat dibutuhkan, bukan penghematan.
- `commit-message.md` kini menyebut `git commit -F <file>` untuk body yang memuat `$` atau backtick. Berlaku di sesi baru, bukan sesi yang sedang berjalan.

## v0.23.0 — Lima file aturan always-on kini satu baris, teks lengkapnya datang dari batas

- `coding-standard.md`, `02-definition-of-done.md`, `03-real-verification.md`, `04-ui-consistency.md` dan `05-design-then-scope.md` kini bernomor permanen (`cs:N`, `dod:N`, `ver:N`, `ui:N`, `bduf:N`). Tiap butir tinggal satu-dua kalimat di konteks, teks lengkapnya ada di `~/.claude/references/rules-full/` dan disuntikkan batas saat pemicunya menyala, misalnya `npm install -g` memunculkan `cs:8`.
- Tidak ada kalimat yang hilang: setiap kalimat lama ada di baris ringkas atau di teks lengkapnya. Butir yang berlaku di setiap giliran (misalnya empat syarat "done" dan DONE/OPEN, bukan `in_progress`) tetap utuh di konteks.
- Lima file ini turun dari 19.375 ke 12.085 byte per giliran (-37,6%). Berlaku di sesi baru, bukan sesi yang sedang berjalan.
- Perbaikan: butir yang berlaku tiap giliran atau hanya dari prompt kembali memuat nama alat, path dan format yang sempat hilang (misalnya `playwright-cli` untuk bukti UI, format halaman HTML untuk "mana buktinya", dan nilai config dibaca lewat satu accessor), jadi lima file ini kini 13.466 byte.

## v0.22.0 — Sebelas file aturan always-on lainnya siap diberi nomor permanen

- batas kini mengenali nomor permanen untuk 11 file aturan always-on yang selama ini tanpa alamat: `cs` (coding-standard), `dod`, `ver`, `ui`, `bduf`, `gnx`, `bf`, `prim`, `pc`, `cm`, `py`. Contoh: `cs:12` = Rule 12 di coding-standard.
- Saat pemicu aturan seperti `cs:12` menyala, batas menyuntikkan teks lengkapnya dari `~/.claude/references/rules-full/<file>`, bukan baris ringkas yang sudah ada di konteks. `mcp__batas__get` juga menampilkan teks lengkap itu.
- Belum ada file aturan yang diubah: file baru dihitung bernomor setelah diberi baris `<!-- batas:numbered -->` (fase berikutnya). Sampai saat itu isinya tetap terindeks dan bisa dicari seperti sekarang.
- `00-index.md`, `01-request-fidelity.md` dan `persona.md` sengaja tetap utuh dan always-on.
- Perbaikan: catatan "Editing a numbered rule file" hanya muncul untuk file yang sudah bernomor, prosa di luar item tetap bisa dicari, dan nomor ganda, file bernomor tanpa item, atau teks lengkap tanpa item kini dilaporkan dengan namanya oleh `just check`.
- Tindakan: tidak ada.

## v0.21.0 — Lebih banyak aturan muncul tepat saat dibutuhkan, korpus always-on lebih ringan

- 18 aturan always-on yang sebelumnya hanya bisa dipicu lewat kata di prompt kini juga punya pemicu perintah/file/kode, jadi batas menyuntikkan teks lengkapnya saat tangan agent ada di situ: perbandingan rentang tanggal relatif (`interval '30 days'`, `subDays(`), `gh pr create`/`merge`, `git log origin/main..HEAD`, `git worktree list`, file `.env.example`, paket `contracts/`, `SKILL.md`, `learnings.md`, dan lain-lain.
- 10 aturan sengaja tetap tanpa pemicu karena berlaku tiap giliran atau momennya tidak terlihat oleh hook (dispatch subagent, WebFetch, pesan error di output); daftarnya ada di progress.
- 8 aturan yang jarang muncul dan tidak destruktif pindah dari file always-on ke slice yang disuntikkan batas (gotcha A1 A2 A7 A10 E36 E37, lessons C10 C14); lessons H6 dipendekkan jadi kalimat destruktifnya saja. Aturan destruktif (email, kamera, prisma shadow DB, git checkout bertanda bintang, dll) tetap always-on.
- Tidak ada aturan yang hilang: 157 gotcha dan 135 lessons, nomor dan id tetap. Korpus always-on turun dari 72.644 ke 70.789 byte.
- Perbaikan susulan: pemicu C8 kini juga menangkap `git worktree add` dan `remove`; C10, C14 dan E36 kembali always-on karena pemicunya tidak menjangkau momen berisikonya. Korpus always-on jadi 71.637 byte.
- Tindakan: tidak ada. Perubahan aturan berlaku di sesi baru.

## v0.20.6 — Nomor aturan yang sudah dihapus tidak bisa dipakai ulang diam-diam

- Internal, tidak ada perubahan yang terasa kecuali satu: ada daftar `~/.claude/batas/retired-ids.txt` berisi id aturan yang sudah keluar dari korpus (sekarang `lessons:A1`). `just check` gagal dan menyebut id-nya kalau aturan baru memakai nomor itu, atau kalau ada nomor kosong di korpus yang belum dicatat di daftar.
- Tindakan: menghapus atau memindahkan aturan bernomor berarti menambah id-nya ke `retired-ids.txt`.
- Perbaikan lanjutan: komentar di `retired-ids.txt` yang berakhir CRLF kini terbaca benar, dan `just check` gagal kalau `triggers.toml` atau `retired-ids.txt` hilang/kosong atau ada baris id yang salah format.

## v0.20.5 — `just check` menolak trigger yatim

- Internal, tidak ada perubahan yang terasa kecuali satu: `just check` sekarang gagal dan menyebut id-nya kalau `triggers.toml` punya entri untuk aturan yang sudah tidak ada, jadi menghapusnya tidak lagi bergantung pada ingatan.
- Jumlah aturan gotcha dan lessons di test dihitung dari file aturan, bukan angka tetap, jadi memindahkan aturan tidak perlu edit test lagi.
- `status` tidak lagi salah menandai trigger aturan proyek (`project:...`) sebagai yatim.

## v0.20.4 — Aturan handover pindah ke mod

- Internal change, no user-visible effect: aturan handover di 500k (lessons A1) udah nggak di rules lagi, jadi batas berhenti nyuntikin aturan itu. Sekarang aturannya dibawa mod `/cp` di 400k.

## v0.20.3 — Ganti runtime ke MLX sudah dicoba, nggak worth
- Internal, tidak ada perubahan yang terasa. batasd versi MLX cuma ~150 MB lebih hemat (2.1 GB vs 2.27 GB) dengan akurasi sama, jadi batasd tetap di PyTorch.

## v0.20.2 — batasd tetap fp32 setelah diukur
- Internal, tidak ada perubahan yang terasa. Presisi fp16 dan bf16 sudah diuji: memori batasd tidak turun (tetap ~2.2 GB) dan recall bahasa Indonesia sedikit turun, jadi batasd tetap fp32.
- Kalau mau lebih kecil, jalannya ganti runtime (MLX, ONNX), belum dikerjakan.

## v0.20.1 — Cek koreksi nggak lagi bisa lolos karena sesi lain

- Di v0.20.0, agent yang kamu koreksi bisa lolos dari penahanan di akhir giliran kalau ada sesi Claude **lain** yang kebetulan nulis memory. Sekarang yang dihitung cuma catatan dari sesi itu sendiri: panggilan `record` dari sesi itu, atau file memory/rule/lesson yang ditulis sesi itu (lewat tool atau script).
- Hook akhir giliran batas sempat terdaftar dua kali di `~/.claude/settings.json`, jadi jalan dua kali tiap akhir giliran. Sudah dibersihkan, dan `just install` sekarang mengenali hook batas dalam penulisan apa pun, jadi duplikat seperti ini nggak bisa muncul lagi.

## v0.20.0 — Koreksi dari kamu sekarang diminta dicatat

- Kalau kamu mengoreksi agent dengan kata-katamu sendiri ("udah gua bilang", "bukan gitu", "jangan … lagi", "I told you"), batas langsung minta agent mengulang koreksinya, membetulkan kerjaannya, lalu mencatatnya ke memory.
- Kalau sampai akhir giliran belum ada yang dicatat, agent ditahan sekali dan diminta mencatat. Kalau ternyata itu bukan koreksi (misalnya pertanyaan status), agent cukup bilang satu kalimat lalu berhenti.
- "kan harusnya" saja cuma jadi pengingat ringan, tanpa menahan, karena kalimat itu sering juga dipakai buat lapor bug atau bertanya.
- Hook pengingat progress/changelog dan rules/memory di `~/.claude/hooks` sekarang ikut membaca catatan file batas. Jadi dokumen yang ditulis lewat script tidak lagi bikin agent ditahan terus padahal sudah ditulis.

## v0.19.1 — batas sekarang satu server untuk semua sesi

- Sesi Claude baru tidak lagi menjalankan batas sendiri-sendiri: semuanya tersambung ke satu server di 127.0.0.1:3481. Sesi idle yang baru turun dari 319 MB ke 258 MB; servernya sendiri sekitar 150 MB, sekali untuk semua sesi.
- Sesi yang sudah terbuka sebelum perubahan ini masih memakai cara lama sampai ditutup.
- Kalau batas diedit, server restart sendiri dalam 1–2 detik dan sesi yang terbuka menyambung lagi tanpa perlu apa-apa (sudah dites dengan sesi Claude sungguhan).
- Kalau tool batas error atau macet: jalankan `just mcp-status` di repo batas, lalu `just mcp-restart`. Setelah upgrade bun, cek lagi izin Documents untuk bun di System Settings.
- Jalan balik ke cara lama (per sesi) tetap ada: satu perintah `claude mcp`, tercatat di memory batas-mcp-shared-http-3481.

## v0.19.0 — batas siap jadi satu server bersama (belum diaktifkan)

- batas MCP sekarang bisa jalan sebagai satu server HTTP di 127.0.0.1 yang dipakai semua sesi Claude sekaligus, bukan satu proses per sesi. Mode lama (stdio) tetap default — sesi kamu sekarang belum berubah apa-apa.
- Tiap sesi tetap menulis memory, progress.md dan changelog.md ke repo-nya sendiri: proyek dibaca dari folder tempat sesi dibuka. Kalau proyeknya tidak diketahui, penulisan ditolak dengan pesan yang menyebut project_dir — tidak pernah nyasar ke repo lain.
- project_dir yang relatif atau folder yang tidak ada sekarang ditolak, bukan dibuatkan diam-diam.
- Baru: `just mcp-install`, `just mcp-restart`, `just mcp-status`, `just mcp-uninstall` untuk menjalankan server itu lewat launchd di port 3481. Server restart sendiri tiap src/*.ts berubah, setelah request yang sedang jalan selesai.
- Perlu aksi: sebelum dipasang, beri izin Documents ke /Users/macbook/.bun/bin/bun (System Settings → Privacy & Security → Full Disk Access). Tanpa itu server di launchd macet saat membaca ~/Documents.

## v0.18.2 — Repo Brighty sekarang ikut terbaca

- Rules, lessons, progress dan changelog di repo `DATA_BRIGHTY_MISPAQUL_ATTORIQ` (Funnel, sales, supply chain, auto-scrape, dll.) sekarang ikut dibaca batas, sekitar 2.000 entri baru. Sebelumnya tidak satu pun ikut.
- Worktree yang namanya bukan `-wt-` tidak diindeks lagi sebagai repo tersendiri. Dua salinan penuh mendadak-pos ikut terhapus, jadi hasil recall di mendadak-pos tidak muncul dobel-dobel lagi.

## v0.18.1 — Daftar keputusan per repo sekarang terisi di 25 repo

- 46 memory yang ternyata mengatur repo lain sudah ditandai dengan repo-nya. Hasilnya, 25 repo (otofiliate, solusiagency-tools, mendadak-tools, payment-processor, repo-repo Hegemoni, dan lain-lain) sekarang menampilkan keputusan-keputusan itu di prompt pertama setiap sesi.
- Setiap memory dinilai satu per satu. Repo yang cuma disebut sebagai riwayat, contoh, atau lokasi kredensial tidak ditandai.
- Daftar per repo dibatasi 12 baris. Kalau lebih, sisanya tinggal dicari lewat recall.
- Waktu menyimpan memory yang menyebut repo lain tanpa `repos`, batas sekarang menyarankan untuk menambahkannya. Sifatnya saran, tidak wajib.

## v0.18.0 — Keputusan per repo selalu kelihatan, memory kepanggil walau batasd cepat

- Memory yang kata pemicunya kamu ketik sekarang selalu muncul. Sebelumnya, kalau batasd sempat menjawab, kata pemicu malah dilewati.
- Memory punya gerbang makna sendiri, jadi memory yang paling dekat maknanya nggak lagi kalah slot dari rule.
- Daftar 'memory yang mirip kata-katanya' dihapus. Di 500 prompt nyata, daftar itu nampilin 273 memory nggak nyambung, kadang 8 sekaligus.
- Memory baru bisa diberi `repos:`. Di prompt pertama tiap sesi di repo itu, judulnya langsung disebut. Enam keputusan Funnel (nama produk, tanpa live, grafik CEO, untrack, dll.) sekarang muncul di setiap sesi fe-v2.
- Kesalahan yang cuma kelihatan di kode (error bahasa Inggris di service mendadak-pos, `$effect` tanpa untrack di Funnel FE) diingatkan pas file-nya ditulis, termasuk kalau file ditulis lewat terminal.
- Path folder di prompt atau brief subagent nggak lagi memicu memory yang nggak nyambung.
- Teks yang ditempel nggak lagi menyetir pencocokan kalau kamu juga ngetik kalimat sendiri.
- Hook prompt lebih cepat: p95 142 → 106 ms.

## v0.17.2 — batasd mati sendiri setelah 180 menit nganggur

- batasd sekarang berhenti sendiri kalau 180 menit nggak ada request, jadi RAM-nya (~2,2 GB) nggak ketahan berjam-jam waktu nggak ada sesi Claude yang jalan.
- Begitu ada sesi lagi, batasd nyala sendiri dari panggilan hook berikutnya. Prompt pertama setelah jeda panjang cuma dapet pencocokan kata pemicu selama model loading (~5–10 detik), prompt berikutnya udah dapet pencarian semantik lagi.
- Selama masih ada sesi Claude yang jalan, batasd nggak bakal mati.
- Mau balik ke selalu nyala: set `BATASD_IDLE_MIN=0`.

## v0.17.1 — batasd lebih hemat RAM dan disk

- batasd yang baru nyala sekarang pakai ~2,2 GB, sebelumnya ~2,5 GB, karena vektor dibaca langsung tanpa diubah dulu jadi jutaan angka Python.
- Setelah tiap indexing, batasd sekarang balikin memori GPU sisa proses embed. Sebelumnya memori ini numpuk terus, sampai ~3,9 GB setelah daemon jalan seharian.
- Versi lama tabel vektor sekarang dihapus setelah tiap sync. Sebelumnya numpuk sampai 47 versi, 1,5 GB, padahal datanya cuma ~40 MB.
- Model embedding yang cuma dipakai buat eval dan udah nggak dipakai (bge-m3, bge-reranker-v2-m3, e5-base, dua model LazarusNLP, plus folder Xenova lama) dihapus dari `~/.batas`. Ukuran filenya ~9,9 GB, tapi ruang disk yang beneran balik cuma ~1 GB, karena sebagian besar file itu clone APFS yang berbagi blok. Kalau perlu, model-model ini bisa di-download ulang.
- Hasil pencarian nggak berubah: 80 probe eval kasih skor dan daftar miss yang persis sama sebelum dan sesudah.

## v0.17.0 — Subagent sekarang ikut menerima memori yang relevan

- Subagent tidak pernah menerima memori: tugasnya datang lewat panggilan tool Agent, bukan prompt, jadi hook prompt batas tidak pernah melihatnya. Sekarang tugas subagent dicocokkan seperti prompt biasa, dan memori yang cocok ditempel ke tugasnya, dalam teks lengkap.
- Terbukti dengan dua sesi yang identik: subagent yang diberi memori menyebut keputusanmu 7 Oktober (Funnel tidak pakai SSE/live) dengan kata-katamu sendiri; subagent tanpa memori langsung merancang SSE.
- Setelah update ini jalankan `just install` sekali di repo batas (sudah dijalankan di mesin ini). Berlaku untuk sesi baru.

## v0.16.1 — Memori dari proyek lain kembali muncul dari kata pemicu

- Sejak v0.16.0, memori yang dicatat di satu proyek tidak pernah muncul di repo lain dari kata pemicunya, contohnya keputusan Funnel yang dicatat di backend tapi berlaku di frontend. Sudah diperbaiki.
- Tes perilaku di repo Funnel: kalau memori yang tepat sampai ke agen, agen mengikutinya ("Beacon" ditulis 0 dari 3 kali, padahal tanpa memori 6 dari 6). Tapi batas baru berhasil mengantar memori yang tepat di 2 dari 15 percobaan. Jadi yang perlu diperbaiki adalah ketepatan pengantaran, bukan isinya.
- Internal: tes perilaku bisa memaksa pengantaran untuk satu sesi (BATAS_SEMANTIC_MIN_GAP), tidak berpengaruh ke pemakaian biasa.

## v0.16.0 — batas sekarang mencari berdasarkan makna, dalam bahasa Indonesia dan Inggris

- `recall` dan `check` sekarang mencari berdasarkan makna, bukan kata yang sama. Dua model lokal (EmbeddingGemma 2 dan multilingual-e5-small) jalan di laptop, tanpa internet.
- Di satu repo, lesson yang benar masuk 3 teratas untuk 27 dari 40 pertanyaan berbahasa Inggris (pencarian kata yang lama: 10) dan 31 dari 40 berbahasa Indonesia (sama dengan yang lama).
- Pemicu dari perintah, file dan kode tetap memakai pola teks persis, seperti yang diputuskan bersama.
- Prompt hanya mendapat satu kecocokan, dan hanya kalau kecocokannya jelas menonjol (sekitar 5% prompt). Prompt tidak pernah menunggu: kalau model belum siap, kecocokannya datang di aksi pertama agen pada giliran itu.
- batasd selalu jalan sejak login (agen launchd `dev.batas.batasd`). Ia memegang sekitar 3,5 GB RAM; saat diam CPU-nya praktis nol. `just install` memasangnya.
- Database SQLite dihapus. Teks tetap dibaca langsung dari file aslinya, jadi error "disk I/O" saat index dibangun ulang tidak bisa terjadi lagi.

## v0.15.2 — batas tidak lagi rusak saat index dibangun ulang sesi lain

- Gejala: `mcp__batas__get` / `recall` menjawab "disk I/O error" sampai sesinya dibuka ulang. Penyebabnya `just reindex` menghapus file index sementara server batas di sesi lain masih membukanya (terjadi tiga kali semalam dari sesi mendadak-pos).
- `just reindex` sekarang membangun ulang di dalam file yang sama, dan server batas membuka ulang index sendiri kalau filenya sudah diganti atau kena error I/O.
- Server batas yang sudah berjalan sebelum versi ini tetap memakai kode lama; error itu hilang setelah sesinya dibuka ulang.
- Roadmap: empat item baru dari rebuild hari ini dan dari cara kerja Graphify (Graphify sendiri tetap tidak menggantikan batas).

## v0.15.1 — Lesson tidak lagi dobel untuk `sed`, dan satu lesson yang salah alamat dibetulkan

- Diukur ulang: Claude Code sendiri ternyata memuat lesson saat agen membaca file dengan `sed -n` (3 dari 3), tapi tidak untuk `cat`, `head`, `grep`, atau script `python3` (semuanya tidak ada). batas sekarang hanya menyuntikkan lesson untuk jalur yang tidak dimuat Claude Code, jadi lesson tidak muncul dua kali.
- Angka "Bash 15 dari 15" di versi sebelumnya tidak membuktikan apa-apa: eval-nya memakai `sed`, satu-satunya jalur yang sudah ditangani Claude Code. Eval sekarang memakai `cat`.
- Satu lesson tagihan platform sempat ikut muncul di file printer karena nama `Targets` dibaca tanpa pemiliknya. Sekarang "`PnLMonthlyService` (`Targets`)" dibaca sebagai `PnLMonthlyService.Targets`.
- Eval kontrol sekarang hanya gagal kalau mengutip judul lesson, bukan saat menyebut aturan proyek yang memang berlaku untuk file itu.

## v0.15.0 — Lesson sekarang muncul sendiri saat agen membuka kodenya

- Sebelumnya batas hanya mencocokkan kata di prompt dan perintah, jadi lesson di `docs/lessons/` tidak pernah sampai ke agen kecuali ada yang memanggil `recall`. Diukur di mendadak-pos: **0 dari 15** lesson sampai saat agen membuka file yang dibahas lesson itu.
- Perintah baru `just lessons-route <repo>`: setiap lesson dipasang ke file kode yang mendefinisikan simbol di baris `Simbol:`-nya, sebagai aturan yang dimuat Claude Code sendiri saat file itu dibuka. Di mendadak-pos: 560 dari 824 lesson terpasang ke 398 file. Diukur ulang: **15 dari 15** sampai.
- File yang dibuka atau diubah lewat Bash (`cat`, `sed`, script `python3`) tidak dimuat oleh Claude Code, jadi batas sekarang menyuntikkan lesson-nya sendiri untuk jalur itu.
- Salinan lesson diperbarui otomatis: saat lesson diedit, langsung dibuat ulang; sebelum commit, dicek ulang terhadap kode (fungsi yang diganti nama atau dipindah ketahuan), dan commit ditolak sekali sampai file barunya ikut di-stage. Edit langsung ke salinan diperingatkan.
- Perintah baru `just delivery-eval <repo> [read|bash|python]` untuk mengukur ulang kapan saja.
- Belum tercakup: 264 lesson tanpa `Simbol:` atau dengan nama yang terlalu umum (`EndOfDay`, `Checkout`); itu masih lewat `recall`.

## v0.14.2 — Penjaga push tidak bisa lagi dilewati, dan job `claude -p` yang commit tetap dihitung

- Job `claude -p` yang sudah commit di sebuah repo sekarang dihitung sebagai sesi aktif lagi, jadi push dari sesimu diblokir sampai kamu cek `git log`. Probe agent yang tidak commit tetap tidak memblokir.
- Lubang lama ditutup: perintah git yang diberi opsi di depan (`git -C ../repo push`, `git -c user.email=… push`, `git --no-pager add -A`) dulu tidak dikenali penjaga sama sekali. Sekarang dikenali.
- Satu repo yang dibuka lewat dua path (`/tmp/x` dan `/private/tmp/x`) sekarang dianggap repo yang sama.

## v0.14.1 — Sumber baru recall dijaga test, dua memory hari ini bisa muncul lagi

- Ada test yang membuktikan `docs/lessons/` dan `docs/qa/context.md` benar-benar terbaca recall. Kalau salah satunya berhenti terbaca, `just check` jadi merah.
- Dua memory mendadak-pos dari hari ini belum punya kata pemicu, jadi batas tidak pernah memunculkannya: "pengetahuan dipindah ke batas, disuling, bukan arsip mentah" dan "biaya KITAPOS/MDR tidak boleh bisa dihitung dari layar HQ". Keduanya sekarang punya pemicu, dan tidak ada memory lagi yang tanpa pemicu.
- Nomor versi dibetulkan: dua sesi sama-sama memakai v0.13.0. Yang mendarat belakangan (aturan B56/B57 dan probe `claude -p`) sekarang v0.14.0.
- Internal: komentar bercerita (tanggal, angka ukur) di kode batas dihapus.

## v0.14.0 — Tiga kesalahan berulang jadi aturan, dan probe `claude -p` tidak lagi dianggap sesi lain

- Dua aturan baru yang muncul otomatis saat perintahnya diketik: `echo =====` tanpa kutip gagal di zsh (lessons:B56, 46 sesi kena), dan `--include=*.go` tanpa kutip dianggap glob oleh zsh (lessons:B57, 18 sesi). Aturan "cwd terbawa antar perintah" (lessons:B20) sekarang juga muncul saat `cd backend` relatif.
- Pemicunya sudah diuji ke 49.175 perintah asli: B56 menangkap 111 dari 114 kegagalan, B57 47 dari 47, B20 28 dari 36. Versi yang diberi kutip atau path absolut tidak memicu apa-apa.
- Penjaga push tidak lagi memblokir karena sesi `claude -p` yang dijalankan agent sendiri (misalnya untuk menguji aturan). Perlindungan file kotor milik sesi lain tetap berlaku untuk sesi seperti itu.

## v0.13.0 — Recall ikut membaca arsip insiden dan invarian QA tiap repo

- `recall` dan `check` sekarang juga menemukan isi `docs/lessons/*.md` dan `docs/qa/context.md` di setiap repo, jadi cerita yang dipindah keluar dari komentar kode tetap bisa ditemukan agen.
- Pemicu aturan 'cerita insiden tidak masuk kode' (lessons:G1) kini juga mengenali komentar berbahasa Indonesia seperti 'sejak 2026-09-21' dan 'terukur: 1000'.

## v0.12.0 — Satu memory untuk banyak project

- Perintah baru `just memory-share`: memory yang sama di beberapa project sekarang disimpan sekali di `~/.claude/memory/shared/`, dan tiap project menunjuk ke file itu. Koreksi di satu project langsung berlaku di semua.
- Tanpa argumen, perintah ini menampilkan memory yang tercopy di beberapa project dan apakah isinya masih sama atau sudah beda.
- Sudah diterapkan: `hegemoni-product-brand-domains` (9 project, tadinya 3 versi berbeda, sekarang digabung lengkap dengan fakta domain staging `scops-dev`) dan `prod-dev-ssh-and-db-creds-location` (10 project).
- Salinan lama dicadangkan di `~/.batas/memory-share-backup/`.

## v0.11.0 — Kesalahan yang berulang di banyak sesi ketahuan sendiri

- Perintah baru `just lesson-mine`: membaca semua tool call yang gagal di transcript 30 hari terakhir, mengelompokkan error yang sama, dan melaporkan yang muncul di 3 sesi atau lebih. Hasilnya dibagi dua: kesalahan yang belum punya aturan (calon lesson), dan kesalahan yang tetap berulang walaupun aturannya sudah muncul.
- Hanya draft. batas tidak pernah menulis aturan sendiri; calon lesson tetap lewat rules-writer.
- Langsung ketemu satu aturan yang buta: lessons:B29 (backslash di f-string Python) tidak pernah muncul untuk script `python3 -c` multi-baris, padahal kesalahan itu terjadi di 16 sesi. Sudah diperbaiki.
- Calon lesson teratas: `echo =====` gagal di zsh (46 sesi), `grep` yang ternyata rg menolak `\|` (10 sesi), `--include=*.go` tanpa kutip di zsh, dan `cd backend` dari folder yang salah.

## v0.10.0 — Batas injeksi konteks per sesi

- Satu sesi sekarang punya batas 64 KB untuk teks yang disuntikkan batas. Setelah batas itu tercapai, aturan dan memory berikutnya cukup disebut ID-nya (bisa dibuka dengan `mcp__batas__get`), tidak lagi ditempel utuh.
- Angkanya dari pengukuran nyata 7 hari terakhir (236 sesi): biasanya 2,5 KB, 90% sesi di bawah 20 KB, paling besar 36 KB. Jadi batas ini tidak memotong apa pun di hari biasa; hanya mencegah sesi yang lepas kendali.
- `status` sekarang menampilkan berapa KB yang disuntikkan per sesi dalam 24 jam terakhir.

## v0.9.0 — Memory yang menyebut file yang sudah pindah atau hilang ketahuan

- Perintah baru `just memory-audit`: memeriksa setiap memory yang menyebut path file. Hasil hari ini: 60 dari 593 memory menyebut 84 file yang dulu ada di git tapi sekarang sudah tidak ada. Untuk 41 di antaranya sekaligus ditunjukkan lokasi barunya (misalnya `.claude/rules/lessons.md` sekarang `all-lessons.md`).
- Hanya melaporkan. Memory tidak diubah otomatis; kamu yang memutuskan mau diperbarui atau dihapus.
- Path di server lain, file yang memang tidak di-commit, dan path di luar repo tidak dinilai, supaya laporannya tidak penuh alarm palsu.

## v0.8.0 — Audit kata pemicu aturan terhadap prompt asli

- Perintah baru `just prompt-audit`: memutar ulang semua prompt yang pernah kamu ketik (15.379) ke setiap kata pemicu aturan, dengan pencocokan yang persis sama dengan hook. Hasilnya: kata yang terlalu umum, dan aturan yang tidak pernah tersentuh oleh prompt apa pun.
- Aturan soal throttle TikTok/Tokopedia (gotcha:D2) tidak lagi muncul setiap kali kamu menyebut "tiktok", "tokopedia" atau "affiliate". Sekarang hanya muncul saat kamu bicara soal captcha, throttle, atau rate limit.
- Aturan sekarang hanya dicocokkan dengan kata-katamu sendiri, sama seperti memory: baris kutipan (`>`) dan catatan side agent tidak lagi memicu aturan.
- Prompt yang memunculkan aturan turun dari 11,4% ke 9,4%.

## v0.7.0 — Aturan Step 5b dijaga langsung saat menulis

- Kalau agent menulis memory tanpa baris `triggers:`, batas langsung memperingatkan dan menunjukkan formatnya. Memory baru tidak perlu backfill lagi.
- Saat file aturan gotcha/lessons diedit pertama kali di sebuah sesi, batas menampilkan checklist: entri triggers.toml dan teks lengkap di *-full.md.
- `status` sekarang juga menampilkan aturan always-on yang belum punya teks lengkap. Hari ini 0 dari 91.

## v0.6.2 — Sesi yang sudah terbuka tidak lagi terblokir oleh kerjaannya sendiri

- Waktu mulai sesi sekarang diambil dari waktu transcript-nya dibuat, bukan dari saat batas pertama kali melihat sesi itu. Sesi yang sudah terbuka sebelum update ini tidak lagi menganggap kerjaannya sendiri sebagai "bukan milik sendiri".
- Pesan blok sekarang menyuruh stage per file terlebih dahulu. ACK hanya untuk kasus yang benar-benar sudah dicek.
- Setiap ACK yang benar-benar melewati blok dicatat dan dihitung di `status`, jadi kebiasaan asal ACK kelihatan.

## v0.6.1 — Penjaga sesi bentrok juga melihat edit lewat script

- File yang diubah lewat perintah Bash atau script (python, sed, redirect) sekarang tercatat sebagai milik sesi yang menjalankannya, jadi `git add -A` di sesi lain tetap diblokir kalau akan menyapu file itu.
- File yang sudah kotor sebelum sesi dimulai dianggap bukan kerjaan sesi itu, sehingga kerjaan lama yang belum di-commit juga terlindungi.
- Pesan blok sekarang menyebut alasan tiap file: "written by another session" atau "dirty before this session started".
- Ada tambahan hook kecil setelah setiap perintah Bash, sekitar 35 ms.

## v0.6.0 — Penjaga sesi bentrok sekarang memblokir, bukan cuma memperingatkan

- `git add -A`, `git add .`, `commit -a`, `stash` tanpa path, `checkout .`, `restore .`, `reset --hard`, dan `clean -f` sekarang DIBLOKIR kalau repo masih punya file belum di-commit yang ditulis sesi Claude lain. Sesi yang sedang diam juga terdeteksi. Pesan bloknya menyebut file-file tersebut.
- `git push` DIBLOKIR selama ada sesi lain yang aktif di repo yang sama dalam 15 menit terakhir.
- Selalu ada jalan keluar: stage per path, atau setelah dicek tambahkan `BATAS_ACK_FOREIGN=1` (untuk sapu bersih) atau `BATAS_ACK_LIVE=1` (untuk push) di depan perintahnya.
- Perintah yang cuma menyebut `git add -A` di dalam tanda kutip atau script tidak ikut diblokir.

## v0.5.0 — Penjaga sesi bentrok, aturan dipilah pakai data, dan bukti batas bekerja

- Kalau ada sesi Claude lain yang aktif di repo yang sama dalam 15 menit terakhir, agent diberi peringatan sebelum menjalankan perintah git yang mengubah isi repo (commit, push, add, stash, reset, dan lain-lain).
- 11 aturan yang jarang terpakai dan tidak berbahaya dipindahkan dari rules yang selalu dimuat ke mode "dikirim saat relevan". Aturan yang bersifat merusak tetap selalu dimuat, karena kiriman batas baru tiba setelah perintahnya jalan.
- Perintah baru `just effect-audit` membandingkan perilaku agent sebelum dan sesudah batas aktif. Contohnya, kesalahan `| head && echo` turun dari 50% ke 19% sesi, sementara aturan pembanding seperti `git push` tetap datar.
- Daftar rencana lengkap (9 item) ada di `docs/roadmap.md`.

## v0.4.1 — "batas nyasar" sekarang mengenai yang benar

- "batas nyasar" sekarang hanya membisukan memory yang dikirim di prompt terakhirmu, bukan aturan yang muncul dari perintah agent (misalnya aturan git push).
- Kata "batas nyasar" di dalam catatan side agent atau kutipan (`>`) tidak lagi dianggap sebagai teguranmu.
- Satu laporan salah yang sempat tercatat akibat bug ini sudah dihapus.

## v0.4.0 — batas lebih cepat, bisa ditegur, dan kelihatan kalau rusak

- Kalau batas mengirim aturan atau memory yang nyasar, cukup bilang "batas nyasar" (atau salah/ngaco/keliru). Isinya langsung dibisukan sampai sesi selesai dan laporanmu dicatat. Untuk membisukan selamanya, agent bisa memakai tool `mute`.
- Pengecekan memory di setiap prompt sekarang sekitar 42 ms, sebelumnya 252 ms.
- Error di hook batas sekarang tercatat dan ditampilkan di `status`. Log hook juga dirotasi otomatis (5 MB × 3 file), jadi tidak lagi membengkak terus.
- Perintah baru `just rule-audit` mengecek trigger setiap aturan terhadap ~64 ribu perintah asli dari transcript 14 hari terakhir, untuk menemukan trigger yang mati atau terlalu sering muncul.
- `just check` sekarang juga gagal kalau hook jadi lambat (anggaran 60 ms per tool call dan 150 ms per prompt, diuji dengan skala ~600 memory).

## v0.3.0 — Memory datang sendiri, rules datang lengkap

- Kalau permintaanmu nyambung dengan sebuah memory di project itu, isi lengkap memory tersebut langsung dikirim ke agent (maksimal 2, sekali per sesi), tanpa perlu dicari dulu.
- Saat sebuah aturan gotcha/lessons terpicu oleh perintah atau file, agent sekarang menerima teks aslinya yang lengkap, bukan versi ringkas yang sudah ada di konteks.
- Perintah baru `just memory-index` memendekkan baris di setiap MEMORY.md (dry run dulu; `just memory-index apply` menulis dan menyimpan backup di ~/.batas/memory-index-backup). Total semua index turun dari 116k jadi 81k karakter.
- Memory baru yang dicatat lewat batas otomatis memakai baris index yang pendek.

## v0.2.0 — Petunjuk alat, dan asal-usul setiap catatan

- Kalau kamu bilang "inget ya", "catat ke progress", "pernah kejadian gini?" atau "mau hapus branch lama", agent
  langsung diberi tahu tool batas mana yang harus dipakai.
- Setiap memori dan aturan baru sekarang mencatat siapa yang memulainya: kamu yang minta, agent yang berinisiatif
  sendiri, atau kamu yang menulis sendiri. Info ini ikut tampil setiap kali aturan itu muncul.
- Laporan dari agent latar belakang tidak lagi dianggap sebagai ketikan kamu.

## v0.1.2 — Command yang cuma menyebut pola tidak memicu aturan lagi

- Aturan tidak lagi muncul hanya karena sebuah command *menyebut* pola berbahaya di dalam tanda kutip. Contohnya
  pesan commit yang bilang "jangan pernah git reset --hard".
- Kode yang benar-benar dijalankan, misalnya lewat `bash -c`, `python3 -c`, `ssh server "…"` atau
  `playwright-cli eval`, tetap dicek seperti biasa.

## v0.1.1 — Jawaban yang cuma mengutip kesalahan tidak ditahan lagi

- Kalau agent cuma *mengutip* kalimat yang salah, misalnya sebagai contoh atau bukti tes, jawabannya tidak ditahan
  lagi. Yang ditahan hanya jawaban yang benar-benar mengulang kesalahan itu.

## v0.1.0 — Batas pertama: aturan muncul sendiri saat dibutuhkan

- Waktu agent mau menjalankan command atau mengedit file yang pernah bikin masalah, aturan yang relevan langsung
  muncul di konteksnya. Agent tidak perlu ingat sendiri.
- Kalau jawaban akhir agent mengulang kesalahan yang sudah tercatat, jawabannya ditahan sekali supaya diperbaiki.
  Contohnya menanyakan "mau saya commit?", menyarankan tool yang dulu sudah ditolak, atau menyuruh kamu menjalankan
  command yang bisa dia jalankan sendiri.
- Agent bisa mencari di semua catatan lewat MCP `batas`: rules, catatan insiden, memori preferensi kamu, dan
  progress/changelog semua repo. Dia juga bisa menyimpan memori baru, dan menulis progress/changelog yang otomatis
  menolak nomor versi dobel.
- Rule global tidak pernah ditulis otomatis. batas cuma menyiapkan draf, beserta rule lain yang mirip.
- Pemasangan: `just install` di repo batas. Tidak ada langkah tambahan, dan hook-nya aktif di sesi baru.
