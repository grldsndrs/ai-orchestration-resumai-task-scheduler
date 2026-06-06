const fs = require('fs');

const replaceInFile = (file) => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Replace e.message.includes...
    content = content.replace(/(\w+)\.message\.includes\('InvalidAuthenticationToken'\)/g, "$1.message.includes('InvalidAuthenticationToken') || $1.message.includes('IDX14100')");
    
    fs.writeFileSync(file, content, 'utf8');
};

replaceInFile('server/workerService.js');
replaceInFile('server/index.js');
replaceInFile('server/schedulerDaemon.js');
console.log('Replaced successfully');
