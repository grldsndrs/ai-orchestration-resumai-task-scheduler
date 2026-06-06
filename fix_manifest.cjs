const fs = require('fs');

const prodUrl = 'https://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net';
const devUrl = 'https://127.0.0.1:3000';

function applyCalendarChanges(xml, baseUrl) {
    // Ensure the Appointment rules are present
    const rulesBase = `  <Rule xsi:type="RuleCollection" Mode="Or">\n    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Read" />\n    <Rule xsi:type="ItemIs" ItemType="Message" FormType="Edit" />`;
    if (!xml.includes('<Rule xsi:type="ItemIs" ItemType="Appointment" FormType="Read" />')) {
        xml = xml.replace(rulesBase, rulesBase + '\n    <Rule xsi:type="ItemIs" ItemType="Appointment" FormType="Read" />\n    <Rule xsi:type="ItemIs" ItemType="Appointment" FormType="Edit" />');
    }

    // Replace <Version>
    xml = xml.replace(/<Version>[\d.]+<\/Version>/g, '<Version>13.7.44</Version>');

    // Add calendarTaskpaneUrl in appropriate <bt:Urls> sections if missing
    const calendarUrlNode = `  <bt:Url id="calendarTaskpaneUrl" DefaultValue="${baseUrl}/index.html?v=13.7.44&amp;outlook=true&amp;route=calendar" />`;
    if (!xml.includes('id="calendarTaskpaneUrl"')) {
        // Find all </bt:Urls> and insert before
        xml = xml.replace(/<\/bt:Urls>/g, `${calendarUrlNode}\n        </bt:Urls>`);
    }

    // Add ExtensionPoint if missing
    if (!xml.includes('xsi:type="AppointmentAttendeeCommandSurface"')) {
        const insertionMarker = `            </ExtensionPoint>\n          </DesktopFormFactor>`;
        const newExts = `            </ExtensionPoint>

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
        xml = xml.replace(insertionMarker, newExts);
    }
    
    return xml;
}

let devXml = fs.readFileSync('manifest.xml', 'utf8');
let prodXml = fs.readFileSync('manifest.prod.xml', 'utf8');

// apply loopback shield
devXml = devXml.replace(/https:\/\/localhost:3000/g, 'https://127.0.0.1:3000');
// allow AppDomain exception
devXml = devXml.replace(/<AppDomain>https:\/\/127\.0\.0\.1:3000<\/AppDomain>/, '<AppDomain>https://localhost:3000</AppDomain>\n    <AppDomain>https://127.0.0.1:3000</AppDomain>');
// ensure only 1 localhost AppDomain
devXml = devXml.replace(/(<AppDomain>https:\/\/localhost:3000<\/AppDomain>\s*)+/g, '<AppDomain>https://localhost:3000</AppDomain>\n    ');

devXml = applyCalendarChanges(devXml, devUrl);
prodXml = applyCalendarChanges(prodXml, prodUrl);

fs.writeFileSync('manifest.xml', devXml);
fs.writeFileSync('manifest.prod.xml', prodXml);

console.log("Done updating manifests");
