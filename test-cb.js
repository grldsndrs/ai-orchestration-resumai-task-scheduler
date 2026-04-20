import fetch from 'node-fetch';

async function run() {
  console.log("Testing circuit breaker on Route C...");
  
  // Send a few requests to trigger failure and circuit breaker
  for (let i = 0; i < 5; i++) {
    let res = await fetch('http://127.0.0.1:3000/api/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: `test_cb_${Date.now()}_${i}`,
        type: 'CODE',
        payload: { highFidelity: 'Hello world' }
      })
    });
    let data = await res.json();
    console.log(`Request ${i}: status=${data.status}, route=${data.route || data.result?.type || 'unknown'}`);
  }

  // Check health
  let res = await fetch('http://127.0.0.1:3000/api/health');
  let data = await res.json();
  console.log("Cooldowns:", data.registers.cooldownUntil);
}

run();
