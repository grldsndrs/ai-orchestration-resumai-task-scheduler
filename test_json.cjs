const fs = require('fs');
try {
  const data = fs.readFileSync('user_json.txt', 'utf8');
  JSON.parse(data);
  console.log("Valid JSON");
} catch (e) {
  console.error("Invalid JSON:", e.message);
}
