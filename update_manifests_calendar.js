const fs = require('fs');

function updateManifest(filePath, isDev) {
    let xml = fs.readFileSync(filePath, 'utf8');

    // 1. Update Rules
    const originRule = `<Rule xsi:type="RuleCollection" Mode="Or">
    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Read" />
    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Edit" />
  </Rule>`;
    const newRule = `<Rule xsi:type="RuleCollection" Mode="Or">
    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Read" />
    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Edit" />
    <Rule xsi:type="ItemIs" ItemType="Appointment" FormType="Read" />
    <Rule xsi:type="ItemIs" ItemType="Appointment" FormType="Edit" />
  </Rule>`;
    xml = xml.replace(originRule, newRule);

    // 2. Update `<bt:Urls>` sections
    // Note: We need to append to `<bt:Urls>` but there are two. We can just replace `</bt:Urls>` with our new URL + `</bt:Urls>`
    const urlDomain = isDev ? 'https://127.0.0.1:3000' : 'https://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net';
    const calendarTaskpaneUrl = `<bt:Url id="calendarTaskpaneUrl" DefaultValue="${urlDomain}/index.html?v=13.7.44&amp;outlook=true&amp;route=calendar" />\n        </bt:Urls>`;
    // we want to be safe with indentation
    xml = xml.replace(/<\/bt:Urls>/g, `  <bt:Url id="calendarTaskpaneUrl" DefaultValue="${urlDomain}/index.html?v=13.7.44&amp;outlook=true&amp;route=calendar" />\n      </bt:Urls>`);

    // 3. Add ExtensionPoints after MessageComposeCommandSurface
    const composeExtEnd = `            </ExtensionPoint>\n          </DesktopFormFactor>`;
    const calendarExtensions = `            </ExtensionPoint>

            <!-- Extension for CALENDAR ATTENDEE (Read) -->
            <ExtensionPoint xsi:type="AppointmentAttendeeCommandSurface">
              <OfficeTab id="TabDefault">
                <Group id="apptAttendeeGroup">
                  <Label resid="groupLabel" />
                  <Control xsi:type="Button" id="apptAttendeeOpenPaneButton">
                    <Label resid="btnLabel" />
                    <Supertip>
                      <Title resid="btnLabel" />
                      <Description resid="btnDesc" />
                    </Supertip>
                    <Icon>
                      <bt:Image size="16" resid="icon16" />
                      <bt:Image size="32" resid="icon32" />
                      <bt:Image size="80" resid="icon80" />
                    </Icon>
                    <Action xsi:type="ShowTaskpane">
                      <SourceLocation resid="calendarTaskpaneUrl" />
                      <SupportsPinning>true</SupportsPinning>
                    </Action>
                  </Control>
                </Group>
              </OfficeTab>
            </ExtensionPoint>

            <!-- Extension for CALENDAR ORGANIZER (Compose) -->
            <ExtensionPoint xsi:type="AppointmentOrganizerCommandSurface">
              <OfficeTab id="TabDefault">
                <Group id="apptOrganizerGroup">
                  <Label resid="groupLabel" />
                  <Control xsi:type="Button" id="apptOrganizerOpenPaneButton">
                    <Label resid="btnLabel" />
                    <Supertip>
                      <Title resid="btnLabel" />
                      <Description resid="btnDesc" />
                    </Supertip>
                    <Icon>
                      <bt:Image size="16" resid="icon16" />
                      <bt:Image size="32" resid="icon32" />
                      <bt:Image size="80" resid="icon80" />
                    </Icon>
                    <Action xsi:type="ShowTaskpane">
                      <SourceLocation resid="calendarTaskpaneUrl" />
                      <SupportsPinning>true</SupportsPinning>
                    </Action>
                  </Control>
                </Group>
              </OfficeTab>
            </ExtensionPoint>
          </DesktopFormFactor>`;
    xml = xml.replace(composeExtEnd, calendarExtensions);

    // 4. Update Version (13.7.43 to 13.7.44)
    xml = xml.replace(/<Version>13\.7\.43<\/Version>/g, '<Version>13.7.44</Version>');

    // 5. In dev manifest ONLY, ensure everything except AppDomains localhost exception is 127.0.0.1
    if (isDev) {
        // First replace any stray localhost that are URLs
        xml = xml.replace(/https:\/\/localhost:3000\/assets\/icon-([0-9]*)\.png/g, 'https://127.0.0.1:3000/assets/icon-$1.png');
        xml = xml.replace(/https:\/\/localhost:3000\/index\.html/g, 'https://127.0.0.1:3000/index.html');
        xml = xml.replace(/https:\/\/localhost:3000\/commands\.html/g, 'https://127.0.0.1:3000/commands.html');
        xml = xml.replace(/https:\/\/localhost:3000\/help\.html/g, 'https://127.0.0.1:3000/help.html');
        // Let AppDomain keep localhost
    }

    fs.writeFileSync(filePath, xml);
    console.log(`Updated ${filePath}`);
}

updateManifest('manifest.xml', true);
updateManifest('manifest.prod.xml', false);
