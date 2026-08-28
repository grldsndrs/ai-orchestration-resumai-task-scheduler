const url = process.env.LIBRARY_URL || 'https://ais-pre-nvn4vg4ajgsgg2xmfcdaox-203028238423.us-east1.run.app';
const query = process.argv[2];

if (!query) {
  console.error("Usage: npx node query_library.js <query>");
  process.exit(1);
}

async function run() {
  const statusRes = await fetch(`${url}/api/status`);
  if (!statusRes.ok) {
    console.error(`Error: High-performance Library server is not reachable on ${url} (HTTP status: ${statusRes.status}).`);
    process.exit(1);
  }

  const res = await fetch(`${url}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, numChunks: 5, useSearch: true })
  });
  
  if (!res.ok) {
    console.error(`Error querying Library: ${res.statusText}`);
    process.exit(1);
  }
  
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}

run().catch(console.error);
