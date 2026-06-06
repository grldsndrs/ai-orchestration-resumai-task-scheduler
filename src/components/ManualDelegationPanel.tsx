import React, { useState, useEffect, useRef } from 'react';
import Distributor from '../services/Distributor';
import { showManualActionDialog } from '../utils/routeM';

interface DelegatedTask {
    id: string;
    prompt: string | string[];
}

export default function ManualDelegationPanel() {
    const [tasks, setTasks] = useState<DelegatedTask[]>([]);
    const processingRef = useRef(false);

    useEffect(() => {
        const handleDelegated = (e: any) => {
            const { id, prompt } = e.detail;
            setTasks(prev => {
                if (prev.find(t => t.id === id)) return prev;
                return [...prev, { id, prompt }];
            });
        };

        const handleRecovered = (e: any) => {
            const { id } = e.detail;
            setTasks(prev => prev.filter(t => t.id !== id));
        };

        window.addEventListener('AI_TASK_DELEGATED', handleDelegated);
        window.addEventListener('AI_TASK_RECOVERED', handleRecovered);

        return () => {
            window.removeEventListener('AI_TASK_DELEGATED', handleDelegated);
            window.removeEventListener('AI_TASK_RECOVERED', handleRecovered);
        };
    }, []);

    useEffect(() => {
        const processTasks = async () => {
            if (tasks.length === 0 || processingRef.current) return;
            processingRef.current = true;

            const activeTask = tasks[0];

            try {
                const text = await showManualActionDialog(activeTask.prompt);
                Distributor.getInstance().resolveManual(activeTask.id, {
                    text: text,
                    status: 'SUCCESS'
                });
            } catch (err: any) {
                if (err.message === 'ROUTE_M_CANCELLED') {
                    Distributor.getInstance().rejectManual(activeTask.id);
                } else {
                    console.error('[Route M] Stage failed', err);
                }
            } finally {
                setTasks(prev => prev.filter(t => t.id !== activeTask.id));
                processingRef.current = false;
            }
        };

        processTasks();
    }, [tasks]);

    return null;
}
