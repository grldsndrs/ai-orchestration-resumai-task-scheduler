const http = require('http');
http.get('http://127.0.0.1:3000/api/vector/all', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const json = JSON.parse(data);
    const sources = {};
    json.vectors.forEach(v => {
      const s = v.metadata?.source || 'unknown';
      sources[s] = (sources[s] || 0) + 1;
    });
    console.log(`Total indexed vectors: ${json.count}`);
    console.log('Breakdown by source:');
    Object.keys(sources).forEach(k => console.log(`  ${k}: ${sources[k]}`));
  });
}).on('error', err => console.error(err.message));
