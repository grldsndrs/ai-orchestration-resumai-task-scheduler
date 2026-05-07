import React from 'react';
import NetworkingForm from './NetworkingForm';

export default function NetworkingWorkspace() {
    return (
        <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden justify-center py-6 px-4">
            <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 shadow-2xl rounded-lg overflow-hidden flex flex-col">
                <NetworkingForm />
            </div>
        </div>
    );
}
