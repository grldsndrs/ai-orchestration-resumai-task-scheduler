
export type BusBar = ReadonlyArray<string | null>;
export type SlotIndex = number;

export enum AllocationStatus {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE'
}

// Configuration (Static Policy)
export interface RoutePolicy {
    frequency: 'TWICE_DAILY' | 'HOURLY' | 'EVERY_3_HOURS' | 'EVERY_4_HOURS' | 'EVERY_6_HOURS' | 'INSTANT';
    batchSize: number; // Max items to aggregate per run
}

// Runtime State (Dynamic)
export interface RouteRuntimeState {
    nextSlot: number; // Timestamp
    lastRun: number; // Timestamp
    status: 'IDLE' | 'COOLDOWN' | 'PROCESSING';
}

export type AgentRole = 'STRATEGIST' | 'ANALYST' | 'ARCHITECT' | 'CLERK';

export interface AgentPersona {
    role: AgentRole;
    alias: string;
    route: 'ROUTE_A' | 'ROUTE_B' | 'ROUTE_C' | 'ROUTE_D';
    name: string;
}

export interface QuotaConfig {
    simulationMode: boolean;
    allowLiveAgent?: boolean;
    dailyLimit: number;
    dailyUsage: number;
    minuteLimit: number;
    minuteUsage: number;
    // Policy definitions
    policies: {
        ROUTE_A: RoutePolicy; // Gemini Pro (Strategy)
        ROUTE_B: RoutePolicy; // Gemini Flash (Analysis)
        ROUTE_C: RoutePolicy; // Copilot (Coding)
        ROUTE_D: RoutePolicy; // Local (Maintenance)
    };
}

export interface SlotRequest {
  userId: string;
  startSlot: number;
  endSlot: number;
  dateContext: string;
}

export interface AuditLog {
  timestamp: number;
  action: string;
  userId: string;
  affectedSlots: number[];
  fingerprint: string;
  conflicts?: { slot: number }[];
}

export interface AllocationResult {
  status: AllocationStatus;
  bus: BusBar;
  audit: AuditLog;
  error?: Error;
}

export interface BusState {
  bus: BusBar;
  version: number;
  fingerprint: string;
}

export interface IBusRepository {
  getBusForDate(dateStr: string): Promise<BusState>;
  saveBusForDate(dateStr: string, bus: BusBar, expectedVersion: number, context?: any): Promise<number>;
  saveBusWithRetry(dateStr: string, applyChanges: (currentBus: BusBar) => BusBar, maxRetries?: number): Promise<{ version: number, retriesUsed: number }>;
}

export type TaskContext = 'WORK' | 'SOCIAL' | 'PLAY';

export interface ElectricalProperties {
  voltage: 'HIGH' | 'MEDIUM' | 'LOW';
  voltageAccumulator?: number;
  amperage: number;
  phase: 'MORNING' | 'DAY' | 'EVENING';
}

export interface GraduationData {
  softStart?: number;
  hardDeadline?: number;
  affinity?: string;
}

export type OutlookItemType = 'MailItem' | 'TaskItem' | 'JournalItem' | 'OneNoteNotebook' | 'OneNoteSection' | 'OneNotePage' | 'OneNoteSubPage' | 'PostItem' | 'ContactItem' | 'MeetingItem' | 'TaskRequestItem' | 'IPM.Post.Nexus.JAS' | 'IPM.Post.Nexus.Lazarus' | 'IPM.Post.Nexus.RAG';

export interface ExtendedProperties {
    'Nexus.JAS.MarketAnalysis'?: string;
    'Nexus.JAS.SpinStrategy'?: string;
    'Nexus.RAG.SourceUrl'?: string;
    'Nexus.RAG.SyncStatus'?: string;
    'Nexus.Lazarus.LegacyCode'?: string;
    'Nexus.Lazarus.ModernizationPlan'?: string;
    'Nexus.Focus.Category'?: string;
    'Nexus.Focus.LinkedTasks'?: string;
}

export interface AgentRuntimeConfig {
    enabled: boolean;
    mode: 'CLI_SERVER' | 'REMOTE_NODE' | 'MANAGED_PROCESS';
    port: number;
    capabilities: {
        fileSystem: boolean;
        gitOps: boolean;
        webSearch: false;
        githubMcp: false;
    };
    security: {
        allowWrite: boolean;
        allowedPaths: string[];
    };
}

