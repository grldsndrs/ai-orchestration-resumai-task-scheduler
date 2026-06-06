const fs = require('fs');
const content = fs.readFileSync('server/workerService.js', 'utf8');
const target = "                                 let contextStr = `\\n\\n--- [NEXUS CONTEXT (TASKS, CALENDAR, & DRAFTS)] ---\\n\\n`;\r\n                                 contextStr += `RELEVANT ACTIVE TASKS:\\n`;";
const target2 = "                                 let contextStr = `\\n\\n--- [NEXUS CONTEXT (TASKS, CALENDAR, & DRAFTS)] ---\\n\\n`;\n                                 contextStr += `RELEVANT ACTIVE TASKS:\\n`;";
const repl = `                                 let contextStr = \`\\n\\n--- [NEXUS CONTEXT (TASKS, CALENDAR, DRAFTS, & ACTIVITY)] ---\\n\\n\`;
                                 try {
                                     console.log(\`[WorkerService] Fetching Nexus Activity Log ledger events...\`);
                                     let startDate = filterResult.calendarStart || null;
                                     let endDate = filterResult.calendarEnd || null;
                                     const ledgerEvents = await GraphUtility.getActivityLogEvents(accessToken, startDate, endDate);
                                     
                                     contextStr += \`NEXUS ACTIVITY LOG (STATE TIMELINE FOR HUMANS/AGENTS):\\n\`;
                                     if (ledgerEvents && ledgerEvents.length > 0) {
                                         for (const ev of ledgerEvents) {
                                             contextStr += \`- Log [\${ev.start?.dateTime}]: \${ev.subject}\\n\`;
                                             if (ev.categories && ev.categories.length > 0) contextStr += \`  Tags: \${ev.categories.join(', ')}\\n\`;
                                             if (ev.bodyPreview) contextStr += \`  Artifact/Link: \${ev.bodyPreview.replace(/\\n/g, ' ').substring(0, 150)}\\n\`;
                                         }
                                     } else {
                                         contextStr += \`No recent activity logs found.\\n\`;
                                     }
                                     contextStr += \`\\n\`;
                                 } catch (e) {
                                     console.error("[WorkerService] Failed to fetch Activity Logs for context", e.message);
                                 }
                                 
                                 contextStr += \`RELEVANT ACTIVE TASKS:\\n\`;`;

let newContent = content;
if (content.includes(target)) {
   newContent = content.replace(target, repl);
} else if (content.includes(target2)) {
   newContent = content.replace(target2, repl);
} else {
   console.log("TARGET NOT FOUND");
   process.exit(1);
}
fs.writeFileSync('server/workerService.js', newContent);
console.log("REPLACED SUCCESSFULLY");
