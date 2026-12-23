/**
 * playgroundPresets.js
 * Template kode awal untuk HTML, CSS & JavaScript Playground
 */

export const PRESETS = {
  halo: {
    label: 'Halo CodeNexa',
    html: `<div class="card">
  <span class="badge">Belajar Web</span>
  <h1>Halo, CodeNexa!</h1>
  <p>Ubah kode HTML, CSS, atau JavaScript di sebelah kiri untuk melihat hasilnya secara langsung.</p>
  <button id="btn-sapa">Klik untuk Sapaan</button>
  <p id="hasil" class="hasil"></p>
</div>`,
    css: `body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #f5f9ff;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  padding: 16px;
}

.card {
  background: #ffffff;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  padding: 24px;
  max-width: 360px;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.08);
  text-align: center;
}

.badge {
  display: inline-block;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 10px;
}

h1 {
  margin: 0 0 8px;
  color: #0f172a;
  font-size: 1.5rem;
}

p {
  color: #475569;
  font-size: 0.92rem;
  line-height: 1.5;
}

button {
  margin-top: 8px;
  background: #2563eb;
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}

.hasil {
  margin-top: 12px;
  font-weight: 600;
  color: #16a34a;
}`,
    js: `const tombol = document.getElementById('btn-sapa');
const hasil = document.getElementById('hasil');
let jumlahKlik = 0;

tombol.addEventListener('click', () => {
  jumlahKlik++;
  hasil.textContent = \`Semangat belajar ngoding! (Klik ke-\${jumlahKlik})\`;
  console.log('Tombol diklik sebanyak:', jumlahKlik);
});`
  },

  profil: {
    label: 'Kartu Profil',
    html: `<article class="profile-card">
  <div class="avatar">MA</div>
  <h2>Meilana Ardiyanto</h2>
  <p class="role">Siswa SMA Kelas X &middot; PTI</p>
  <div class="skills">
    <span>HTML5</span>
    <span>CSS Flexbox</span>
    <span>JavaScript</span>
  </div>
</article>`,
    css: `body {
  font-family: system-ui, sans-serif;
  background: #eff6ff;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  padding: 16px;
}

.profile-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 24px 28px;
  text-align: center;
  width: 100%;
  max-width: 320px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: #fff;
  font-weight: 800;
  font-size: 1.25rem;
  display: grid;
  place-items: center;
  margin: 0 auto 12px;
}

h2 {
  margin: 0 0 4px;
  color: #0f172a;
  font-size: 1.2rem;
}

.role {
  margin: 0 0 14px;
  color: #64748b;
  font-size: 0.85rem;
}

.skills {
  display: flex;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
}

.skills span {
  background: #f1f5f9;
  color: #334155;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}`,
    js: `console.log('Kartu Profil siap ditampilkan!');`
  },

  dom: {
    label: 'Tombol & DOM',
    html: `<div class="panel">
  <h2>Daftar Tugas Belajar</h2>
  <div class="input-row">
    <input id="todo-input" type="text" placeholder="Tulis target belajar..." />
    <button id="todo-add">Tambah</button>
  </div>
  <ul id="todo-list">
    <li>Pahami tag semantik HTML</li>
    <li>Latihan Flexbox CSS</li>
  </ul>
</div>`,
    css: `body {
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  padding: 24px;
  margin: 0;
}

.panel {
  max-width: 400px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 20px;
}

h2 {
  margin: 0 0 12px;
  font-size: 1.15rem;
  color: #0f172a;
}

.input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

button {
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

ul {
  margin: 0;
  padding-left: 18px;
  color: #334155;
  line-height: 1.8;
}`,
    js: `const input = document.getElementById('todo-input');
const addBtn = document.getElementById('todo-add');
const list = document.getElementById('todo-list');

addBtn.addEventListener('click', () => {
  const teks = input.value.trim();
  if (!teks) {
    console.warn('Isi teks tugas terlebih dahulu!');
    return;
  }
  const li = document.createElement('li');
  li.textContent = teks;
  list.appendChild(li);
  input.value = '';
  console.log('Tugas ditambahkan:', teks);
});`
  },

  kalkulator: {
    label: 'Kalkulator Luas',
    html: `<div class="calc-box">
  <h2>Hitung Luas Persegi Panjang</h2>
  <label>Panjang (cm)
    <input id="panjang" type="number" value="12" min="0" />
  </label>
  <label>Lebar (cm)
    <input id="lebar" type="number" value="8" min="0" />
  </label>
  <button id="hitung">Hitung Luas</button>
  <div id="output" class="output">Luas = 96 cm&sup2;</div>
</div>`,
    css: `body {
  font-family: system-ui, sans-serif;
  background: #f5f9ff;
  padding: 24px;
  margin: 0;
}

.calc-box {
  max-width: 340px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid #bfdbfe;
  border-radius: 14px;
  padding: 20px;
}

h2 {
  margin: 0 0 14px;
  font-size: 1.05rem;
  color: #0f172a;
}

label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 10px;
}

input {
  width: 100%;
  box-sizing: border-box;
  margin-top: 4px;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

button {
  width: 100%;
  padding: 10px;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
}

.output {
  margin-top: 14px;
  padding: 10px;
  border-radius: 8px;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 700;
  text-align: center;
}`,
    js: `function hitungLuas(p, l) {
  return p * l;
}

document.getElementById('hitung').addEventListener('click', () => {
  const p = Number(document.getElementById('panjang').value) || 0;
  const l = Number(document.getElementById('lebar').value) || 0;
  const luas = hitungLuas(p, l);
  document.getElementById('output').textContent = \`Luas = \${luas} cm²\`;
  console.log(\`Perhitungan: \${p} x \${l} = \${luas}\`);
});`
  },

  kosong: {
    label: 'Kanvas Kosong',
    html: `<h1>Mulai Proyek Baru</h1>\n<p>Tulis kode HTML kamu di sini.</p>`,
    css: `body {\n  font-family: system-ui, sans-serif;\n  padding: 24px;\n  color: #0f172a;\n}`,
    js: `console.log('Kanvas siap digunakan!');`
  }
};