export interface IntegrationState {
    status: 'NATIVE' | 'MIGRATED' | 'SYNCED' | 'GEMINI_TO_ONENOTE' | 'GEMINI_TO_COPILOT' | 'COPILOT_AGENT';
    sourceApp?: 'Outlook' | 'OneNote' | 'Copilot' | 'Gemini';
    migratedTo?: string;
    derivedFrom?: string;
}

export interface BaseOutlookItem {
  id: string;
  entryID: string;
  subject: string;
  body: string;
  categories: string[];
  lastModificationTime: string;
  integration?: IntegrationState;
  customProperties?: Record<string, string>;
  extendedProperties?: ExtendedProperties;
  conversationId?: string; // Critical for linking "Manila Folder" items and Copilot Context
}

export interface JournalItem extends BaseOutlookItem {
  type: 'JournalItem';
  typeDescription: 'Goal Node';
  start?: string;
}

export interface MailItem extends BaseOutlookItem {
  type: 'MailItem';
  typeDescription: 'Goal UI / Trigger';
  senderEmailAddress: string;
  receivedTime: string;
  importance: 'Low' | 'Normal' | 'High';
  isRead: boolean;
  internetMessageId?: string;
}

// NEW: Meeting Request Item
export interface MeetingItem extends BaseOutlookItem {
    type: 'MeetingItem';
    typeDescription: 'Calendar Slot';
    start: string;
    end: string;
    organizer: string;
    requiredAttendees: string[];
    optionalAttendees: string[];
    location?: string;
}

// --- WORKFLOW STATE TYPES ---
export type WorkflowStage = 
    | 'INGESTION'          // User gathering JD/Context
    | 'ANALYSIS_PENDING'   // Waiting for Route A Appointment
    | 'ANALYSIS_COMPLETE'  // Analysis done, waiting for Human Review
    | 'FORKED'             // Split into Gauntlet/Lazarus
    | 'LAZARUS_PLANNING'   // Route C generating plan
    | 'GAUNTLET_DRAFTING'  // Route B generating resume
    | 'CRYSTALLIZATION'    // Merging streams (Route C)
    | 'APPROVED'           // Ready for RAG
    | 'ARCHIVED';

export interface TaskItem extends BaseOutlookItem {
  type: 'TaskItem';
  typeDescription: 'Staging Node' | 'OneNote Shadow Task' | 'Goal Node' | 'Atomic Task';
  dueDate?: string;
  startDate?: string;
  status: 'NotStarted' | 'InProgress' | 'Complete' | 'Waiting';
  percentComplete: number;
  importance: 'Low' | 'Normal' | 'High';
  totalWork?: number; 
  actualWork?: number; 
  billingInformation?: string; 
  companies?: string; 
  mileage?: string; 
  origin?: 'Outlook' | 'OneNote' | 'Copilot'; 
  
  // WORKFLOW METADATA
  workflowState?: WorkflowStage;
  linkedArtifacts?: string[]; // IDs of PostItems (Memory)
  owner?: string; // The Human
  delegatedTo?: string; // The AI Alias
  
  hierarchy?: {
      notebook: string; 
      section: string;  
      page: string;     
  };
}

// NEW: Task Request Item (The Carrier Pigeon)
export interface TaskRequestItem extends BaseOutlookItem {
    type: 'TaskRequestItem';
    typeDescription: 'Delegation Request';
    to: string; // The AI Alias
    responseState: 'None' | 'Accepted' | 'Declined';
    parentTaskId: string; // Link back to the Master Task
    importance?: 'Low' | 'Normal' | 'High';
    isRead?: boolean;
}

// HIERARCHY LEVEL 1: GOAL
export interface OneNoteNotebook extends BaseOutlookItem {
    type: 'OneNoteNotebook';
    typeDescription: 'Goal Container';
    isVirtual: boolean; // True if it only exists as a folder, not a file
}

// HIERARCHY LEVEL 2: AMBITION
export interface OneNoteSection extends BaseOutlookItem {
    type: 'OneNoteSection';
    typeDescription: 'Ambition Container';
    parentNotebook: string;
}

// HIERARCHY LEVEL 3: INTEREST
export interface OneNotePage extends BaseOutlookItem {
    type: 'OneNotePage';
    typeDescription: 'Interest Node';
    parentNotebook: string; 
    notebookSection: string; 
    isUnfinished: boolean;
    analysisState?: 'FRESH' | 'STALE' | 'INTERVENTION_QUEUED' | 'AI_RESEARCH_MODE';
}

