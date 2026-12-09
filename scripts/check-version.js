const fs = require('node:fs');
const tag = process.argv[2] || '';
const manifest = JSON.parse(fs.readFileSync('io.github.yowatanabe.github-streak.sdPlugin/manifest.json', 'utf8'));
if (!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag) || manifest.Version !== tag.slice(1) + '.0') {
  console.error('Version mismatch: tag=' + tag + ', manifest=' + manifest.Version);
  process.exit(1);
}
console.log('Version verified: ' + tag + ' / ' + manifest.Version);
