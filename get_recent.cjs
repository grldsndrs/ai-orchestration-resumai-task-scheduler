const fs = require("fs");
const files = [];

function walkDir(dir) {
    if (dir.includes("node_modules") || dir.includes(".git") || dir.includes("/dist")) return;
    try {
      const list = fs.readdirSync(dir);
      for (const f of list) {
          const path = dir + "/" + f;
          try {
             const stat = fs.statSync(path);
             if (stat.isDirectory()) {
                 walkDir(path);
             } else {
                 if (Date.now() - stat.mtimeMs < 1000 * 60 * 60) {
                     files.push({ path, t: stat.mtimeMs });
                 }
             }
          } catch(e) {}
      }
    } catch(e) {}
}
walkDir(".");
files.sort((a,b) => b.t - a.t);
console.log(files.slice(0, 20).map(f => f.path).join("\n"));
