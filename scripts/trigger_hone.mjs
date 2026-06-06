(async () => {
  try {
    const res = await fetch('http://127.0.0.1:3000/api/jas/hone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jdText: 'We need a senior React dev.' })
    });
    const text = await res.text();
    console.log(res.status, text);
  } catch (e) {
    console.error(e);
  }
})();