// HIERARCHY LEVEL 4: ATOMIC TASK (Virtual - Not Createable via API)
export interface OneNoteSubPage extends BaseOutlookItem {
    type: 'OneNoteSubPage';
    typeDescription: 'Atomic Task';
    parentNotebook: string;
    notebookSection: string;
    parentPage: string;
}

export interface MemoryGram {
    id: string;
    timestamp: string;
    trigger: {
        type: 'ATOM_INGEST' | 'EMAIL_TRIAGE' | 'TASK_SCHEDULING';
        sourceId: string;
    };
    decision: {
        action: string; 
        target: string; 
        confidence: number;
    };
    reasoning: string; 
    topology?: {
        branch: string;
        vault: string;
        operation: 'TERMINAL_BUD' | 'AUXILIARY_BUD' | 'ADVENTITIOUS_SHOOT';
    };
    agentSignature: string; 
}

export interface PostItem extends BaseOutlookItem {
    type: 'PostItem';
    typeDescription: 'Hot Memory'; 
    from: string; 
    isReadOnly: boolean; 
    memoryGram?: MemoryGram; 
    
    // NEW: Workflow Context Tag
    contextTag?: 'JD' | 'USER_QA' | 'AI_ANALYSIS' | 'RESUME_DRAFT' | 'IMPLEMENTATION_PLAN' | 'REPO_LINK' | 'COPILOT_RESPONSE';
    parentId?: string; // ID of the parent TaskItem
}

export interface ContactItem extends BaseOutlookItem {
    type: 'ContactItem';
    typeDescription: 'Agent Persona';
    givenName: string; 
    surname: string;   
    jobTitle: string;  
}

export interface NexusJASItem extends BaseOutlookItem {
    type: 'IPM.Post.Nexus.JAS';
    typeDescription: 'Job Application Session';
}

export interface NexusLazarusItem extends BaseOutlookItem {
    type: 'IPM.Post.Nexus.Lazarus';
    typeDescription: 'Project Resurrection';
}

export interface NexusRAGItem extends BaseOutlookItem {
    type: 'IPM.Post.Nexus.RAG';
    typeDescription: 'RAG Ingestion Node';
}

export type OutlookItem = JournalItem | MailItem | TaskItem | OneNoteNotebook | OneNoteSection | OneNotePage | OneNoteSubPage | PostItem | ContactItem | MeetingItem | TaskRequestItem | NexusJASItem | NexusLazarusItem | NexusRAGItem;

export interface CopilotInstruction {
    action: 'DRAFT_REPLY' | 'SCHEDULE_REQUEST' | 'SUMMARIZE' | 'RESEARCH_DELEGATION';
    requestedTool?: 'SEARCH' | 'DATA_ANALYSIS' | 'MEETING_SCHEDULER';
    subject: string;
    content: string;
    dialogueContext?: string;
}

export interface TriageArtifact {
    id: string;
    source: 'GitHub' | 'OneDrive' | 'LocalDisk';
    name: string;
    status: 'BROKEN' | 'STALE' | 'ABANDONED';
    lastTouched: string;
    path: string;
    detectedIssues: string[];
    relevanceScore?: number;
    decayScore?: number;
    matchingSkills?: string[];
    spinData?: {
        potential: 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
        nuggets: string[];
        reasoning: string;
    };
    reviewBrief?: {
        generatedAt: string;
        techAudit: string;
        riskAnalysis: string;
        reviewAgenda: string[];
    };
}

export interface ResurrectionResult {
    projectId: string;
    modernReadme?: string;
    resumeBullets?: string[];
    techStack?: string[];
    modernizationStrategy: string | {
        skillsMapping: Record<string, string>;
        steps: Array<{
            step: number;
            description: string;
        }>;
    };
    verificationPlan?: string[]; // Agent-generated checklist
    autoExecuted?: boolean;
    executionLog?: string[];
    availableRepositories?: string[]; // NEW: List of repos scanned by GitHub Models
    availableAnswers?: string[]; // NEW: List of StackExchange answers scanned
}

export type AssetContextType = 'job_application' | 'project_artifact' | 'learning_goal' | 'online_identity' | 'linkedin_update' | 'historical_traffic';
export type LifecycleStatus = 'active' | 'archived' | 'broken' | 'draft' | 'gold_standard';

