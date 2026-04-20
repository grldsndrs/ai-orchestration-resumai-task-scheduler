// Phase 1: Task 1.1 - Define schema for Outlook Extended Properties

export const NexusProperties = {
    // JAS Properties
    JAS_JD_TEXT: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.JDText',
    JAS_MARKET_ANALYSIS: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.MarketAnalysis',
    JAS_SPIN_STRATEGY: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.SpinStrategy',
    JAS_SKILL_DRILL: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.SkillDrill',
    
    // Lazarus Properties
    LAZARUS_LEGACY_CODE: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.Lazarus.LegacyCode',
    LAZARUS_STRATEGY: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.Lazarus.Strategy',
    
    // RAG Properties
    RAG_SOURCE_URL: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.RAG.SourceUrl',
    RAG_CONFIG: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.RAG.Config',
    RAG_AUDIT_RECEIPT: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.RAG.AuditReceipt',
    
    // Capacity Engine (Foci)
    FOCI_METADATA: 'String {00020329-0000-0000-C000-000000000046} Name Nexus.Foci.Metadata'
};

export interface RAGAuditReceipt {
    timestamp: string;
    chunksIndexed: number;
    filtersUsed: any;
    failures: string[];
    source: 'GitHub' | 'ADO' | 'Kaggle' | 'StackExchange' | 'Micro';
}

export interface FocusBlockMetadata {
    titleTaxonomy: string;
    category: string;
    linkedTasks: string[];
}
