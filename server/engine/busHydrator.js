export class BusHydrator {
    static async getHydratedBus(accessToken, targetDateStr) { // targetDateStr e.g. '2026-05-11'
        const bus = new Array(96).fill(null);
        
        let tz = 'Pacific Standard Time';
        try {
            const tzRes = await fetch('https://graph.microsoft.com/v1.0/me/mailboxSettings/timeZone', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (tzRes.ok) {
                const tzData = await tzRes.json();
                if (tzData.value) tz = tzData.value;
            }
        } catch(e) { console.warn("Failed to get timezone, defaulting to PST", e); }

        // 1. Mask non-working hours (Local time mapping)
        // 9am = 36 slots, 5pm = 68 slots
        for(let i=0; i<36; i++) bus[i] = 'NON_WORKING';
        for(let i=68; i<96; i++) bus[i] = 'NON_WORKING';

        // 2. Fetch MS Graph events for the day
        try {
            const start = `${targetDateStr}T00:00:00`;
            const end = `${targetDateStr}T23:59:59`;
            const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${start}&endDateTime=${end}`, {
                headers: { 
                    'Authorization': `Bearer ${accessToken}`,
                    'Prefer': `outlook.timezone="${tz}"`
                }
            });
            if (res.ok) {
                const data = await res.json();
                for (const ev of data.value) {
                    if (ev.isAllDay) continue;
                    
                    // Parse "2026-05-11T09:00:00.0000000" safely
                    const sh = parseInt(ev.start.dateTime.substring(11, 13), 10);
                    const sm = parseInt(ev.start.dateTime.substring(14, 16), 10);
                    const eh = parseInt(ev.end.dateTime.substring(11, 13), 10);
                    const em = parseInt(ev.end.dateTime.substring(14, 16), 10);
                    
                    const startSlot = (sh * 60 + sm) / 15;
                    const endSlot = (eh * 60 + em) / 15;
                    
                    for (let i = Math.floor(startSlot); i < Math.ceil(endSlot) && i < 96; i++) {
                        bus[i] = ev.id || 'BUSY';
                    }
                }
            } else {
                console.error(`[BusHydrator] Graph API returned ${res.status}`);
            }
        } catch (e) {
            console.error('[BusHydrator] Error fetching events:', e);
        }
        
        return { bus, timeZone: tz };
    }
}
