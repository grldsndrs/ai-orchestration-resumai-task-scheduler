
import { RoutingService } from './RoutingService';
import { PostItem, TaskItem, TaskRequestItem, MeetingItem, OneNotePage } from '../engine/types';

export class WorkflowService {

    /**
     * Ingests raw content (like an email body) into the Neural Memory as a PostItem.
     * Links it to a specific parent Task.
     */
    public static async ingestEmail(taskId: string, content: string, tag: string): Promise<void> {
        await RoutingService.saveGeneratedArtifact(
            `Email Ingest [${tag}]`, 
            content, 
            'PostItem', 
            { parentId: taskId, contextTag: tag, from: 'User' }
        );
    }

    /**
     * Assembles a "Context Frame" - a massive prompt context containing all 
     * relevant artifacts (Emails, Notes, Sub-tasks, Meetings) for a given Master Task.
     * Used to seed the LLM with full history.
     */
    public static async assembleContextFrame(taskId: string): Promise<string> {
        const allItems = await RoutingService.fetchOutlookItems();
        
        // Find the Parent Task
        const task = allItems.find(i => i.id === taskId) as TaskItem;
        if (!task) return `Task ${taskId} not found in Neural Memory.`;

        // Find linked artifacts (The "Papers" in the folder)
        // We look for items that point TO this task via parentId or parentTaskId
        const artifacts = allItems.filter(i => 
            (i.type === 'PostItem' || i.type === 'TaskRequestItem' || i.type === 'MeetingItem' || i.type === 'OneNotePage' || i.type === 'TaskItem') && 
            ((i as any).parentId === taskId || (i as any).parentTaskId === taskId) &&
            i.id !== taskId // Exclude self
        ) as (PostItem | TaskRequestItem | MeetingItem | OneNotePage | TaskItem)[];

        // Sort by time (Chronological Narrative)
        artifacts.sort((a, b) => {
            const timeA = a.lastModificationTime ? new Date(a.lastModificationTime).getTime() : 0;
            const timeB = b.lastModificationTime ? new Date(b.lastModificationTime).getTime() : 0;
            return timeA - timeB;
        });

        // Construct the Mega-Prompt
        let frame = `### JOB APPLICATION CONTEXT: ${task.subject}\n`;
        frame += `CURRENT STAGE: ${task.workflowState || 'INGESTION'}\n`;
        frame += `STATUS: ${task.status}\n`;
        frame += `This document contains the chronological history of all artifacts, communications, and notes related to this specific job application.\n\n`;
        
        frame += `--- ARTIFACTS (${artifacts.length}) ---\n`;
        
        if (artifacts.length === 0) {
            frame += "(No artifacts found. This is a cold start.)\n";
        }

        artifacts.forEach((art, index) => {
            let typeLabel = 'MEMORY NOTE';
            let meta = '';
            
            if (art.type === 'TaskRequestItem') {
                typeLabel = 'DELEGATION REQUEST';
                meta = `TO: ${(art as TaskRequestItem).to}\nSTATUS: ${(art as TaskRequestItem).responseState || 'Pending'}\n`;
            } else if (art.type === 'MeetingItem') {
                typeLabel = 'SCHEDULED INTERVIEW';
                meta = `START: ${(art as MeetingItem).start}\nATTENDEES: ${(art as MeetingItem).requiredAttendees?.join(', ') || 'None'}\n`;
            } else if (art.type === 'OneNotePage') {
                typeLabel = 'ONENOTE PAGE';
                meta = `SECTION: ${(art as OneNotePage).notebookSection}\n`;
            } else if (art.type === 'TaskItem') {
                typeLabel = 'DERIVED SUB-TASK';
                meta = `STATUS: ${(art as TaskItem).status}\nWORK: ${(art as TaskItem).totalWork || 0}m\n`;
            } else if (art.type === 'PostItem') {
                 meta = `FROM: ${(art as PostItem).from || 'System'}\nTAG: ${(art as PostItem).contextTag || 'General'}\n`;
            }

            frame += `\n[ITEM ${index + 1}: ${typeLabel}] (${art.lastModificationTime || 'Unknown Time'})\n`;
            frame += meta;
            frame += `CONTENT:\n${art.body || '(Empty)'}\n`;
            frame += `--------------------------------------------------\n`;
        });

        return frame;
    }
}
