const { execSync } = require('child_process');
try {
  const output = execSync('git log -p -n 3 src/commands/commands.ts', { encoding: 'utf8' });
  console.log(output.substring(0, 4000));
} catch (e) {
  console.log('Error:', e.message);
}
