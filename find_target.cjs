const fs = require('fs');
const content = fs.readFileSync('server/workerService.js', 'utf8');
const lines = content.split(/\r?\n/);
let found = -1;
for (let i = 0; i < lines.length; i++) {
   if (lines[i].includes('NEXUS CONTEXT (TASKS, CALENDAR, & DRAFTS)')) {
      console.log('LINE ' + i + ':', JSON.stringify(lines[i]));
      console.log('LINE ' + (i+1) + ':', JSON.stringify(lines[i+1]));
      found = i;
   }
}
