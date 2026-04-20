import fs from 'fs';

function addV1_1(filename) {
  let xml = fs.readFileSync(filename, 'utf8');
  if (xml.includes('VersionOverridesV1_1')) {
    console.log(filename + ' already has V1_1');
    return;
  }
  
  const reqStart = xml.indexOf('<Requirements>', xml.indexOf('VersionOverridesV1_0'));
  const resEnd = xml.indexOf('</Resources>') + '</Resources>'.length;
  
  const v1_0_content = xml.substring(reqStart, xml.indexOf('<Resources>', reqStart));
  
  const v1_1_block = `
    <VersionOverrides xmlns="http://schemas.microsoft.com/office/mailappversionoverrides/1.1" xsi:type="VersionOverridesV1_1">
${v1_0_content.trimEnd()}
    </VersionOverrides>
`;

  const newXml = xml.substring(0, resEnd) + v1_1_block + xml.substring(resEnd);
  fs.writeFileSync(filename, newXml);
  console.log('Added V1_1 to ' + filename);
}

addV1_1('manifest.xml');
addV1_1('manifest.legacy.xml');
