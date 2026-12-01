// Cek sintaks semua berkas JavaScript proyek (tanpa dependensi). Jalankan: npm run check
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const dirs = ['.', 'js', 'tests', 'tools'];
let bad = 0, n = 0;
for (const d of dirs) {
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.js')) continue;
    const p = path.join(d, f);
    const r = spawnSync(process.execPath, ['--check', p], { encoding: 'utf8' });
    n++;
    if (r.status !== 0) { bad++; console.error('GAGAL sintaks:', p, '\n' + r.stderr); }
  }
}
console.log(bad ? `GAGAL: ${bad} berkas bermasalah` : `OK: sintaks ${n} berkas JS`);
process.exit(bad ? 1 : 0);