export interface IngestionManifest {
  guid: string;
  createdAt: string;
  uploader: string;
  contextType: AssetContextType;
  version: number;
  previousManifestGuid?: string;
  lifecycle: {
    status: LifecycleStatus;
    reason?: string;
  };
  metadata: {
    title?: string;
    jobUrl?: string;
    tags?: string[];
    description?: string;
  };
  assets: {
    filename: string;
    path: string;
    isReference: boolean;
    mimeType: string;
  }[];
  status: 'completed';
}

export interface ProjectFile {
  path: string;
  content: string;
  language: string;
  status?: 'synced' | 'modified' | 'new' | 'deleted';
  changeReason?: string;
  syncIndex?: number;
}

export interface ReconciliationEntry {
  timestamp: string;
  action: string;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING' | 'WARNING';
  details: string;
  idempotencyKey?: string;
}

export interface TestResult {
    id: number;
    suite: string;
    name: string;
    status: 'PASS' | 'FAIL';
    duration: number;
    error?: string;
}

export interface RagNode {
    id: string;
    filename: string;
    created: string;
    modified: string;
    fingerprint: string;
    parentId?: string;
    semanticTag: 'RESUME' | 'COVER_LETTER' | 'PROJECT' | 'JOB_DESCRIPTION' | 'OTHER';
    clusterId: string;
    branchId: string;
    similarityScore: number;
    styleTags?: string[];
}

export interface RagIndex {
    rootId: string;
    generatedAt: string;
    nodes: RagNode[];
    threadSummary: string;
    clusterMap: Record<string, string[]>;
}

export interface HistoricalAnalysis {
    firstSeen: string;
    suspectedDuration: string;
    source: string;
    verdict: 'FRESH' | 'STALE' | 'GHOST';
}

export interface GhostJobAnalysis {
    score: number;
    isGhost: boolean;
    redFlags: string[];
    verdict: string;
    historicalAnalysis?: HistoricalAnalysis;
    confidenceScore: number; // 0-100
    estimatedPostedDate?: string;
}

export interface KeywordMetric {
    term: string;
    count: number;
    category: 'HARD_SKILL' | 'SOFT_SKILL' | 'ROLE_SPECIFIC' | 'CULTURE';
}

export interface SentimentAnalysis {
    local: {
        tone: string;
        keywords: string[];
    };
    community: {
        signals: string[];
        sources: string[];
        sentiment: 'POSITIVE' | 'NEGATIVE' | 'MIXED' | 'UNKNOWN';
    };
    subtext: string;
}

export interface CopilotBrief {
    prompt: string;
    forwardingPrompt?: string;
    keyFacts: string[];
    suggestedDrafts: Array<{
        title: string;
        description: string;
        content?: string;
    }>;
}

export type SurveyUrlType = 'PROFILE' | 'ROLE' | 'SUPPLEMENTAL';

export interface SurveyTask {
    id: string;
    url: string;
    type: SurveyUrlType;
    status: 'PENDING' | 'INGESTING' | 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'MANUAL_ACTION_REQUIRED';
    title?: string;
    resumeUsed?: string;
    analysis?: string;
    prompt?: string;
    error?: string;
    addedAt: number;
    completedAt?: number;
}

export interface SurveySession {
    tasks: SurveyTask[];
    auditLog: string[];
    activeTaskId?: string;
}

export interface JobMarketAnalysis {
    jobTitle?: string; // NEW: Extracted job title
    company?: string; // NEW: Extracted company name
    ghostAnalysis: GhostJobAnalysis;
    sentimentAnalysis: SentimentAnalysis;
    keywords: KeywordMetric[];
    citations?: string[]; 
    companyProfile: { 
        mission: string;
        salary: { junior: number; mid: number; senior: number };
    };
    artifacts?: {
        resumeDraft: string;
        coverLetterDraft: string;
    };
    critique?: string;
    viabilityScore: number; // 0-100: "Velvet Rope" Pass/Fail
    painPoints: string[];
    competitors: string[];
    copilotBrief?: CopilotBrief;
    links?: string[]; // NEW: Extracted links from JD
    instruction?: string;
    prompt?: string;
}

export interface SpinStrategy {
  theme: string;
  angle?: string;
  keywords: string[];
  tone: string;
  painPoints: string[];
  objectionHandling?: string[];
}

export interface TrajectoryAnalysis {
  narrative: string;
  evidencePoints: string[];
  momentum: 'ACCELERATING' | 'PIVOTING' | 'STAGNANT';
}

