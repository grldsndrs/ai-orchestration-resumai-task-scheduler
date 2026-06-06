import { GraphUtility } from './server/graphUtility.js';

async function run() {
    try {
        const token = await GraphUtility.getAppOnlyToken();
        const me = await fetch('https://graph.microsoft.com/v1.0/users/grldsndrs@gmail.com/todo/lists', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());
        
        console.log("Lists:", me.value?.map(l => l.id + ' ' + l.displayName));
        
        const listId = me.value[0].id;
        
        // Try creating a task with HTML
        const payload = {
            title: "Test Task HTML Formatting",
            body: {
                contentType: "html",
                content: "<h2>Header</h2>\n<p>Line 1</p>\n<p>Line 2<br>Line 3</p>"
            }
        };
        
        const res = await fetch(`https://graph.microsoft.com/v1.0/users/grldsndrs@gmail.com/todo/lists/${listId}/tasks`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(r => r.json());
        
        console.log("Created task body:", JSON.stringify(res.body));
        
        // Clean up
        await fetch(`https://graph.microsoft.com/v1.0/users/grldsndrs@gmail.com/todo/lists/${listId}/tasks/${res.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        
    } catch (e) {
        console.error(e);
    }
}
run();
