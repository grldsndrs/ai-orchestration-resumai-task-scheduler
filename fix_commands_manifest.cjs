const fs = require('fs');

function patchManifest(fileUrl) {
    let content = fs.readFileSync(fileUrl, 'utf8');

    // 1. Add ShortStrings
    content = content.replace(
        '<bt:String id="btnRenderPrintDashboardLabel" DefaultValue="Print View" />',
        '<bt:String id="btnRenderPrintDashboardLabel" DefaultValue="Print View" />\n        <bt:String id="btnAssignToPRLabel" DefaultValue="Assign to PR" />'
    );
    content = content.replace( // For second section of strings if it exists
        '<bt:String id="btnRenderPrintDashboardLabel" DefaultValue="Print View" />',
        '<bt:String id="btnRenderPrintDashboardLabel" DefaultValue="Print View" />\n          <bt:String id="btnAssignToPRLabel" DefaultValue="Assign to PR" />'
    );

    // 2. Add LongStrings
    content = content.replace(
        '<bt:String id="btnRenderPrintDashboardDesc" DefaultValue="Generate and open a print view dashboard." />',
        '<bt:String id="btnRenderPrintDashboardDesc" DefaultValue="Generate and open a print view dashboard." />\n        <bt:String id="btnAssignToPRDesc" DefaultValue="Move message to PublicRelations queue." />'
    );
    content = content.replace( // For second section of strings
        '<bt:String id="btnRenderPrintDashboardDesc" DefaultValue="Generate and open a print view dashboard." />',
        '<bt:String id="btnRenderPrintDashboardDesc" DefaultValue="Generate and open a print view dashboard." />\n          <bt:String id="btnAssignToPRDesc" DefaultValue="Move message to PublicRelations queue." />'
    );

    // 3. Add to first group
    const template1 = `                      <Item id="btnAssignToPR">
                        <Label resid="btnAssignToPRLabel" />
                        <Supertip><Title resid="btnAssignToPRLabel" /><Description resid="btnAssignToPRDesc" /></Supertip>
                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>
                        <Action xsi:type="ExecuteFunction"><FunctionName>assignToPublicRelations</FunctionName></Action>
                      </Item>`;
    
    content = content.replace(
        '                      <Item id="btnRenderPrintDashboard">\n                        <Label resid="btnRenderPrintDashboardLabel" />\n                        <Supertip><Title resid="btnRenderPrintDashboardLabel" /><Description resid="btnRenderPrintDashboardDesc" /></Supertip>\n                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>\n                        <Action xsi:type="ExecuteFunction"><FunctionName>renderPrintDashboard</FunctionName></Action>\n                      </Item>',
        '                      <Item id="btnRenderPrintDashboard">\n                        <Label resid="btnRenderPrintDashboardLabel" />\n                        <Supertip><Title resid="btnRenderPrintDashboardLabel" /><Description resid="btnRenderPrintDashboardDesc" /></Supertip>\n                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>\n                        <Action xsi:type="ExecuteFunction"><FunctionName>renderPrintDashboard</FunctionName></Action>\n                      </Item>\n' + template1
    );

    // 4. Add to Compose group
    const template2 = `                      <Item id="btnAssignToPRCompose">
                        <Label resid="btnAssignToPRLabel" />
                        <Supertip><Title resid="btnAssignToPRLabel" /><Description resid="btnAssignToPRDesc" /></Supertip>
                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>
                        <Action xsi:type="ExecuteFunction"><FunctionName>assignToPublicRelations</FunctionName></Action>
                      </Item>`;

    content = content.replace(
        '                      <Item id="btnRenderPrintDashboardCompose">\n                        <Label resid="btnRenderPrintDashboardLabel" />\n                        <Supertip><Title resid="btnRenderPrintDashboardLabel" /><Description resid="btnRenderPrintDashboardDesc" /></Supertip>\n                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>\n                        <Action xsi:type="ExecuteFunction"><FunctionName>renderPrintDashboard</FunctionName></Action>\n                      </Item>',
        '                      <Item id="btnRenderPrintDashboardCompose">\n                        <Label resid="btnRenderPrintDashboardLabel" />\n                        <Supertip><Title resid="btnRenderPrintDashboardLabel" /><Description resid="btnRenderPrintDashboardDesc" /></Supertip>\n                        <Icon><bt:Image size="16" resid="icon16" /><bt:Image size="32" resid="icon32" /><bt:Image size="80" resid="icon80" /></Icon>\n                        <Action xsi:type="ExecuteFunction"><FunctionName>renderPrintDashboard</FunctionName></Action>\n                      </Item>\n' + template2
    );

    // Bump version
    const versionMatch = content.match(/<Version>([^<]+)<\/Version>/);
    if (versionMatch) {
        const parts = versionMatch[1].split('.');
        parts[parts.length - 1] = parseInt(parts[parts.length - 1]) + 1;
        const newVersion = parts.join('.');
        content = content.replace(/<Version>[^<]+<\/Version>/, `<Version>${newVersion}</Version>`);
    }

    fs.writeFileSync(fileUrl, content);
}

patchManifest('manifest.xml');
patchManifest('manifest.prod.xml');
console.log('Manifest patched explicitly');
