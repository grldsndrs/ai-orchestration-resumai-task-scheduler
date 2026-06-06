export async function showManualActionDialog(prompt: string | string[]): Promise<string> {
    return new Promise(async (resolve, reject) => {
        try {
            await fetch('/api/route-m/stage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });

            if (typeof Office !== 'undefined' && Office.context && Office.context.ui) {
                const protocol = window.location.protocol;
                const host = window.location.host;
                const dialogUrl = `${protocol}//${host}/route-m.html`;

                Office.context.ui.displayDialogAsync(dialogUrl, { height: 60, width: 40, promptBeforeOpen: false }, (asyncResult) => {
                    if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                        reject(new Error("Dialog failed: " + asyncResult.error.message));
                        return;
                    }

                    const dialog = asyncResult.value;
                    dialog.addEventHandler(Office.EventType.DialogMessageReceived, (arg: any) => {
                        dialog.close();
                        try {
                            const msg = JSON.parse(arg.message);
                            if (msg.type === 'ROUTE_M_SUBMIT') {
                                resolve(msg.data);
                            } else if (msg.type === 'ROUTE_M_CANCEL') {
                                reject(new Error("ROUTE_M_CANCELLED"));
                            }
                        } catch (e) {
                            reject(e);
                        }
                    });

                    dialog.addEventHandler(Office.EventType.DialogEventReceived, (arg: any) => {
                        if (arg.error === 12006) {
                            reject(new Error("ROUTE_M_CANCELLED"));
                        }
                    });
                });
            } else {
                reject(new Error("No Office Context available"));
            }
        } catch (e) {
            reject(e);
        }
    });
}