export interface EmailStructure {
    subject: string;
    subjectLine?: string;
    salutation: string;
    openingHook: string;
    hook?: string;
    narrativeBridge: string;
    valueProposition: string;
    differentiation: string;
    closingAsk: string;
    callToAction?: string;
    signoff: string;
}

export interface OneNoteDraft {
    title: string;
    content: string; // Markdown
    tags: string[];
}

export interface SpinResult {
  strategy: SpinStrategy;
  trajectory: TrajectoryAnalysis;
  emailStructure: EmailStructure;
  oneNoteDrafts: OneNoteDraft[];
  strategyText?: string;
  finalDraft?: string; 
  copilotBrief?: CopilotBrief;
  // NEW: Iteration Tracking for Self-Healing
  iteration?: number;
  optimizationNotes?: string;
  instruction?: string;
  prompt?: string;
}

export interface GitStrategy {
    operation: 'COMMIT' | 'BRANCH' | 'REBASE';
    targetBranch: string;
    newBranchName?: string;
    commitMessage: string;
    reasoning: string;
}

export interface AdversaryResult {
    adversary: 'ATS_GATEKEEPER' | 'RECRUITER_6SEC' | 'EXECUTIVE_SKEPTIC';
    status: 'SURVIVED' | 'KILLED' | 'DAMAGED';
    damageReport: string;
    survivalProbability: number;
}

export interface GauntletReport {
    timestamp: string;
    overallSurvivalRate: number;
    results: AdversaryResult[];
}

export interface CrystalResult {
    finalMarkdown: string;
    coverLetter: string;
    humanizationScore: number;
    adversaryAgreement: string;
    toneProfile: 'AUTHORITATIVE_VET' | 'MODERN_LEAD' | 'TECHNICAL_ARCHITECT';
    nuggets: string[];
    debateTranscript: string;
}

export type HandshakeState = 'IDLE' | 'DRAFTING' | 'AWAITING_COPILOT' | 'PROCESSING_FEEDBACK' | 'STORED';

export interface ArchivalResult {
    filename: string;
    summary: string;
    tags: string[];
    githubPath: string;
}

export interface SimulationConfig {
    emailInterval: number; // ms
    overrideProbability: number; // 0-100
    entropyLevel: number; // 0-100
}

export interface SdkKnowledge {
    lastUpdated: string;
    analysis: string;
    snippet: string;
}

export type ViewMode = string;

export type MockScenarioType = 'MORNING_FLOOD' | 'EXECUTIVE_OVERRIDE' | 'GHOST_JOB_TRAP' | 'BREATHER_STRESS' | 'ONENOTE_SYNC' | 'GOAL_DRIFT' | 'EMAIL_BATCH' | 'MEETING_WAVE' | 'CODE_DUMP';

export interface MockScenario {
    id: MockScenarioType;
    name: string;
    description: string;
    difficulty: 'LOW' | 'MED' | 'HIGH';
    payload: {
        tasks: TaskItem[];
        emails: MailItem[];
    }
}

export interface GoalStructure {
    [notebook: string]: {
        [section: string]: string[] // List of Pages
    }
}

export type RefineryMode = 'MARKET_FORENSICS' | 'PROJECT_RESURRECTION';

export interface MatrixColumnConfig {
    id: string;
    title: string;
    sourceType: 'INPUT_SIGNAL' | 'GENERATED_RESUME' | 'GENERATED_NARRATIVE' | 'LEGACY_ARTIFACT' | 'AI_AUDIT' | 'TRANSFORMATION_PLAN' | 'CUSTOM';
    content: string;
}

export interface MatrixDraftConfig {
    subject: string;
    toRecipients: string[]; // Exploiting 'To' field
    importance: 'Low' | 'Normal' | 'High'; // Exploiting 'Importance' field
    columns: MatrixColumnConfig[];
    metaHeader?: {
        goalSection: string; // e.g. "Career_Growth > Resurrection"
        status: string;      // e.g. "STALE"
        action: string;      // e.g. "Modernization Review"
    };
}

// === DISTRIBUTOR TYPES ===
export type TaskType = 'CODE' | 'DEEP_REASONING' | 'QUICK_ANALYSIS' | 'LOCAL';
export type TaskPriority = 'NORMAL' | 'CRITICAL' | 'BACKGROUND';

export interface PolymorphicPayload {
    highFidelity: string;
    lowLatency: string;
    contextFrame?: any; 
    recipientAlias?: string; // NEW: Targeting specific persona
}
