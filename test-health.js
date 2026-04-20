import fetch from 'node-fetch';

async function run() {
  let res = await fetch('http://127.0.0.1:8080/api/health');
  let text = await res.text();
  console.log(text);
}

run();
