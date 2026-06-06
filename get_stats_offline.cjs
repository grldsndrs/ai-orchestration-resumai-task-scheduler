const fs = require('fs');
try {
  const data = fs.readFileSync('data/knowledge.json', 'utf-8');
  const vectors = JSON.parse(data);
  const sources = {};
  vectors.forEach(v => {
    let s = 'unknown';
    if (v.metadata && v.metadata.source) {
      s = v.metadata.source;
    }
    sources[s] = (sources[s] || 0) + 1;
  });
  console.log(`Total indexed vectors: ${vectors.length}`);
  console.log('Breakdown by origin/source:');
  Object.keys(sources).forEach(k => console.log(`  ${k}: ${sources[k]}`));
} catch (e) {
  console.error(e.message);
}
