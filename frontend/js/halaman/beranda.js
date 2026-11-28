// Beranda (ringkasan + lanjutkan belajar) dan halaman Progres.

import { h, LABEL_LEVEL, LABEL_TOPIK_LATIHAN } from '../ui.js';
import * as simpan from '../simpan.js';
import { TOPIK } from '../konten/materi.js';
import { topikBerikut, statusTopik } from './belajar.js';
import { SARAN_KESALAHAN } from './latihan.js';
import { LABEL_KESALAHAN } from '../mesin.js';
import { sudahTerpasang } from '../pasang.js';
import { buah, cariBuah } from '../komponen/buah.js';

function latihanDisarankan() {
  for (const topik of ['plsv', 'ptlsv']) {
    for (const level of ['dasar', 'menengah', 'tantangan']) {
      if (!simpan.infoLatihan(topik, level)?.dikuasai) return { topik, level };
    }
  }
  return null;
}

function ringkasan() {
  const d = simpan.ambil();
  const dipelajari = TOPIK.filter((t) => d.topik[t.id]?.dipelajari).length;
  const dikuasai = Object.values(d.latihan).filter((l) => l.dikuasai).length;
  const misi = Object.keys(d.literasi).length;
  return { dipelajari, dikuasai, misi };
}

function sapaanWaktu() {
  const jam = new Date().getHours();
  if (jam < 11) return 'Selamat pagi';
  if (jam < 15) return 'Selamat siang';
  if (jam < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/** Kartu profil: teman buah, level, bilah poin, dan deret statistik (bintang, poin, streak). */
export function kartuProfil({ ekspresi = 'senang', pesan = null } = {}) {
  const d = simpan.ambil();
  const lv = simpan.infoLevel();
  const b = cariBuah(d.teman);
  const bintang = simpan.hitungBintang();
  const hari = simpan.streak();
  return h('section', { class: 'kartu kartu-profil' },
    h('div', { class: 'profil-atas' },
      h('a', { class: 'teman-utama', href: '#/teman', 'aria-label': `Ganti teman belajar (sekarang ${b.nama})` },
        buah(d.teman, ekspresi, 96), h('span', { class: 'ganti', 'aria-hidden': 'true' }, '✎')),
      h('div', { class: 'profil-info' },
        h('p', { class: 'gelembung-sapa' }, pesan || `${sapaanWaktu()}! Aku ${b.nama}, ayo belajar bareng.`),
        h('span', { class: 'pil-level' }, `Level ${lv.level} · ${lv.gelar}`),
        h('div', { class: 'batang batang-xp', role: 'progressbar', 'aria-label': 'Poin menuju level berikutnya', 'aria-valuemin': 0, 'aria-valuemax': lv.perLevel, 'aria-valuenow': lv.dalam },
          h('i', { style: `width:${(lv.dalam / lv.perLevel) * 100}%` })),
        h('span', { class: 'redup kecil' }, `${lv.dalam}/${lv.perLevel} poin ke level ${lv.level + 1}`))),
    h('div', { class: 'deret-stat' },
      h('a', { class: 'stat bintang', href: '#/ulfa', 'aria-label': `${bintang.dapat} bintang` }, h('span', { 'aria-hidden': 'true' }, '⭐'), h('strong', {}, String(bintang.dapat)), h('small', {}, 'Bintang')),
      h('a', { class: 'stat poin', href: '#/progres', 'aria-label': `${lv.xp} poin` }, h('span', { 'aria-hidden': 'true' }, '🪙'), h('strong', {}, String(lv.xp)), h('small', {}, 'Poin')),
      h('a', { class: 'stat api', href: '#/progres', 'aria-label': `${hari} hari beruntun` }, h('span', { 'aria-hidden': 'true' }, '🔥'), h('strong', {}, String(hari)), h('small', {}, 'Hari'))));
}

function ubin(warna, ikon, judul, info, href) {
  return h('a', { class: `ubin-menu ${warna}`, href },
    h('span', { class: 'ubin-ikon', 'aria-hidden': 'true' }, ikon),
    h('strong', {}, judul), h('span', { class: 'kecil' }, info));
}

export function halamanBeranda() {
  const d = simpan.ambil();
  const berikut = topikBerikut();
  const saran = latihanDisarankan();
  const r = ringkasan();
  const kesalahanUtama = simpan.rekapKesalahan()[0];
  const jumlahPos = Object.values(d.petualangan?.pos || {}).filter((p) => p.selesai).length;
  const fokus = kesalahanUtama && SARAN_KESALAHAN[kesalahanUtama[0]];
  return [
    h('h1', {}, `Halo, ${d.profil?.nama || 'teman'}! 👋`),
    kartuProfil(),
    berikut
      ? h('section', { class: 'kartu sorot kartu-lanjut' },
        h('span', { class: 'ikon-lanjut', 'aria-hidden': 'true' }, berikut.ikon),
        h('div', { class: 'isi' },
          h('p', { class: 'redup kecil', style: 'margin:0' }, 'Lanjutkan belajar'),
          h('h2', {}, `${berikut.no}. ${berikut.judul}`),
          h('a', { class: 'tombol penuh', href: `#/belajar/${berikut.id}` }, 'Lanjut ▶')))
      : h('section', { class: 'kartu sorot' }, h('h2', {}, '🎉 Semua materi sudah dipelajari'),
        h('p', {}, 'Pertahankan dengan latihan dan misi literasi.')),
    h('h2', { class: 'judul-bagian' }, 'Mau main apa hari ini?'),
    h('div', { class: 'kisi-menu' },
      ubin('mint', '🗺️', 'Petualangan', `Pos ${jumlahPos}/7`, '#/petualangan'),
      saran
        ? ubin('kuning', '📝', 'Latihan', `${saran.topik === 'plsv' ? 'PLSV' : 'PtLSV'} · ${LABEL_LEVEL[saran.level]}`, `#/latihan/${saran.topik}/${saran.level}`)
        : ubin('kuning', '📝', 'Latihan', 'Semua level dikuasai', '#/latihan'),
      ubin('biru', '📘', 'Materi', `${r.dipelajari}/${TOPIK.length} selesai`, '#/belajar'),
      ubin('pink', '📰', 'Misi Literasi', `${r.misi} selesai`, '#/literasi'),
      !d.prasyarat && berikut?.id !== 'prasyarat' ? ubin('ungu', '🔁', 'Pemanasan', '8 soal singkat', '#/prasyarat') : null,
      fokus ? ubin('oranye', '🎯', 'Fokus perbaikan', LABEL_KESALAHAN[kesalahanUtama[0]], fokus.href) : null),
    !sudahTerpasang() ? h('a', { class: 'kartu kartu-pasang', href: '#/pasang' },
      h('span', { class: 'ikon-lanjut', 'aria-hidden': 'true' }, '📲'),
      h('span', { class: 'isi' }, h('strong', {}, 'Pasang ULFALINE di HP'), h('span', { class: 'redup kecil' }, 'Android (APK) atau iPhone, bisa offline')),
      h('span', { class: 'panah-bulat', 'aria-hidden': 'true' }, '›')) : null,
  ];
}

export function halamanProgres() {
  const d = simpan.ambil();
  const kesalahan = simpan.rekapKesalahan();
  const sesi = d.sesi.slice(0, 10);
  const didapat = new Set(simpan.lencanaDidapat());
  const minggu = simpan.mingguIni();
  return [
    h('h1', {}, '🏆 Progres & Pencapaian'),
    kartuProfil({ ekspresi: didapat.size >= 3 ? 'menang' : 'semangat', pesan: `Kamu sudah mengumpulkan ${didapat.size} dari ${simpan.LENCANA.length} lencana!` }),
    h('section', { class: 'kartu' },
      h('h2', {}, '🔥 Belajar minggu ini'),
      h('ol', { class: 'deret-hari', 'aria-label': 'Hari belajar minggu ini' }, minggu.map((m) => h('li', {
        class: `${m.aktif ? 'aktif' : ''} ${m.hariIni ? 'hari-ini' : ''}`.trim(),
        'aria-label': `${m.nama}: ${m.aktif ? 'belajar' : 'belum'}`,
      }, h('span', {}, m.nama), h('i', { 'aria-hidden': 'true' }, m.aktif ? '✓' : ''))))),
    h('section', { class: 'kartu' }, h('h2', {}, '🏅 Lencana'),
      h('ul', { class: 'kisi-lencana' }, simpan.LENCANA.map((l) => {
        const ada = didapat.has(l.id);
        return h('li', { class: ada ? 'dapat' : 'kunci' },
          h('span', { class: 'ikon-lencana', 'aria-hidden': 'true' }, ada ? l.ikon : '🔒'),
          h('strong', {}, l.nama), h('span', { class: 'kecil redup' }, ada ? 'Didapat!' : l.syarat));
      }))),
    h('section', { class: 'kartu' }, h('h2', {}, 'Materi'),
      h('ul', { class: 'daftar' }, TOPIK.map((t) => {
        const st = statusTopik(t.id);
        return h('li', { class: 'baris antara', style: 'padding:6px 0' }, `${t.ikon} ${t.judul}`, h('span', { class: `lencana ${st.kelas}` }, st.teks));
      }))),
    h('section', { class: 'kartu' }, h('h2', {}, 'Latihan'),
      ['plsv', 'ptlsv'].map((topik) => [h('h3', {}, LABEL_TOPIK_LATIHAN[topik]),
        h('ul', { class: 'daftar' }, ['dasar', 'menengah', 'tantangan'].map((level) => {
          const info = simpan.infoLatihan(topik, level);
          return h('li', { class: 'baris antara', style: 'padding:4px 0' }, LABEL_LEVEL[level],
            info ? h('span', { class: `lencana ${info.dikuasai ? 'ok' : 'proses'}` }, `Terbaik ${info.terbaik} · ${info.kali}×`) : h('span', { class: 'lencana' }, 'Belum'));
        }))])),
    d.prasyarat ? h('section', { class: 'kartu' }, h('h2', {}, 'Pemanasan prasyarat'), h('p', {}, `Nilai: ${d.prasyarat.skor}`)) : null,
    h('section', { class: 'kartu' }, h('h2', {}, 'Kesalahan yang sering terjadi'),
      kesalahan.length
        ? h('ul', {}, kesalahan.slice(0, 5).map(([k, n]) => h('li', {}, `${LABEL_KESALAHAN[k] || k}: ${n}×`)))
        : h('p', { class: 'redup' }, 'Belum ada data. Ayo mulai latihan!')),
    sesi.length ? h('section', { class: 'kartu' }, h('h2', {}, 'Riwayat terakhir'),
      h('ul', {}, sesi.map((s) => h('li', {},
        `${new Date(s.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · `,
        s.jenis === 'latihan' ? `${LABEL_TOPIK_LATIHAN[s.topik]} ${LABEL_LEVEL[s.level]}` : `Misi ${s.topik}`,
        ` · nilai ${s.skor}`)))) : null,
  ];
}
