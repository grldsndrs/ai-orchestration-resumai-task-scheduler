const fs = require('fs');

let manifest = fs.readFileSync('manifest.xml', 'utf8');
manifest = manifest.replace(/<Version>13\.7\.39<\/Version>/g, '<Version>13.7.40</Version>');
manifest = manifest.replace(/https:\/\/localhost:3000/g, 'https://127.0.0.1:3000');
// Restore the one AppDomain that needs to be localhost
manifest = manifest.replace(/<AppDomain>https:\/\/127\.0\.0\.1:3000<\/AppDomain>\n\s*<AppDomain>https:\/\/127\.0\.0\.1:3000<\/AppDomain>/, '<AppDomain>https://localhost:3000</AppDomain>\n        <AppDomain>https://127.0.0.1:3000</AppDomain>');
fs.writeFileSync('manifest.xml', manifest);

let prodManifest = fs.readFileSync('manifest.prod.xml', 'utf8');
prodManifest = prodManifest.replace(/<Version>13\.7\.39<\/Version>/g, '<Version>13.7.40</Version>');
fs.writeFileSync('manifest.prod.xml', prodManifest);

console.log('Manifests updated');
