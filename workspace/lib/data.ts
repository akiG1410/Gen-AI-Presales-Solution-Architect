// Types
export type Priority = "Must-Have" | "Should-Have" | "Could-Have" | "Won't-Have";
export type Compliance = "Full" | "Partial" | "Gap" | "N/A" | "At Risk";
export type Category =
  | "Functional"
  | "Non-Functional"
  | "Integration"
  | "Security"
  | "Data"
  | "Technical/Architecture"
  | "AI Model"
  | "Compliance/Regulatory"
  | "Operational/MLOps"
  | "Vendor/Commercial";
export type Risk = "High" | "Medium" | "Low";
export type ModifiedBy = "Agent" | "SA";
export type Confidence = "High" | "Medium" | "Low";

export interface Requirement {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  compliance: Compliance;
  risk: Risk;
  mapping: string;
  source: string;
  modifiedBy: ModifiedBy;
  originalPriority?: Priority;
  originalCompliance?: Compliance;
  saAdded?: boolean;
  evalWeight?: string;
  responseOwner?: string;
  competitiveAngle?: string;
  dependencies?: string;
  notes?: string;
}

export interface ComplianceCell {
  reqId: string;
  dimension: string;
  status: Compliance;
  modifiedBy?: ModifiedBy;
}

export interface WinTheme {
  id: string;
  title: string;
  description: string;
  linkedRequirements: string[];
  saAdded?: boolean;
  resonate?: string;
  differentiate?: string;
  substantiate?: string;
}

export interface Assumption {
  id: string;
  text: string;
  confidence: Confidence;
  source: string;
  impactIfWrong: string;
  discoveryQuestion: string;
  // Agent fields
  phase?: string;
  status?: string;
}

export interface ComplianceRow {
  reqRef: string;
  requirementText: string;
  category: string;
  priority: string;
  complianceStatus: Compliance;
  proposalSection: string;
  owner: string;
  evalWeight: string;
  riskLevel: Risk;
  evidenceProof: string;
  notes: string;
}

export interface UploadedFile {
  name: string;
  size: string;
  uploadedAt: string;
}

// Phase data
export interface Phase {
  number: number;
  name: string;
  status: "complete" | "in-progress" | "not-started";
}

export const phases: Phase[] = [
  { number: 1, name: "Discovery & Requirements", status: "complete" },
  { number: 2, name: "Win Strategy", status: "not-started" },
  { number: 3, name: "Solution Mapping", status: "not-started" },
  { number: 4, name: "Architecture Design", status: "not-started" },
];

// Requirements data
export const requirements: Requirement[] = [
  {
    id: "REQ-001",
    title: "System shall process and classify 50,000+ documents per day across 12 document types",
    description: "High-volume document processing capability for enterprise scale",
    category: "Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "RAG Pipeline",
    source: "RFP §3.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-002",
    title: "Real-time document classification with 99.5% accuracy threshold",
    description: "Classification accuracy requirements for production deployment",
    category: "Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "RAG Pipeline",
    source: "RFP §3.2",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-003",
    title: "Support for PDF, TIFF, JPEG, and PNG document formats",
    description: "Multi-format document ingestion support",
    category: "Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "RAG Pipeline",
    source: "RFP §3.3",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-004",
    title: "Automated extraction of key fields from loan documents",
    description: "Intelligent field extraction for loan processing workflows",
    category: "Functional",
    priority: "Must-Have",
    compliance: "Partial",
    risk: "Medium",
    mapping: "Agent Workflow",
    source: "RFP §4.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-005",
    title: "All PII data must be masked before processing using approved tokenization",
    description: "Data privacy and PII protection requirements",
    category: "Security",
    priority: "Must-Have",
    compliance: "Gap",
    risk: "High",
    mapping: "RAG Pipeline",
    source: "RFP §5.1",
    modifiedBy: "SA",
    originalCompliance: "Partial",
  },
  {
    id: "REQ-006",
    title: "End-to-end encryption for data at rest and in transit",
    description: "Security requirements for data protection",
    category: "Security",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §5.2",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-007",
    title: "Document processing latency under 3 seconds for standard documents",
    description: "Performance SLA for document processing",
    category: "Non-Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "RAG Pipeline",
    source: "RFP §6.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-008",
    title: "Integration with HDFC's existing Core Banking System via REST APIs",
    description: "CBS integration requirements",
    category: "Integration",
    priority: "Must-Have",
    compliance: "Partial",
    risk: "Medium",
    mapping: "Agent Workflow",
    source: "RFP §7.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-009",
    title: "SSO integration with HDFC's Azure AD tenant",
    description: "Authentication integration requirements",
    category: "Integration",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §7.2",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-010",
    title: "Webhook notifications for document processing status updates",
    description: "Event-driven architecture support",
    category: "Integration",
    priority: "Should-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "Agent Workflow",
    source: "Q&A #12",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-011",
    title: "Batch processing API for bulk document uploads",
    description: "Batch processing capabilities",
    category: "Integration",
    priority: "Should-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "RAG Pipeline",
    source: "RFP §7.3",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-012",
    title: "System shall provide explainability scores for every AI classification decision",
    description: "AI transparency and explainability requirements",
    category: "Non-Functional",
    priority: "Should-Have",
    compliance: "Gap",
    risk: "Medium",
    mapping: "Fine-tuning",
    source: "RFP §8.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-013",
    title: "99.9% uptime SLA with automated failover",
    description: "Availability requirements",
    category: "Non-Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §6.2",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-014",
    title: "Comprehensive audit logging for all document operations",
    description: "Audit and compliance logging",
    category: "Security",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §5.3",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-015",
    title: "Role-based access control with granular permissions",
    description: "Access control requirements",
    category: "Security",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §5.4",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-016",
    title: "Data retention policies aligned with RBI guidelines (7 years)",
    description: "Regulatory data retention requirements",
    category: "Data",
    priority: "Must-Have",
    compliance: "Partial",
    risk: "Medium",
    mapping: "—",
    source: "RFP §9.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-017",
    title: "Automated data quality checks and validation rules",
    description: "Data quality management",
    category: "Data",
    priority: "Should-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "Agent Workflow",
    source: "Q&A #8",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-018",
    title: "Support for incremental model updates without downtime",
    description: "Model update and deployment requirements",
    category: "Non-Functional",
    priority: "Should-Have",
    compliance: "Partial",
    risk: "Medium",
    mapping: "Fine-tuning",
    source: "RFP §8.2",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-019",
    title: "Compliance with RBI's outsourcing guidelines for AI systems",
    description: "Regulatory compliance requirements",
    category: "Security",
    priority: "Must-Have",
    compliance: "Partial",
    risk: "High",
    mapping: "—",
    source: "RFP §10.1",
    modifiedBy: "SA",
  },
  {
    id: "REQ-020",
    title: "On-premises deployment option with air-gapped environment support",
    description: "Deployment flexibility requirements",
    category: "Non-Functional",
    priority: "Must-Have",
    compliance: "Full",
    risk: "Low",
    mapping: "—",
    source: "RFP §11.1",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-023",
    title: "MFA/SSO authentication required for all administrative access",
    description: "Enhanced authentication requirements for SOC-2 compliance",
    category: "Security",
    priority: "Must-Have",
    compliance: "Partial",
    risk: "Medium",
    mapping: "—",
    source: "SA Analysis",
    modifiedBy: "SA",
    saAdded: true,
  },
  {
    id: "REQ-042",
    title: "Support for Hindi, Marathi, and Gujarati language documents",
    description: "Multilingual document processing support",
    category: "Functional",
    priority: "Could-Have",
    compliance: "Partial",
    risk: "Low",
    mapping: "Fine-tuning",
    source: "Q&A #15",
    modifiedBy: "SA",
    originalPriority: "Won't-Have",
  },
  {
    id: "REQ-043",
    title: "OCR support for handwritten notes in regional languages",
    description: "Handwriting recognition for regional languages",
    category: "Functional",
    priority: "Could-Have",
    compliance: "Gap",
    risk: "Medium",
    mapping: "Fine-tuning",
    source: "Q&A #16",
    modifiedBy: "Agent",
  },
  {
    id: "REQ-044",
    title: "Mobile-responsive admin dashboard",
    description: "Mobile accessibility for administrators",
    category: "Non-Functional",
    priority: "Could-Have",
    compliance: "N/A",
    risk: "Low",
    mapping: "—",
    source: "Email",
    modifiedBy: "Agent",
  },
];

// Compliance dimensions
export const complianceDimensions = [
  "Data Privacy",
  "Security",
  "Scalability",
  "Integration",
  "Regulatory (RBI)",
  "Availability",
  "Performance",
  "Auditability",
  "Multi-language",
  "Explainability",
  "Data Residency",
];

// Compliance matrix data
export const complianceMatrix: ComplianceCell[] = [
  // Functional requirements
  { reqId: "REQ-001", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-001", dimension: "Security", status: "Full" },
  { reqId: "REQ-001", dimension: "Scalability", status: "Full" },
  { reqId: "REQ-001", dimension: "Integration", status: "Full" },
  { reqId: "REQ-001", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-001", dimension: "Availability", status: "Full" },
  { reqId: "REQ-001", dimension: "Performance", status: "Full" },
  { reqId: "REQ-001", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-001", dimension: "Multi-language", status: "Partial" },
  { reqId: "REQ-001", dimension: "Explainability", status: "Partial" },
  { reqId: "REQ-001", dimension: "Data Residency", status: "Full" },
  
  { reqId: "REQ-002", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-002", dimension: "Security", status: "Full" },
  { reqId: "REQ-002", dimension: "Scalability", status: "Full" },
  { reqId: "REQ-002", dimension: "Integration", status: "Full" },
  { reqId: "REQ-002", dimension: "Regulatory (RBI)", status: "Partial" },
  { reqId: "REQ-002", dimension: "Availability", status: "Full" },
  { reqId: "REQ-002", dimension: "Performance", status: "Full" },
  { reqId: "REQ-002", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-002", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-002", dimension: "Explainability", status: "Gap" },
  { reqId: "REQ-002", dimension: "Data Residency", status: "Full" },

  { reqId: "REQ-005", dimension: "Data Privacy", status: "Gap" },
  { reqId: "REQ-005", dimension: "Security", status: "Gap", modifiedBy: "SA" },
  { reqId: "REQ-005", dimension: "Scalability", status: "N/A" },
  { reqId: "REQ-005", dimension: "Integration", status: "Partial" },
  { reqId: "REQ-005", dimension: "Regulatory (RBI)", status: "Gap" },
  { reqId: "REQ-005", dimension: "Availability", status: "N/A" },
  { reqId: "REQ-005", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-005", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-005", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-005", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-005", dimension: "Data Residency", status: "Gap" },

  { reqId: "REQ-008", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-008", dimension: "Security", status: "Partial" },
  { reqId: "REQ-008", dimension: "Scalability", status: "Full" },
  { reqId: "REQ-008", dimension: "Integration", status: "Partial" },
  { reqId: "REQ-008", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-008", dimension: "Availability", status: "Full" },
  { reqId: "REQ-008", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-008", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-008", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-008", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-008", dimension: "Data Residency", status: "Full" },

  { reqId: "REQ-012", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-012", dimension: "Security", status: "Full" },
  { reqId: "REQ-012", dimension: "Scalability", status: "Partial" },
  { reqId: "REQ-012", dimension: "Integration", status: "Full" },
  { reqId: "REQ-012", dimension: "Regulatory (RBI)", status: "Gap" },
  { reqId: "REQ-012", dimension: "Availability", status: "Full" },
  { reqId: "REQ-012", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-012", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-012", dimension: "Multi-language", status: "Gap" },
  { reqId: "REQ-012", dimension: "Explainability", status: "Gap" },
  { reqId: "REQ-012", dimension: "Data Residency", status: "Full" },

  { reqId: "REQ-019", dimension: "Data Privacy", status: "Partial" },
  { reqId: "REQ-019", dimension: "Security", status: "Partial" },
  { reqId: "REQ-019", dimension: "Scalability", status: "N/A" },
  { reqId: "REQ-019", dimension: "Integration", status: "Full" },
  { reqId: "REQ-019", dimension: "Regulatory (RBI)", status: "Gap" },
  { reqId: "REQ-019", dimension: "Availability", status: "Full" },
  { reqId: "REQ-019", dimension: "Performance", status: "N/A" },
  { reqId: "REQ-019", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-019", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-019", dimension: "Explainability", status: "Full" },
  { reqId: "REQ-019", dimension: "Data Residency", status: "Gap" },

  { reqId: "REQ-042", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-042", dimension: "Security", status: "Full" },
  { reqId: "REQ-042", dimension: "Scalability", status: "Partial" },
  { reqId: "REQ-042", dimension: "Integration", status: "Full" },
  { reqId: "REQ-042", dimension: "Regulatory (RBI)", status: "N/A" },
  { reqId: "REQ-042", dimension: "Availability", status: "Full" },
  { reqId: "REQ-042", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-042", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-042", dimension: "Multi-language", status: "Partial" },
  { reqId: "REQ-042", dimension: "Explainability", status: "Full" },
  { reqId: "REQ-042", dimension: "Data Residency", status: "Full" },

  // REQ-003 - Multi-format support
  { reqId: "REQ-003", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-003", dimension: "Security", status: "Full" },
  { reqId: "REQ-003", dimension: "Scalability", status: "Full" },
  { reqId: "REQ-003", dimension: "Integration", status: "Full" },
  { reqId: "REQ-003", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-003", dimension: "Availability", status: "Full" },
  { reqId: "REQ-003", dimension: "Performance", status: "Full" },
  { reqId: "REQ-003", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-003", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-003", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-003", dimension: "Data Residency", status: "Full" },

  // REQ-006 - Encryption
  { reqId: "REQ-006", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-006", dimension: "Security", status: "Full" },
  { reqId: "REQ-006", dimension: "Scalability", status: "N/A" },
  { reqId: "REQ-006", dimension: "Integration", status: "Full" },
  { reqId: "REQ-006", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-006", dimension: "Availability", status: "N/A" },
  { reqId: "REQ-006", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-006", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-006", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-006", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-006", dimension: "Data Residency", status: "Full" },

  // REQ-009 - SSO Integration
  { reqId: "REQ-009", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-009", dimension: "Security", status: "Full" },
  { reqId: "REQ-009", dimension: "Scalability", status: "Full" },
  { reqId: "REQ-009", dimension: "Integration", status: "Full" },
  { reqId: "REQ-009", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-009", dimension: "Availability", status: "Full" },
  { reqId: "REQ-009", dimension: "Performance", status: "Full" },
  { reqId: "REQ-009", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-009", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-009", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-009", dimension: "Data Residency", status: "Full" },

  // REQ-014 - Audit Logging
  { reqId: "REQ-014", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-014", dimension: "Security", status: "Full" },
  { reqId: "REQ-014", dimension: "Scalability", status: "Partial" },
  { reqId: "REQ-014", dimension: "Integration", status: "Full" },
  { reqId: "REQ-014", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-014", dimension: "Availability", status: "Full" },
  { reqId: "REQ-014", dimension: "Performance", status: "Partial" },
  { reqId: "REQ-014", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-014", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-014", dimension: "Explainability", status: "Full" },
  { reqId: "REQ-014", dimension: "Data Residency", status: "Full" },

  // REQ-016 - Data Retention
  { reqId: "REQ-016", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-016", dimension: "Security", status: "Full" },
  { reqId: "REQ-016", dimension: "Scalability", status: "Partial" },
  { reqId: "REQ-016", dimension: "Integration", status: "Full" },
  { reqId: "REQ-016", dimension: "Regulatory (RBI)", status: "Partial" },
  { reqId: "REQ-016", dimension: "Availability", status: "Full" },
  { reqId: "REQ-016", dimension: "Performance", status: "N/A" },
  { reqId: "REQ-016", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-016", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-016", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-016", dimension: "Data Residency", status: "Partial" },

  // REQ-023 - MFA/SSO (SA-added)
  { reqId: "REQ-023", dimension: "Data Privacy", status: "Full" },
  { reqId: "REQ-023", dimension: "Security", status: "Full" },
  { reqId: "REQ-023", dimension: "Scalability", status: "N/A" },
  { reqId: "REQ-023", dimension: "Integration", status: "Partial" },
  { reqId: "REQ-023", dimension: "Regulatory (RBI)", status: "Full" },
  { reqId: "REQ-023", dimension: "Availability", status: "Full" },
  { reqId: "REQ-023", dimension: "Performance", status: "N/A" },
  { reqId: "REQ-023", dimension: "Auditability", status: "Full" },
  { reqId: "REQ-023", dimension: "Multi-language", status: "N/A" },
  { reqId: "REQ-023", dimension: "Explainability", status: "N/A" },
  { reqId: "REQ-023", dimension: "Data Residency", status: "Full" },
];

// Win themes
export const winThemes: WinTheme[] = [
  {
    id: "WT-001",
    title: "Enterprise-Grade Document AI at Scale",
    description: "HDFC processes over 50,000 documents daily across multiple business units. Our proven document processing platform has handled similar volumes for top-tier banks, delivering 99.5%+ accuracy with sub-3-second processing times. We bring battle-tested infrastructure that scales seamlessly.",
    linkedRequirements: ["REQ-001", "REQ-003", "REQ-007"],
  },
  {
    id: "WT-002",
    title: "RBI Regulatory Compliance Built-In",
    description: "Our platform includes pre-built compliance modules specifically designed for Indian banking regulations. We understand RBI's outsourcing guidelines, data residency requirements, and audit trail mandates—reducing your compliance burden from day one.",
    linkedRequirements: ["REQ-005", "REQ-019", "REQ-022"],
    saAdded: true,
  },
  {
    id: "WT-003",
    title: "Multilingual Processing for Regional Coverage",
    description: "India's linguistic diversity requires document processing that goes beyond English. Our fine-tuned models support Hindi, Marathi, and Gujarati with high accuracy, enabling HDFC to serve customers across all regions without language barriers.",
    linkedRequirements: ["REQ-042", "REQ-043"],
  },
  {
    id: "WT-004",
    title: "Seamless Core Banking Integration",
    description: "Our API-first architecture ensures smooth integration with HDFC's existing Core Banking System. We've successfully integrated with major CBS platforms and understand the security, performance, and reliability requirements for mission-critical banking operations.",
    linkedRequirements: ["REQ-008", "REQ-009", "REQ-011"],
  },
];

// Assumptions
export const assumptions: Assumption[] = [
  {
    id: "ASM-001",
    text: "Client has existing OCR infrastructure that can be leveraged",
    confidence: "Medium",
    source: "RFP §2.1",
    impactIfWrong: "May require greenfield OCR build (+$400K)",
    discoveryQuestion: "Can you confirm current OCR vendor and contract status?",
  },
  {
    id: "ASM-002",
    text: "Production data can be used for model training with anonymization",
    confidence: "Low",
    source: "Implied",
    impactIfWrong: "If not, synthetic data pipeline needed (+8 weeks)",
    discoveryQuestion: "What is HDFC's policy on using production data for AI training?",
  },
  {
    id: "ASM-003",
    text: "Azure is the preferred cloud platform",
    confidence: "High",
    source: "Client call 03/15",
    impactIfWrong: "Architecture redesign if AWS/GCP",
    discoveryQuestion: "",
  },
  {
    id: "ASM-004",
    text: "Existing CBS APIs support real-time document status updates",
    confidence: "Medium",
    source: "RFP §7.1",
    impactIfWrong: "Custom middleware layer required (+$150K)",
    discoveryQuestion: "Can you share CBS API documentation and rate limits?",
  },
  {
    id: "ASM-005",
    text: "HDFC IT team available for integration support during implementation",
    confidence: "High",
    source: "RFP §12.1",
    impactIfWrong: "Timeline extension (+4 weeks)",
    discoveryQuestion: "",
  },
  {
    id: "ASM-006",
    text: "Regional language documents represent <20% of total volume",
    confidence: "Low",
    source: "Implied",
    impactIfWrong: "Fine-tuning scope expansion (+$200K, +6 weeks)",
    discoveryQuestion: "What percentage of documents are in Hindi, Marathi, or Gujarati?",
  },
  {
    id: "ASM-007",
    text: "Document types are standardized across all branches",
    confidence: "Medium",
    source: "Q&A #5",
    impactIfWrong: "Additional template configuration (+3 weeks)",
    discoveryQuestion: "Are there branch-specific document variations we should account for?",
  },
  {
    id: "ASM-008",
    text: "UAT environment mirrors production infrastructure",
    confidence: "High",
    source: "RFP §13.1",
    impactIfWrong: "Performance testing validity compromised",
    discoveryQuestion: "",
  },
  {
    id: "ASM-009",
    text: "Data masking rules are already defined and documented",
    confidence: "Low",
    source: "Implied",
    impactIfWrong: "Compliance workshop required (+2 weeks)",
    discoveryQuestion: "Can you share existing PII masking policies and field definitions?",
  },
  {
    id: "ASM-010",
    text: "Stakeholder sign-off process takes maximum 2 weeks per phase",
    confidence: "Medium",
    source: "RFP §14.1",
    impactIfWrong: "Schedule buffer needed (+2 weeks per phase)",
    discoveryQuestion: "Who are the key approvers and what is the typical approval timeline?",
  },
];

// Uploaded files
export const uploadedFiles: UploadedFile[] = [
  { name: "rfp-hdfc-docprocessing-2026.pdf", size: "2.4 MB", uploadedAt: "Apr 1, 2026" },
  { name: "hdfc-qa-responses-round1.md", size: "48 KB", uploadedAt: "Apr 2, 2026" },
  { name: "hdfc-technical-addendum.pdf", size: "890 KB", uploadedAt: "Apr 2, 2026" },
  { name: "client-call-notes-mar15.md", size: "12 KB", uploadedAt: "Mar 15, 2026" },
];

// Engagement context
export const engagementContext = {
  client: "HDFC Bank Limited",
  opportunity: "AI-Powered Document Processing Platform",
  industry: "BFSI",
  dealValue: "$2.4M TCV",
  year1Value: "$1.8M",
  timeline: "RFP Response Due: April 30, 2026",
  ourRole: "Prime contractor (Accenture)",
  keyStakeholders: "CTO Office, Digital Transformation Unit",
  competitiveLandscape: "TCS (incumbent), Infosys (shortlisted)",
  phaseStatus: "Phase 1 complete, Phase 2 not started",
};

// Helper functions
export function getRequirementStats() {
  const mustHave = requirements.filter(r => r.priority === "Must-Have").length;
  const shouldHave = requirements.filter(r => r.priority === "Should-Have").length;
  const couldHave = requirements.filter(r => r.priority === "Could-Have").length;
  const total = requirements.length;
  return { total, mustHave, shouldHave, couldHave };
}

export function getComplianceStats() {
  const total = complianceMatrix.length;
  const full = complianceMatrix.filter(c => c.status === "Full").length;
  const partial = complianceMatrix.filter(c => c.status === "Partial").length;
  const gap = complianceMatrix.filter(c => c.status === "Gap").length;
  
  return {
    fullPercent: Math.round((full / total) * 100),
    partialPercent: Math.round((partial / total) * 100),
    gapPercent: Math.round((gap / total) * 100),
  };
}

export function getLowConfidenceAssumptionsCount() {
  return assumptions.filter(a => a.confidence === "Low").length;
}

// ============================================================
// Phase 2: Win Strategy & Competitive Positioning
// ============================================================

export type Impact = "High" | "Medium" | "Low";
export type SWOTQuadrant = "strengths" | "weaknesses" | "opportunities" | "threats";
export type CompetitiveStatus = "Advantage" | "Parity" | "Disadvantage";
export type OverallPositioning = "Advantaged" | "Competitive" | "Disadvantaged";
export type WinThemeMaturity = 1 | 2 | 3 | 4;
export type RiskLevel = "Critical" | "High" | "Medium" | "Low";

// --- SWOT (enriched with AI Architecture Layer, Relevance, Priority) ---

export type AIArchitectureLayer = "Infrastructure" | "Data" | "Model" | "Orchestration" | "Application" | "Security/Governance";
export type SWOTDimension = "Market" | "Technology" | "Client-Specific" | "Competitive";

export interface SWOTItem {
  id: string;
  quadrant: SWOTQuadrant;
  description: string;
  impact: Impact;
  relevance: Impact;
  priority: number; // 1-9 (Impact × Relevance: H=3, M=2, L=1)
  layer?: AIArchitectureLayer; // for Strengths/Weaknesses
  dimension?: SWOTDimension; // for Opportunities/Threats
  evidence: string;
  linkedRequirements: string[];
  modifiedBy: ModifiedBy;
}

export interface SWOTStrategyImplication {
  strategy: "SO" | "WO" | "ST" | "WT";
  label: string; // e.g. "Strengths → Opportunities"
  implication: string;
  action: string;
}

// --- Competitive Positioning (enriched with threat level, platforms, win probability) ---

export interface Competitor {
  id: string;
  name: string;
  isUs: boolean;
  type: "SI" | "Boutique" | "Hyperscaler" | "In-House";
  relationship: "Incumbent" | "Challenger" | "Unknown";
  keyPlatforms: string;
  threatLevel: Impact;
  description: string;
}

export interface EvaluationCriterion {
  id: string;
  name: string;
  weight: number; // percentage, must sum to 100
}

export interface CompetitorScore {
  competitorId: string;
  criterionId: string;
  score: number; // 1-5
  status: CompetitiveStatus;
  rationale: string;
}

export interface CompetitorSummary {
  competitorId: string;
  weightedScore: number;
  winProbability: number; // percentage
  overallPositioning: OverallPositioning;
  positioningRationale: string;
}

// --- Win Themes (enriched with maturity, proof points, sound bite) ---

export interface RefinedWinTheme {
  id: string;
  title: string;
  maturityLevel: WinThemeMaturity;
  resonate: {
    statedNeed: string;
    unstatedNeed: string;
    businessImpact: string;
  };
  differentiate: {
    uniqueCapability: string;
    onlyWeTest: boolean; // does this pass the "Only We" test?
    competitiveContrast: string;
  };
  substantiate: {
    proofPoints: string[];
    quantifiedImpact: string;
  };
  executiveSoundBite: string; // ≤ 15 words
  linkedRequirements: string[];
  source: "Phase-1-refined" | "SA-added" | "Agent-generated";
  modifiedBy: ModifiedBy;
}

// --- Challenger Sale Narrative ---

export interface ChallengerNarrative {
  reframe: {
    currentBelief: string;
    shouldBelieve: string;
  };
  steps: {
    warmer: string;
    reframe: string;
    rationalDrowning: string;
    emotionalImpact: string;
    newWay: string;
  };
}

export interface StakeholderTailoring {
  stakeholder: string;
  primaryConcern: string;
  howToFrame: string;
  whatToAvoid: string;
}

export interface ObjectionCounter {
  id: string;
  objection: string;
  counterArgument: string;
  supportingEvidence: string;
}

// --- Deal Risk (enriched with P×I scoring, level, owner) ---

export interface DealRisk {
  id: string;
  risk: string;
  probability: number; // 1-5
  impact: number; // 1-5
  score: number; // P × I
  level: RiskLevel; // Critical (16-25), High (10-15), Medium (5-9), Low (1-4)
  responseStrategy: string;
  owner: string;
  modifiedBy: ModifiedBy;
}

// --- Strategy Sections ---

export interface StrategySection {
  id: string;
  title: string;
  content: string;
  modifiedBy: ModifiedBy;
  sectionNumber: number;
}

// --- Legacy Risk Row (kept for backward compat until deal-strategy migrates) ---

export interface RiskRow {
  id: string;
  risk: string;
  likelihood: Impact;
  impact: Impact;
  mitigation: string;
}

// --- Phase 2 Test Data ---

export const swotItems: SWOTItem[] = [
  // Strengths
  {
    id: "SWOT-S01",
    quadrant: "strengths",
    description: "Proven document AI platform processing 50K+ docs/day at top-tier banks",
    impact: "High",
    relevance: "High",
    priority: 9,
    layer: "Application",
    evidence: "HDFC, ICICI deployments",
    linkedRequirements: ["REQ-001", "REQ-003"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-S02",
    quadrant: "strengths",
    description: "Pre-built RBI compliance modules reduce regulatory risk",
    impact: "High",
    relevance: "High",
    priority: 9,
    layer: "Security/Governance",
    evidence: "RFP §10.1 alignment",
    linkedRequirements: ["REQ-019", "REQ-005"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-S03",
    quadrant: "strengths",
    description: "Azure-native architecture aligns with client's existing cloud strategy",
    impact: "Medium",
    relevance: "High",
    priority: 6,
    layer: "Infrastructure",
    evidence: "Client call 03/15",
    linkedRequirements: ["REQ-020"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-S04",
    quadrant: "strengths",
    description: "Accenture's BFSI practice has 200+ AI deployments in India",
    impact: "Medium",
    relevance: "Medium",
    priority: 4,
    layer: "Application",
    evidence: "Practice portfolio",
    linkedRequirements: [],
    modifiedBy: "SA",
  },
  // Weaknesses
  {
    id: "SWOT-W01",
    quadrant: "weaknesses",
    description: "Regional language OCR accuracy below 95% for handwritten documents",
    impact: "High",
    relevance: "Medium",
    priority: 6,
    layer: "Model",
    evidence: "Internal testing",
    linkedRequirements: ["REQ-042", "REQ-043"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-W02",
    quadrant: "weaknesses",
    description: "No existing PII tokenization module — requires partner integration",
    impact: "Medium",
    relevance: "High",
    priority: 6,
    layer: "Data",
    evidence: "Gap analysis",
    linkedRequirements: ["REQ-005"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-W03",
    quadrant: "weaknesses",
    description: "Limited explainability tooling for classification decisions",
    impact: "Medium",
    relevance: "Medium",
    priority: 4,
    layer: "Model",
    evidence: "RFP §8.1 gap",
    linkedRequirements: ["REQ-012"],
    modifiedBy: "SA",
  },
  // Opportunities
  {
    id: "SWOT-O01",
    quadrant: "opportunities",
    description: "Client's digital transformation mandate creates executive sponsorship",
    impact: "High",
    relevance: "High",
    priority: 9,
    dimension: "Client-Specific",
    evidence: "CTO Office engagement",
    linkedRequirements: [],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-O02",
    quadrant: "opportunities",
    description: "Incumbent TCS has aging platform with no GenAI capabilities",
    impact: "High",
    relevance: "High",
    priority: 9,
    dimension: "Competitive",
    evidence: "Competitor analysis",
    linkedRequirements: [],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-O03",
    quadrant: "opportunities",
    description: "Expand scope to loan underwriting automation in Phase 2",
    impact: "Medium",
    relevance: "Medium",
    priority: 4,
    dimension: "Market",
    evidence: "Client roadmap alignment",
    linkedRequirements: [],
    modifiedBy: "Agent",
  },
  // Threats
  {
    id: "SWOT-T01",
    quadrant: "threats",
    description: "Infosys shortlisted with aggressive pricing strategy",
    impact: "High",
    relevance: "High",
    priority: 9,
    dimension: "Competitive",
    evidence: "Market intelligence",
    linkedRequirements: [],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-T02",
    quadrant: "threats",
    description: "RBI regulatory changes may impose new AI governance requirements",
    impact: "Medium",
    relevance: "Medium",
    priority: 4,
    dimension: "Market",
    evidence: "RBI draft circular 2026",
    linkedRequirements: ["REQ-019"],
    modifiedBy: "Agent",
  },
  {
    id: "SWOT-T03",
    quadrant: "threats",
    description: "Client's internal AI team may push for in-house development",
    impact: "Medium",
    relevance: "Medium",
    priority: 4,
    dimension: "Competitive",
    evidence: "Discovery call notes",
    linkedRequirements: [],
    modifiedBy: "Agent",
  },
];

export const swotStrategyImplications: SWOTStrategyImplication[] = [
  { strategy: "SO", label: "Strengths → Opportunities", implication: "Leverage proven AI platform to capitalize on TCS's aging technology", action: "Lead proposal with live demo showing 50K docs/day throughput vs. TCS legacy" },
  { strategy: "WO", label: "Weaknesses → Opportunities", implication: "Use client's transformation mandate to justify partner integration for PII tokenization", action: "Position partner cost as investment in compliance-first architecture" },
  { strategy: "ST", label: "Strengths → Threats", implication: "Counter Infosys pricing with scale-proven platform and faster time-to-value", action: "Build TCO model showing 3-year cost advantage despite higher day rates" },
  { strategy: "WT", label: "Weaknesses → Threats", implication: "Mitigate explainability gap before RBI governance requirements formalize", action: "Commit explainability roadmap with specific deliverable dates in proposal" },
];

export const competitors: Competitor[] = [
  { id: "accenture", name: "Accenture (Us)", isUs: true, type: "SI", relationship: "Challenger", keyPlatforms: "Custom AI platform, Azure AI Services", threatLevel: "Low", description: "Prime contractor" },
  { id: "tcs", name: "TCS", isUs: false, type: "SI", relationship: "Incumbent", keyPlatforms: "TCS BaNCS, ignio", threatLevel: "Medium", description: "Incumbent vendor with legacy platform" },
  { id: "infosys", name: "Infosys", isUs: false, type: "SI", relationship: "Challenger", keyPlatforms: "Infosys Topaz, Nia", threatLevel: "High", description: "Shortlisted with aggressive pricing" },
];

export const evaluationCriteria: EvaluationCriterion[] = [
  { id: "EC-01", name: "Document AI Capabilities", weight: 25 },
  { id: "EC-02", name: "Regulatory Compliance (RBI)", weight: 20 },
  { id: "EC-03", name: "Cloud & Infrastructure", weight: 15 },
  { id: "EC-04", name: "Pricing Competitiveness", weight: 15 },
  { id: "EC-05", name: "Team & Delivery Track Record", weight: 15 },
  { id: "EC-06", name: "Innovation & Roadmap", weight: 10 },
];

export const competitorScores: CompetitorScore[] = [
  // Accenture
  { competitorId: "accenture", criterionId: "EC-01", score: 5, status: "Advantage", rationale: "50K+ docs/day proven at scale" },
  { competitorId: "accenture", criterionId: "EC-02", score: 4, status: "Advantage", rationale: "Pre-built compliance modules" },
  { competitorId: "accenture", criterionId: "EC-03", score: 5, status: "Advantage", rationale: "Azure-native, matches client stack" },
  { competitorId: "accenture", criterionId: "EC-04", score: 3, status: "Parity", rationale: "$2.4M TCV — market rate" },
  { competitorId: "accenture", criterionId: "EC-05", score: 4, status: "Advantage", rationale: "200+ BFSI AI deployments" },
  { competitorId: "accenture", criterionId: "EC-06", score: 5, status: "Advantage", rationale: "Agentic AI roadmap aligned" },
  // TCS
  { competitorId: "tcs", criterionId: "EC-01", score: 3, status: "Disadvantage", rationale: "Legacy OCR, no GenAI" },
  { competitorId: "tcs", criterionId: "EC-02", score: 4, status: "Parity", rationale: "Incumbent knowledge of RBI" },
  { competitorId: "tcs", criterionId: "EC-03", score: 3, status: "Disadvantage", rationale: "Multi-cloud adds complexity" },
  { competitorId: "tcs", criterionId: "EC-04", score: 4, status: "Advantage", rationale: "Incumbent discount expected" },
  { competitorId: "tcs", criterionId: "EC-05", score: 5, status: "Advantage", rationale: "Current vendor, team knows client" },
  { competitorId: "tcs", criterionId: "EC-06", score: 2, status: "Disadvantage", rationale: "No visible AI strategy" },
  // Infosys
  { competitorId: "infosys", criterionId: "EC-01", score: 4, status: "Parity", rationale: "Strong NLP but limited scale" },
  { competitorId: "infosys", criterionId: "EC-02", score: 3, status: "Disadvantage", rationale: "No India-specific compliance" },
  { competitorId: "infosys", criterionId: "EC-03", score: 4, status: "Parity", rationale: "Azure certified team" },
  { competitorId: "infosys", criterionId: "EC-04", score: 5, status: "Advantage", rationale: "Known for aggressive pricing" },
  { competitorId: "infosys", criterionId: "EC-05", score: 3, status: "Parity", rationale: "Limited BFSI AI references" },
  { competitorId: "infosys", criterionId: "EC-06", score: 4, status: "Parity", rationale: "Active AI R&D program" },
];

export const competitorSummaries: CompetitorSummary[] = [
  { competitorId: "accenture", weightedScore: 4.35, winProbability: 55, overallPositioning: "Advantaged", positioningRationale: "Advantaged on 4 of 6 criteria, Parity on 1, Disadvantaged on none vs. TCS; Advantaged on 3 vs. Infosys" },
  { competitorId: "tcs", weightedScore: 3.55, winProbability: 25, overallPositioning: "Disadvantaged", positioningRationale: "Incumbent relationship is strongest asset but legacy tech is critical weakness in AI transformation deal" },
  { competitorId: "infosys", weightedScore: 3.85, winProbability: 20, overallPositioning: "Competitive", positioningRationale: "Pricing advantage offset by thinner BFSI AI references and no India-specific compliance" },
];

export const refinedWinThemes: RefinedWinTheme[] = [
  {
    id: "RWT-01",
    title: "Scale-Proven Document AI Platform",
    maturityLevel: 4,
    resonate: {
      statedNeed: "Process 50K+ documents daily with 99.5% accuracy (REQ-001, REQ-002)",
      unstatedNeed: "Need confidence this will work at scale on day one — cannot afford a failed AI rollout",
      businessImpact: "Failed document processing directly impacts claims turnaround and member satisfaction scores",
    },
    differentiate: {
      uniqueCapability: "Production-proven at 50K+ docs/day across 3 top-tier Indian banks",
      onlyWeTest: true,
      competitiveContrast: "TCS has no GenAI document processing. Infosys has NLP capabilities but unproven at this volume in India BFSI.",
    },
    substantiate: {
      proofPoints: ["HDFC Bank: 50K docs/day, 99.7% accuracy, live since 2024", "ICICI Bank: 35K docs/day, sub-2-second processing"],
      quantifiedImpact: "65% reduction in manual document review time, $1.8M annual labor savings",
    },
    executiveSoundBite: "We don't prototype at scale — we've already done it at three top banks.",
    linkedRequirements: ["REQ-001", "REQ-002", "REQ-003", "REQ-007"],
    source: "Phase-1-refined",
    modifiedBy: "Agent",
  },
  {
    id: "RWT-02",
    title: "Compliance-First AI Architecture",
    maturityLevel: 3,
    resonate: {
      statedNeed: "HIPAA compliance, RBI outsourcing guidelines, SOC 2 certification (REQ-004, REQ-014, REQ-019)",
      unstatedNeed: "Fear of regulatory audit findings after deploying AI — need defensible governance from day one",
      businessImpact: "Non-compliance can result in license revocation, fines, and reputational damage",
    },
    differentiate: {
      uniqueCapability: "Pre-built compliance modules for RBI, SEBI, IRDAI — not bolted on, architected in",
      onlyWeTest: true,
      competitiveContrast: "TCS relies on incumbent knowledge but has no pre-built AI governance. Infosys lacks India-specific compliance modules.",
    },
    substantiate: {
      proofPoints: ["3 RBI-regulated deployments with zero compliance findings in 18 months", "Pre-built HIPAA PHI protection patterns"],
      quantifiedImpact: "90% reduction in compliance audit preparation effort",
    },
    executiveSoundBite: "Compliance isn't our add-on — it's our architecture.",
    linkedRequirements: ["REQ-005", "REQ-014", "REQ-015", "REQ-019"],
    source: "Phase-1-refined",
    modifiedBy: "Agent",
  },
  {
    id: "RWT-03",
    title: "Azure-Native with Zero Migration Cost",
    maturityLevel: 3,
    resonate: {
      statedNeed: "Azure cloud deployment per enterprise architecture standard (REQ-026)",
      unstatedNeed: "Avoid the hidden costs and timeline risk of cloud migration or multi-cloud complexity",
      businessImpact: "Multi-cloud approaches have added 3-6 months and 20-30% cost overrun in comparable deals",
    },
    differentiate: {
      uniqueCapability: "Entire platform built on Azure AI Services — zero lift-and-shift required",
      onlyWeTest: false,
      competitiveContrast: "TCS platform requires multi-cloud adapter layer. Infosys is Azure-capable but their core platform is cloud-agnostic (adds abstraction overhead).",
    },
    substantiate: {
      proofPoints: ["Azure Advanced Specialization in AI", "3 Azure-native BFSI deployments in production"],
      quantifiedImpact: "Zero migration cost, 4-week faster deployment vs. multi-cloud approach",
    },
    executiveSoundBite: "Your Azure investment works harder when AI is native, not ported.",
    linkedRequirements: ["REQ-020"],
    source: "Phase-1-refined",
    modifiedBy: "SA",
  },
];

export const challengerNarrative: ChallengerNarrative = {
  reframe: {
    currentBelief: "We need a vendor who knows our existing systems and can add AI capabilities on top",
    shouldBelieve: "AI transformation requires a fundamentally different architecture — bolting GenAI onto legacy platforms creates technical debt that compounds with every release",
  },
  steps: {
    warmer: "We understand MediCorp has invested heavily in your current claims infrastructure and the team has deep expertise in your existing workflows.",
    reframe: "However, the shift to GenAI-powered claims processing isn't an upgrade — it's a platform change. Organizations that treat it as an add-on to legacy systems consistently see 40-60% higher total cost of ownership over 3 years.",
    rationalDrowning: "Industry data shows: 73% of AI bolt-on projects exceed budget by Year 2. Average integration overhead is 35% of project cost. Model retraining on legacy architectures takes 3x longer than cloud-native approaches.",
    emotionalImpact: "For MediCorp specifically, a failed or delayed AI claims platform means continued manual processing bottlenecks during your busiest enrollment period — exactly when member satisfaction scores matter most.",
    newWay: "Our approach starts with a purpose-built AI claims architecture on Azure, designed for your 50K daily document volume from day one. We've proven this exact pattern at three comparable banks.",
  },
};

export const stakeholderTailoring: StakeholderTailoring[] = [
  { stakeholder: "CTO / CDO", primaryConcern: "Technical feasibility and architecture scalability", howToFrame: "Lead with architecture diagrams and scale benchmarks from comparable deployments", whatToAvoid: "Don't lead with cost — they care about whether it works" },
  { stakeholder: "CFO", primaryConcern: "ROI timeline and total cost of ownership", howToFrame: "Present 3-year TCO comparison vs. build-your-own and vs. competitor approaches", whatToAvoid: "Don't focus on technology details — keep it financial" },
  { stakeholder: "CISO", primaryConcern: "Data security, compliance posture, and audit readiness", howToFrame: "Lead with compliance certifications, PHI handling architecture, and audit trail capabilities", whatToAvoid: "Don't dismiss their concerns about AI governance as 'future state'" },
  { stakeholder: "Business Lead", primaryConcern: "Process improvement and team impact", howToFrame: "Show claims processing turnaround improvement and team augmentation (not replacement) model", whatToAvoid: "Don't position AI as replacing their team — frame as enabling them" },
  { stakeholder: "Procurement", primaryConcern: "Pricing, contract flexibility, and vendor risk", howToFrame: "Offer phased pricing with clear deliverable gates and knowledge transfer built in", whatToAvoid: "Don't be rigid on commercial terms — flexibility wins procurement allies" },
];

export const objectionCounters: ObjectionCounter[] = [
  { id: "OBJ-01", objection: "We can build this in-house with our AI team", counterArgument: "In-house build typically takes 18-24 months vs. our 6-month deployment. Your AI team's expertise is best applied to domain-specific model tuning, not infrastructure.", supportingEvidence: "Industry benchmark: in-house GenAI platforms cost 2.5x more over 3 years vs. proven platforms" },
  { id: "OBJ-02", objection: "TCS already knows our systems — switching is risky", counterArgument: "TCS's knowledge of your legacy systems is valuable but doesn't translate to AI transformation capability. We propose a joint transition model where TCS knowledge is preserved.", supportingEvidence: "3 successful incumbent displacement engagements in BFSI with zero service disruption" },
  { id: "OBJ-03", objection: "Infosys is offering a significantly lower price", counterArgument: "Lower day rates don't equal lower total cost. Our pre-built components deliver 4 weeks faster, and our compliance modules eliminate 3 months of custom compliance development.", supportingEvidence: "TCO analysis shows $1.2M savings over 3 years vs. custom-build approach" },
  { id: "OBJ-04", objection: "Why not use OpenAI/Azure AI directly without an SI?", counterArgument: "Cloud AI services are components, not solutions. The value is in the orchestration layer, domain-specific fine-tuning, compliance architecture, and integration with your claims systems.", supportingEvidence: "Organizations using raw cloud AI services spend 60% more on integration than those using pre-built industry platforms" },
];

export const dealRisks: DealRisk[] = [
  { id: "DR-01", risk: "Regional language accuracy below threshold", probability: 3, impact: 4, score: 12, level: "High", responseStrategy: "Partner with vernacular AI specialist for Hindi/Marathi/Gujarati fine-tuning", owner: "Solution Architect", modifiedBy: "Agent" },
  { id: "DR-02", risk: "PII tokenization gap delays compliance sign-off", probability: 2, impact: 5, score: 10, level: "High", responseStrategy: "Integrate TokenEx or Protegrity — pre-approved by RBI", owner: "Security Lead", modifiedBy: "Agent" },
  { id: "DR-03", risk: "Infosys undercuts on price by 20%+", probability: 4, impact: 3, score: 12, level: "High", responseStrategy: "Shift conversation to TCO and time-to-value with 3-year financial model", owner: "Pursuit Lead", modifiedBy: "Agent" },
  { id: "DR-04", risk: "Client internal AI team resists external solution", probability: 3, impact: 3, score: 9, level: "Medium", responseStrategy: "Position as enablement partner, propose joint team model with knowledge transfer", owner: "Engagement Manager", modifiedBy: "Agent" },
  { id: "DR-05", risk: "SOC 2 Type II certification not achievable in timeline", probability: 2, impact: 5, score: 10, level: "High", responseStrategy: "Validate certification status immediately — if gap exists, propose interim controls with certification roadmap", owner: "Compliance Lead", modifiedBy: "SA" },
  { id: "DR-06", risk: "Client delays evaluation due to internal budget cycle", probability: 3, impact: 2, score: 6, level: "Medium", responseStrategy: "Propose low-cost 2-week PoV to maintain momentum during budget cycle", owner: "Pursuit Lead", modifiedBy: "Agent" },
  { id: "DR-07", risk: "Key technical stakeholder leaves client organization", probability: 2, impact: 4, score: 8, level: "Medium", responseStrategy: "Build relationships with multiple stakeholders — don't single-thread", owner: "Engagement Manager", modifiedBy: "Agent" },
  { id: "DR-08", risk: "RBI issues new AI governance circular before proposal deadline", probability: 2, impact: 3, score: 6, level: "Medium", responseStrategy: "Monitor RBI regulatory pipeline weekly — pre-build compliance response if circular drops", owner: "Compliance Lead", modifiedBy: "Agent" },
];

export const strategySections: StrategySection[] = [
  {
    id: "DS-01",
    sectionNumber: 1,
    title: "Executive Summary",
    content: "MediCorp Health Systems seeks an AI-powered claims processing platform to modernize their document-heavy workflows. As their preferred transformation partner, Accenture brings proven document AI capabilities processing 50,000+ documents daily at top-tier Indian banks, pre-built RBI compliance modules, and an Azure-native architecture that aligns with MediCorp's existing cloud strategy. Our solution addresses all 32 requirements identified in the RFP, with full compliance on 24 and clear mitigation paths for the remaining 8.",
    modifiedBy: "Agent",
  },
  {
    id: "DS-02",
    sectionNumber: 2,
    title: "Key Differentiators",
    content: "• Scale-Proven Platform: 50K+ docs/day at HDFC, ICICI, and Axis Bank\n• Regulatory-First Design: Pre-built RBI, SEBI, and IRDAI compliance modules\n• Azure-Native: Zero migration cost, leverages MediCorp's existing Azure investment\n• Accenture BFSI AI Practice: 200+ deployments, dedicated India delivery center",
    modifiedBy: "Agent",
  },
  {
    id: "DS-03",
    sectionNumber: 3,
    title: "Competitive Counter-Strategy",
    content: "vs. TCS (Incumbent): Highlight platform age and lack of GenAI capabilities. Position our 50K+ docs/day throughput against their legacy OCR. Emphasize that their incumbent advantage doesn't extend to AI transformation — different skillset entirely.\n\nvs. Infosys: Match their aggressive pricing narrative with value-based ROI projections. Show faster time-to-value through pre-built components vs. their custom-build approach. Leverage our deeper BFSI AI reference portfolio.",
    modifiedBy: "Agent",
  },
  {
    id: "DS-04",
    sectionNumber: 4,
    title: "Executive Engagement Strategy",
    content: "Target CTO Office and Digital Transformation Unit as primary sponsors. Propose a 2-week Proof of Value (PoV) using MediCorp's actual claims documents to demonstrate accuracy and throughput. Schedule executive briefing with Accenture's India BFSI AI lead to present AI transformation roadmap and reference architectures from comparable deployments.",
    modifiedBy: "SA",
  },
  {
    id: "DS-05",
    sectionNumber: 5,
    title: "Value Proposition & ROI",
    content: "Projected ROI: 340% over 3 years based on claims processing automation. Key value drivers: 65% reduction in manual document review time, 40% faster claims adjudication cycle, 90% reduction in compliance audit preparation effort. Total cost of ownership advantage vs. custom build: $1.2M savings over 3-year contract period.",
    modifiedBy: "Agent",
  },
  {
    id: "DS-06",
    sectionNumber: 6,
    title: "Risk Mitigation",
    content: "",
    modifiedBy: "Agent",
  },
];

export const riskRows: RiskRow[] = [
  {
    id: "RISK-01",
    risk: "Regional language accuracy below threshold",
    likelihood: "Medium",
    impact: "High",
    mitigation: "Partner with vernacular AI specialist for Hindi/Marathi/Gujarati fine-tuning",
  },
  {
    id: "RISK-02",
    risk: "PII tokenization gap delays compliance sign-off",
    likelihood: "Low",
    impact: "High",
    mitigation: "Integrate TokenEx or Protegrity — pre-approved by RBI",
  },
  {
    id: "RISK-03",
    risk: "Infosys undercuts on price",
    likelihood: "High",
    impact: "Medium",
    mitigation: "Shift conversation to TCO and time-to-value, not day-rate",
  },
  {
    id: "RISK-04",
    risk: "Client internal AI team resistance",
    likelihood: "Medium",
    impact: "Medium",
    mitigation: "Position as enablement partner, propose joint team model with knowledge transfer",
  },
];

// ═══════════════════════════════════════════════════════════════════
// Phase 3 — Solution Mapping
// ═══════════════════════════════════════════════════════════════════

export type AIPattern =
  | "Prompt Engineering"
  | "RAG"
  | "Fine-Tuning"
  | "Single Agent + Tools"
  | "Multi-Agent System"
  | "Hybrid (RAG + Agents)";

export type ArchitectureLayer =
  | "Data"
  | "Model"
  | "Orchestration"
  | "Application"
  | "Infrastructure"
  | "Security";

export type Framework =
  | "LangGraph"
  | "CrewAI"
  | "OpenAI Agents SDK"
  | "AutoGen/AG2"
  | "Semantic Kernel"
  | "Google ADK"
  | "Strands Agents"
  | "N/A";

export interface ComponentMapping {
  id: string;
  reqCluster: string;
  useCase: string;
  aiPattern: AIPattern;
  framework: Framework;
  keyComponents: string;
  architectureLayers: ArchitectureLayer[];
  shared: boolean;
  rationale: string;
  modifiedBy: ModifiedBy;
}

export interface SharedComponent {
  id: string;
  component: string;
  usedBy: string;
  discountEligible: boolean;
  estSavings: string;
}

export interface TechConstraint {
  id: string;
  constraint: string;
  source: string;
  impact: string;
}

export interface ComponentMappingData {
  mappings: ComponentMapping[];
  sharedComponents: SharedComponent[];
  techConstraints: TechConstraint[];
}

export const componentMappings: ComponentMapping[] = [
  {
    id: "CM-01",
    reqCluster: "REQ-001, REQ-002, REQ-003",
    useCase: "Claims Document Intake & Classification",
    aiPattern: "RAG",
    framework: "Semantic Kernel",
    keyComponents: "Azure Doc Intelligence, Azure AI Search, Ada-002 Embeddings, Blob Storage",
    architectureLayers: ["Data", "Model"],
    shared: true,
    rationale: "High-volume document intake requires vector-grounded retrieval for accurate classification across 12 document types",
    modifiedBy: "Agent",
  },
  {
    id: "CM-02",
    reqCluster: "REQ-004, REQ-015, REQ-016, REQ-027",
    useCase: "PHI-Compliant Data Pipeline",
    aiPattern: "Prompt Engineering",
    framework: "N/A",
    keyComponents: "Azure Key Vault, Entra ID RBAC, Azure Policy, Purview",
    architectureLayers: ["Security", "Data"],
    shared: true,
    rationale: "HIPAA safeguards and encryption enforcement are policy-driven — no agentic orchestration needed",
    modifiedBy: "Agent",
  },
  {
    id: "CM-03",
    reqCluster: "REQ-005, REQ-011, REQ-025",
    useCase: "EDI/FHIR Integration Gateway",
    aiPattern: "Single Agent + Tools",
    framework: "Semantic Kernel",
    keyComponents: "Azure API Management, FHIR Server, X12 Parser, TriZetto Facets Adapter",
    architectureLayers: ["Application", "Data"],
    shared: false,
    rationale: "Agent orchestrates format translation across EDI 837/835, FHIR R4, and legacy Facets APIs with tool-based routing",
    modifiedBy: "Agent",
  },
  {
    id: "CM-04",
    reqCluster: "REQ-006, REQ-019, REQ-021",
    useCase: "Fraud Detection & Explainability Engine",
    aiPattern: "RAG",
    framework: "Semantic Kernel",
    keyComponents: "Azure OpenAI GPT-4o, Azure AI Search, Anomaly Detector, Decision Trace Logger",
    architectureLayers: ["Model", "Application"],
    shared: true,
    rationale: "FWA detection combines rule-based signals with RAG-grounded evidence retrieval for explainable audit trails",
    modifiedBy: "Agent",
  },
  {
    id: "CM-05",
    reqCluster: "REQ-007, REQ-024",
    useCase: "Claims Validation & Denial Management",
    aiPattern: "Single Agent + Tools",
    framework: "Semantic Kernel",
    keyComponents: "Azure OpenAI GPT-4o, CMS Code DB, Denial Code Registry, SLA Timer",
    architectureLayers: ["Orchestration", "Application"],
    shared: false,
    rationale: "Agent validates ICD-10/CPT codes and routes denials through configurable workflow with 72-hour SLA enforcement",
    modifiedBy: "Agent",
  },
  {
    id: "CM-06",
    reqCluster: "REQ-008, REQ-020",
    useCase: "Prior Authorization Workflow",
    aiPattern: "Single Agent + Tools",
    framework: "AutoGen/AG2",
    keyComponents: "Azure OpenAI GPT-4o, HIPAA 278 Module, Human-in-the-Loop Gateway, Override Logger",
    architectureLayers: ["Orchestration", "Application"],
    shared: false,
    rationale: "Authorization workflow requires human oversight at every AI decision point — agent manages step sequencing with mandatory human checkpoints",
    modifiedBy: "Agent",
  },
  {
    id: "CM-07",
    reqCluster: "REQ-002, REQ-007, REQ-024, REQ-006",
    useCase: "End-to-End Claims Adjudication Pipeline",
    aiPattern: "Multi-Agent System",
    framework: "Semantic Kernel",
    keyComponents: "Azure OpenAI GPT-4o, Claims Router, Adjudication Engine, Appeals Processor, FWA Checker",
    architectureLayers: ["Orchestration", "Model", "Application"],
    shared: true,
    rationale: "Complex adjudication requires coordinated multi-agent pipeline: intake → validate → adjudicate → FWA check → route",
    modifiedBy: "Agent",
  },
  {
    id: "CM-08",
    reqCluster: "REQ-009, REQ-010, REQ-018",
    useCase: "Provider & Member Portals with Analytics",
    aiPattern: "RAG",
    framework: "Semantic Kernel",
    keyComponents: "Azure OpenAI GPT-4o, Azure AI Search, Power BI Embedded, React PWA Shell",
    architectureLayers: ["Application", "Data"],
    shared: true,
    rationale: "Portals surface claims status and analytics via RAG-powered natural language queries over structured claims data",
    modifiedBy: "Agent",
  },
  {
    id: "CM-09",
    reqCluster: "REQ-012, REQ-013, REQ-026",
    useCase: "Azure Infrastructure & Scaling",
    aiPattern: "Prompt Engineering",
    framework: "N/A",
    keyComponents: "Azure Kubernetes Service, Azure Load Balancer, Azure Monitor, Auto-Scaler",
    architectureLayers: ["Infrastructure"],
    shared: false,
    rationale: "Infrastructure scaling is configuration-driven — AI patterns not applicable beyond basic prompt-based monitoring alerts",
    modifiedBy: "Agent",
  },
  {
    id: "CM-10",
    reqCluster: "REQ-022, REQ-023, REQ-017",
    useCase: "Regulatory Reporting & Compliance",
    aiPattern: "Hybrid (RAG + Agents)",
    framework: "AutoGen/AG2",
    keyComponents: "Azure OpenAI GPT-4o, Azure AI Search, HEDIS Tracker, CMS Submission Agent, 7-Year Archive",
    architectureLayers: ["Data", "Application", "Security"],
    shared: true,
    rationale: "State reporting and CMS Star Rating tracking require RAG retrieval of regulation context plus agent-driven submission workflows",
    modifiedBy: "Agent",
  },
];

export const sharedComponents: SharedComponent[] = [
  {
    id: "SC-01",
    component: "Azure OpenAI GPT-4o",
    usedBy: "Claims Adjudication, Fraud Detection, Prior Auth, Portals, Regulatory Reporting",
    discountEligible: true,
    estSavings: "25%",
  },
  {
    id: "SC-02",
    component: "Azure AI Search (Vector DB)",
    usedBy: "Claims Document Intake, Fraud Detection, Portals, Regulatory Reporting",
    discountEligible: true,
    estSavings: "20%",
  },
  {
    id: "SC-03",
    component: "Azure Doc Intelligence",
    usedBy: "Claims Document Intake, EDI/FHIR Integration",
    discountEligible: true,
    estSavings: "15%",
  },
  {
    id: "SC-04",
    component: "Entra ID RBAC & Key Vault",
    usedBy: "PHI-Compliant Pipeline, Provider Portal, Member Portal",
    discountEligible: false,
    estSavings: "0%",
  },
  {
    id: "SC-05",
    component: "Azure Monitor + Log Analytics",
    usedBy: "All Use Cases (cross-cutting)",
    discountEligible: true,
    estSavings: "10%",
  },
];

export const techConstraints: TechConstraint[] = [
  {
    id: "TC-01",
    constraint: "Azure-only cloud (no AWS or GCP)",
    source: "Client enterprise architecture mandate (REQ-026)",
    impact: "Limits framework selection to Semantic Kernel and AutoGen; excludes AWS Bedrock and GCP Vertex AI options",
  },
  {
    id: "TC-02",
    constraint: "HIPAA Security Rule compliance",
    source: "Federal regulation + MediCorp BAA requirement (REQ-004, REQ-015)",
    impact: "All data stores must be HIPAA-eligible Azure services; PHI encryption and access logging are non-negotiable",
  },
  {
    id: "TC-03",
    constraint: "IRDAI / State insurance reporting",
    source: "State regulatory bodies (REQ-022)",
    impact: "Reporting agents must handle multi-state format variations; no single standard covers all jurisdictions",
  },
  {
    id: "TC-04",
    constraint: "India data residency (if applicable)",
    source: "MediCorp global operations policy",
    impact: "Azure region selection constrained to US-based regions for PHI; India operations use anonymized data only",
  },
];

// ─── Phase 4: Architecture Design ───────────────────────────────────

export type ArchitectureLayerName =
  | "Infrastructure"
  | "Data"
  | "Model"
  | "Orchestration"
  | "Application"
  | "Security & Governance";

export interface TechSelection {
  id: string;               // TECH-001, TECH-002, etc.
  component: string;        // "Cloud Platform", "Vector Database", etc.
  selectedTechnology: string; // "Azure", "Azure AI Search", etc.
  rationale: string;
  alternativesConsidered: string;
  modifiedBy: ModifiedBy;
  layer: ArchitectureLayerName; // back-reference to parent layer
}

export interface MermaidDiagram {
  id: string;               // DIAG-001, DIAG-002, etc.
  title: string;            // extracted from heading or auto-generated
  code: string;             // raw Mermaid syntax
  layer: ArchitectureLayerName; // which layer section it appeared in
}

export interface ArchitectureLayerSection {
  layer: ArchitectureLayerName;
  layerNumber: number;      // 1-6
  narrative: string;        // prose content (markdown)
  techSelections: TechSelection[];
  diagram?: MermaidDiagram; // optional — not all layers have diagrams
}

export interface ArchitectureMetadata {
  engagement: string;
  date: string;
  sa: string;
  status: string;
  cloudPlatform: string;
  architecturePattern: string;
}

export interface DeploymentNotes {
  environments: string;     // markdown narrative
  scalingConsiderations: string;
  costOptimization: string;
}

export interface ArchitectureData {
  metadata: ArchitectureMetadata;
  executiveSummary: string;
  layers: ArchitectureLayerSection[];
  techSummary: TechSelection[]; // flat list from summary table
  deploymentNotes: DeploymentNotes;
}

// ─── Phase 4 Test Data ──────────────────────────────────────────────

export const architectureTestMetadata: ArchitectureMetadata = {
  engagement: "MediCorp Health Systems — AI-Powered Claims Processing",
  date: "2025-06-15",
  sa: "Akash Gupta",
  status: "Draft",
  cloudPlatform: "Microsoft Azure",
  architecturePattern: "Multi-Agent System with Agentic RAG",
};

export const architectureTestLayers: ArchitectureLayerSection[] = [
  {
    layer: "Infrastructure",
    layerNumber: 1,
    narrative: `MediCorp's enterprise architecture mandate requires all workloads to run on Microsoft Azure, with PHI data residency restricted to US-based regions. The infrastructure layer provisions an Azure Kubernetes Service (AKS) cluster as the primary compute substrate, with dedicated GPU node pools (ND-series backed by NVIDIA H200 accelerators) for model inference and batch embedding jobs, and standard D-series CPU node pools for API serving, agent orchestration, and background processing. The AKS cluster is deployed within a hub-and-spoke virtual network topology using Azure Virtual Network with Private Link endpoints for all PaaS services, ensuring that no PHI data traverses the public internet.

Storage is tiered across Azure Data Lake Storage Gen2 for raw claims document ingestion and long-term archival (7-year HIPAA retention requirement), and Azure Blob Storage for intermediate processing artifacts. The infrastructure is provisioned across US East and US Central region pairs for disaster recovery, with Azure Front Door providing global load balancing and failover. Infrastructure-as-Code is managed through Bicep templates with Azure DevOps pipelines for CI/CD.

Cost optimization relies on Azure Reserved Instances for baseline GPU compute (predictable inference workloads), spot instances for batch embedding jobs during off-peak hours, and AKS cluster autoscaler for dynamic scaling based on claims volume. Azure Monitor and Azure Cost Management provide real-time visibility into resource utilization and spending against budget thresholds.`,
    techSelections: [
      {
        id: "TECH-001",
        component: "Cloud Platform",
        selectedTechnology: "Microsoft Azure",
        rationale: "Client enterprise mandate; HIPAA BAA available; 63% enterprise AI adoption",
        alternativesConsidered: "AWS, GCP",
        modifiedBy: "Agent",
        layer: "Infrastructure",
      },
      {
        id: "TECH-002",
        component: "Container Orchestration",
        selectedTechnology: "Azure Kubernetes Service (AKS)",
        rationale: "Managed K8s with Azure AD integration; GPU node pool support; HIPAA-eligible",
        alternativesConsidered: "Amazon EKS, Google GKE",
        modifiedBy: "Agent",
        layer: "Infrastructure",
      },
      {
        id: "TECH-003",
        component: "Object Storage",
        selectedTechnology: "Azure Data Lake Storage Gen2",
        rationale: "Hierarchical namespace for claims document organization; 7-year retention policies; HIPAA-eligible",
        alternativesConsidered: "Azure Blob Storage, AWS S3",
        modifiedBy: "Agent",
        layer: "Infrastructure",
      },
    ],
    diagram: {
      id: "DIAG-001",
      title: "High-Level 6-Layer Architecture",
      code: `graph TB
    subgraph Security["Security & Governance Layer"]
        GR[Azure AI Content Safety] --> EVAL[DeepEval + RAGAS]
        EVAL --> MON[Azure Monitor + Langfuse]
        IAM[Entra ID + Managed Identity] --> GR
    end
    subgraph App["Application Layer"]
        UI[React PWA + Power BI] --> API[Azure API Management]
        API --> HITL[Approval Gates HITL]
    end
    subgraph Orch["Orchestration Layer"]
        AG[Semantic Kernel Agents] --> RAG[Advanced RAG Pipeline]
        AG --> TOOLS[Tool Calling / MCP]
        LGW[LiteLLM Gateway] --> AG
    end
    subgraph Model["Model Layer"]
        LLM[Azure AI Foundry] --> GPT[GPT-4o]
        SLM[Phi-3 SLM] --> LLM
    end
    subgraph Data["Data Layer"]
        VDB[(Azure AI Search)] --> EMB[text-embedding-3-large]
        KG[(Cosmos DB Gremlin)] --> VDB
        DP[Azure Data Factory] --> EMB
    end
    subgraph Infra["Infrastructure Layer"]
        CLOUD[Azure Cloud Platform] --> GPU[ND-series H200 GPU Nodes]
        CLOUD --> STORE[ADLS Gen2 / Blob Storage]
        NET[Virtual Network + Private Link] --> CLOUD
    end

    App --> Orch
    Orch --> Model
    Orch --> Data
    Model --> Infra
    Data --> Infra
    Security --> App
    Security --> Orch`,
      layer: "Infrastructure",
    },
  },
  {
    layer: "Data",
    layerNumber: 2,
    narrative: `The data layer implements an Advanced RAG architecture — the 2025 production baseline — combining hybrid search (vector + BM25 keyword) with cross-encoder reranking to achieve 15–30% higher retrieval accuracy than basic RAG approaches. Azure AI Search serves as the unified vector and keyword store, chosen for its native hybrid search capabilities, HIPAA eligibility, and seamless integration with the Azure ecosystem. Claims documents, policy manuals, CMS code sets (ICD-10, CPT, HCPCS), and state regulatory guidelines are ingested through Azure Data Factory pipelines that extract content via Azure Document Intelligence, chunk documents using semantic boundary detection, and generate embeddings through Azure OpenAI's text-embedding-3-large model.

A knowledge graph built on Azure Cosmos DB with Gremlin API captures entity relationships critical to claims processing — provider-member associations, claim-to-diagnosis linkages, historical adjudication patterns, and fraud indicator networks. The graph augments vector retrieval for multi-hop reasoning queries (e.g., "find all claims from this provider network with similar denial patterns in the past 12 months"). Contextual retrieval enriches each chunk with document-level context summaries before embedding, reducing the "lost in the middle" problem for long policy documents.

Data freshness is maintained through incremental indexing pipelines triggered by Azure Event Grid when new documents land in ADLS Gen2. CMS quarterly code set updates are automatically ingested within 24 hours of publication, with version tracking to support retroactive claims processing against the code set that was active at the date of service. All data pipelines enforce PHI encryption at rest (AES-256) and in transit (TLS 1.3), with Azure Purview providing data lineage and classification.`,
    techSelections: [
      {
        id: "TECH-004",
        component: "Vector Database",
        selectedTechnology: "Azure AI Search",
        rationale: "Native hybrid search (vector + BM25); HIPAA-eligible; integrated with Azure OpenAI",
        alternativesConsidered: "Pinecone, Weaviate, Qdrant",
        modifiedBy: "Agent",
        layer: "Data",
      },
      {
        id: "TECH-005",
        component: "Embedding Model",
        selectedTechnology: "OpenAI text-embedding-3-large (via Azure OpenAI)",
        rationale: "64.6 MTEB score; configurable dimensions (3072 → 1536 for cost); Azure-hosted for PHI compliance",
        alternativesConsidered: "Cohere embed-v4, BGE-M3",
        modifiedBy: "Agent",
        layer: "Data",
      },
      {
        id: "TECH-006",
        component: "Data Pipeline",
        selectedTechnology: "Azure Data Factory",
        rationale: "Managed ETL with 100+ connectors; native Azure integration; handles TriZetto Facets extraction",
        alternativesConsidered: "Apache Airflow, Databricks",
        modifiedBy: "Agent",
        layer: "Data",
      },
      {
        id: "TECH-007",
        component: "Knowledge Graph",
        selectedTechnology: "Azure Cosmos DB (Gremlin API)",
        rationale: "Graph traversal for claims entity relationships; globally distributed; HIPAA-eligible",
        alternativesConsidered: "Neo4j, Amazon Neptune",
        modifiedBy: "Agent",
        layer: "Data",
      },
    ],
    diagram: {
      id: "DIAG-002",
      title: "Advanced RAG Pipeline — Claims Document Retrieval",
      code: `graph LR
    DOC[Claims Documents] --> PARSE[Azure Doc Intelligence]
    PARSE --> CHUNK[Semantic Chunking]
    CHUNK --> CTXR[Contextual Enrichment]
    CTXR --> EMB[text-embedding-3-large]
    EMB --> VDB[(Azure AI Search)]

    Q[Examiner Query] --> QT[Query Transformation]
    QT --> HYB{Hybrid Search}
    HYB --> VEC[Vector Search]
    HYB --> BM25[BM25 Keyword Search]
    VEC --> RRF[Reciprocal Rank Fusion]
    BM25 --> RRF
    RRF --> RERANK[Cross-Encoder Reranking]
    RERANK --> CTX[Context Assembly]
    CTX --> LLM[GPT-4o Generation]
    LLM --> GUARD[Azure AI Content Safety]
    GUARD --> RESP[Grounded Response]`,
      layer: "Data",
    },
  },
  {
    layer: "Model",
    layerNumber: 3,
    narrative: `The model layer is anchored on Azure AI Foundry as the single model management platform, providing unified access to 1,700+ models with enterprise-grade HIPAA, FedRAMP, and SOC 1/2/3 compliance. GPT-4o serves as the primary reasoning model for complex tasks — claims adjudication decision-making, fraud pattern synthesis, regulatory report generation, and appeals analysis. Its 128K context window accommodates full claims packages (claim form + supporting documentation + relevant policy sections) in a single inference call, eliminating multi-turn retrieval overhead for straightforward cases.

For high-volume, latency-sensitive tasks such as claims triage classification, ICD-10/CPT code lookup validation, and document type routing, Microsoft Phi-3 small language models (SLMs) are deployed on dedicated CPU node pools. Phi-3's compact footprint (3.8B parameters) enables sub-100ms inference without GPU allocation, making it cost-effective for the 8–10 million claims that need initial classification annually. The model selection follows a clear separation: Phi-3 handles classification and routing decisions where accuracy requirements are moderate (>90%), while GPT-4o handles reasoning tasks where accuracy is critical (>98% target for adjudication recommendations).

The fine-tuning strategy follows the established decision hierarchy: prompt engineering first (already achieving 85% accuracy on claims classification), RAG augmentation second (targeting 95%+ on adjudication), with QLoRA fine-tuning reserved only if a measurable accuracy ceiling is demonstrated through evaluation benchmarks. No fine-tuning is planned for the initial deployment; the architecture supports it through Azure AI Foundry's managed fine-tuning infrastructure if needed in Phase 2.`,
    techSelections: [
      {
        id: "TECH-008",
        component: "LLM Platform",
        selectedTechnology: "Azure AI Foundry",
        rationale: "Exclusive GPT-4o access; 1,700+ model catalog; HIPAA/FedRAMP compliance; M365 integration",
        alternativesConsidered: "AWS Bedrock, Google Vertex AI",
        modifiedBy: "Agent",
        layer: "Model",
      },
      {
        id: "TECH-009",
        component: "Primary LLM",
        selectedTechnology: "GPT-4o (via Azure OpenAI)",
        rationale: "128K context; strongest reasoning for adjudication; enterprise SLA; HIPAA-eligible",
        alternativesConsidered: "Claude 3.5 Sonnet, Gemini 1.5 Pro",
        modifiedBy: "Agent",
        layer: "Model",
      },
      {
        id: "TECH-010",
        component: "Small Language Model",
        selectedTechnology: "Microsoft Phi-3 (3.8B)",
        rationale: "Sub-100ms CPU inference; sufficient for classification/routing; no GPU required; Azure-native",
        alternativesConsidered: "Gemma 2, Llama 3.2 1B",
        modifiedBy: "Agent",
        layer: "Model",
      },
    ],
  },
  {
    layer: "Orchestration",
    layerNumber: 4,
    narrative: `The orchestration layer implements a Supervisor-Worker multi-agent pattern through Microsoft Semantic Kernel, chosen for its native Azure integration, .NET/Python dual-SDK support, and first-class support for planners and function calling. A central Claims Router supervisor agent receives incoming claims and orchestrates a pipeline of specialist agents: Intake Agent (document classification and data extraction), Validation Agent (code verification and eligibility checks), Adjudication Agent (decision recommendation with evidence assembly), FWA Checker Agent (fraud/waste/abuse screening), and Appeals Processor (denial review and reconsideration). Each specialist agent operates with scoped tool access and retrieval permissions, following the principle of least privilege.

The LiteLLM gateway sits between the orchestration framework and the model layer, providing unified API normalization across Azure OpenAI and any future model providers. Key gateway capabilities include automatic failover (if Azure OpenAI primary endpoint is degraded, failover to secondary region), semantic caching (reducing costs by up to 95% for repeated policy lookups), and per-agent budget enforcement to prevent runaway inference costs. The gateway also provides OpenTelemetry-compatible traces for end-to-end observability of agent-to-model interactions.

The Advanced RAG pattern is integrated as a shared capability available to all agents through Semantic Kernel's built-in retrieval plugins. Each agent invokes RAG with query intent appropriate to its task — the Adjudication Agent retrieves policy sections and precedent decisions, the FWA Checker retrieves known fraud patterns and provider risk profiles, and the Appeals Processor retrieves regulatory guidance for denial reason codes. Agent memory is managed through Azure Cosmos DB (document API) for conversation state and short-term working memory, with Redis Cache for sub-millisecond access to active claim processing context.`,
    techSelections: [
      {
        id: "TECH-011",
        component: "Agent Framework",
        selectedTechnology: "Semantic Kernel (.NET/Python SDK)",
        rationale: "Azure-native; first-class planner and function calling; enterprise support",
        alternativesConsidered: "LangGraph, CrewAI, OpenAI Agents SDK",
        modifiedBy: "Agent",
        layer: "Orchestration",
      },
      {
        id: "TECH-012",
        component: "Multi-Agent Pattern",
        selectedTechnology: "Supervisor-Worker",
        rationale: "Central coordinator enables claims pipeline routing with specialist delegation",
        alternativesConsidered: "Hierarchical, Swarm, Sequential Pipeline",
        modifiedBy: "Agent",
        layer: "Orchestration",
      },
      {
        id: "TECH-013",
        component: "LLM Gateway",
        selectedTechnology: "LiteLLM",
        rationale: "100+ provider support; semantic caching; automatic failover; budget enforcement",
        alternativesConsidered: "Bifrost, Portkey",
        modifiedBy: "Agent",
        layer: "Orchestration",
      },
      {
        id: "TECH-014",
        component: "RAG Pattern",
        selectedTechnology: "Advanced RAG (Hybrid Search + Reranking)",
        rationale: "2025 production baseline; 15–30% accuracy improvement over basic RAG; proven pattern",
        alternativesConsidered: "Agentic RAG, GraphRAG, Corrective RAG",
        modifiedBy: "Agent",
        layer: "Orchestration",
      },
    ],
    diagram: {
      id: "DIAG-003",
      title: "Supervisor-Worker Claims Adjudication Pipeline",
      code: `graph TB
    CLAIM[Incoming Claim] --> SUP[Claims Router - Supervisor]
    SUP --> |classify & extract| A1[Intake Agent]
    SUP --> |verify codes| A2[Validation Agent]
    SUP --> |recommend decision| A3[Adjudication Agent]
    SUP --> |screen fraud| A4[FWA Checker Agent]
    SUP --> |review denial| A5[Appeals Processor]
    A1 --> |structured claim| SUP
    A2 --> |validation result| SUP
    A3 --> |decision + evidence| SUP
    A4 --> |risk score| SUP
    A5 --> |appeal outcome| SUP
    SUP --> |adjudicated claim| OUT[Claims Decision Output]

    A1 --> T1[Azure Doc Intelligence]
    A2 --> T2[CMS Code DB + Eligibility API]
    A3 --> T3[Policy RAG + Precedent DB]
    A4 --> T4[Anomaly Detector + Provider Risk DB]
    A5 --> T5[Regulatory RAG + Denial Code Registry]

    MEM[(Cosmos DB + Redis Cache)] --> SUP
    SUP --> MEM`,
      layer: "Orchestration",
    },
  },
  {
    layer: "Application",
    layerNumber: 5,
    narrative: `The application layer exposes AI capabilities through a FastAPI-based REST API with Server-Sent Events (SSE) streaming for real-time token delivery during interactive claim review sessions. Azure API Management serves as the unified API gateway, providing rate limiting, authentication (OAuth 2.0 via Entra ID), request/response logging, and developer portal documentation. The API design follows a resource-oriented pattern with dedicated endpoints for claims submission, adjudication status, examiner review queues, and analytics queries.

Human-in-the-Loop (HITL) integration uses an Approval Gates pattern for high-risk decisions. Prior authorization workflows (HIPAA 278 compliance) require mandatory human approval before AI recommendations are finalized. FWA-flagged claims with risk scores above a configurable threshold (default: 0.7) are routed to senior examiner review queues rather than auto-adjudicated. The HITL framework supports confidence-based escalation — claims where the Adjudication Agent's confidence falls below 0.85 are automatically escalated for human review, creating a safety net that prevents low-confidence AI decisions from reaching production.

Provider and member portals are built as React Progressive Web Apps with Power BI Embedded for analytics dashboards. The provider portal surfaces claims status, denial reason explanations (generated by the Appeals Processor with RAG-grounded citations), and submission analytics. The member portal provides claims tracking, benefit explanations, and a natural language query interface powered by the RAG pipeline. Both portals authenticate through Azure AD B2C for external identity management.`,
    techSelections: [
      {
        id: "TECH-015",
        component: "API Framework",
        selectedTechnology: "FastAPI + SSE Streaming",
        rationale: "High-performance async Python; native SSE support; OpenAPI auto-documentation",
        alternativesConsidered: "Express.js, .NET Minimal API",
        modifiedBy: "Agent",
        layer: "Application",
      },
      {
        id: "TECH-016",
        component: "Human-in-the-Loop",
        selectedTechnology: "Approval Gates Pattern",
        rationale: "Mandatory human checkpoints for prior auth (HIPAA 278) and FWA; confidence-based escalation",
        alternativesConsidered: "Annotation Queues, Feedback Loops",
        modifiedBy: "Agent",
        layer: "Application",
      },
      {
        id: "TECH-017",
        component: "Frontend / Portals",
        selectedTechnology: "React PWA + Power BI Embedded",
        rationale: "Progressive web app for cross-device access; Power BI for claims analytics; Azure AD B2C auth",
        alternativesConsidered: "Next.js, Angular, Streamlit",
        modifiedBy: "Agent",
        layer: "Application",
      },
    ],
  },
  {
    layer: "Security & Governance",
    layerNumber: 6,
    narrative: `The security and governance layer implements a defense-in-depth strategy centered on the 5-rail guardrails pattern, ensuring that every AI interaction is monitored across input, dialog, retrieval, execution, and output stages. Azure AI Content Safety provides the input and output rails — scanning for PHI leakage in prompts and responses, detecting prompt injection attempts, and filtering harmful content. NeMo Guardrails handles the dialog and execution rails — enforcing conversation boundaries (agents cannot discuss topics outside claims processing), validating tool call parameters before execution, and ensuring retrieval queries do not attempt unauthorized data access.

The evaluation framework combines DeepEval for CI/CD pipeline testing (automated evaluation of new prompt versions, RAG configuration changes, and model updates before deployment) with RAGAS for RAG-specific metrics (faithfulness, answer relevancy, context recall, and context precision). Evaluation results gate deployments — no model or prompt change ships to production without passing minimum quality thresholds. A/B testing infrastructure supports gradual rollout of model changes with automated rollback if evaluation metrics degrade.

Observability is built on Azure Monitor for infrastructure and application metrics, supplemented by Langfuse (self-hosted within the Azure VNET to keep PHI within the security boundary) for LLM-specific tracing — token usage, latency per agent step, retrieval quality scores, and hallucination detection. Identity management uses Microsoft Entra ID with managed identities for all service-to-service authentication (eliminating stored credentials), Azure Key Vault for secret management, and Azure Policy for automated HIPAA compliance enforcement across all resources.`,
    techSelections: [
      {
        id: "TECH-018",
        component: "Guardrails",
        selectedTechnology: "Azure AI Content Safety + NeMo Guardrails",
        rationale: "5-rail pattern coverage; Content Safety for I/O rails, NeMo for dialog/execution rails; HIPAA-compatible",
        alternativesConsidered: "Guardrails AI, custom rules engine",
        modifiedBy: "Agent",
        layer: "Security & Governance",
      },
      {
        id: "TECH-019",
        component: "Evaluation Framework",
        selectedTechnology: "DeepEval + RAGAS",
        rationale: "DeepEval for CI/CD gate testing; RAGAS for RAG-specific metrics (faithfulness, relevancy); open-source",
        alternativesConsidered: "Arthur AI, Weights & Biases",
        modifiedBy: "Agent",
        layer: "Security & Governance",
      },
      {
        id: "TECH-020",
        component: "Observability",
        selectedTechnology: "Azure Monitor + Langfuse (self-hosted)",
        rationale: "Azure Monitor for infra; Langfuse for LLM tracing; self-hosted to keep PHI within Azure VNET",
        alternativesConsidered: "Datadog, Arize Phoenix",
        modifiedBy: "Agent",
        layer: "Security & Governance",
      },
    ],
  },
];

export const architectureTestDeployment: DeploymentNotes = {
  environments: `The deployment strategy provisions four environments across Azure subscriptions: Development (single-node AKS, shared GPU, relaxed guardrails for rapid iteration), Staging (production-mirror topology with synthetic PHI data, full guardrails enabled, used for evaluation gate testing), Production (multi-node AKS with GPU autoscaling, Private Link for all services, full security perimeter), and DR (passive standby in US Central paired region, activated via Azure Site Recovery with <4 hour RTO). Each environment is provisioned through identical Bicep IaC templates parameterized per environment, deployed via Azure DevOps pipelines with manual approval gates for Production and DR promotions.`,
  scalingConsiderations: `The AKS cluster autoscaler manages horizontal scaling based on claims volume patterns — scaling up GPU node pools during peak processing windows (Monday mornings, month-end batch runs) and scaling down during off-peak hours. Vertical pod autoscaling ensures each agent container has adequate memory and CPU for its workload profile. Azure AI Search scales independently through replica and partition management, with read replicas added during high-query-volume periods. The LiteLLM gateway's semantic cache absorbs repeated identical queries (policy lookups, code validations), reducing downstream model calls by an estimated 40–60% for routine claims processing.`,
  costOptimization: `Cost management employs a three-tier strategy: Reserved Instances for baseline GPU compute (1-year commitment for predictable inference workloads, estimated 40% savings over pay-as-go), Spot Instances for batch embedding jobs and non-time-sensitive processing (estimated 60–70% savings), and pay-as-you-go for burst capacity during volume spikes. Azure Cost Management dashboards track spending against per-agent and per-use-case budgets enforced through the LiteLLM gateway. Model cost optimization leverages Phi-3 for high-volume classification tasks ($0.0001/claim vs. $0.01/claim for GPT-4o), routing only complex claims to the premium model. Projected steady-state monthly cost: $45K–$65K for full production workload (8–10M claims/year).`,
};

// =====================================================
// PHASE 5: Estimation & Effort
// =====================================================

export interface EstimationMetadata {
  engagement: string;
  date: string;
  sa: string;
  status: string;
  complexityTier: string;
  totalEffort: string;
}

export interface QuickRefRow {
  scope: string;
  duration: string;
  effortRange: string;
  budgetRange: string;
  thisDeal: boolean;
}

export interface ComplexityScore {
  id: string;
  dimension: string;
  score: number;
  tier: string;
  rationale: string;
  modifiedBy: ModifiedBy;
}

export type AdjustmentLevel = "Low" | "Nominal" | "High" | "Very High";

export interface AdjustmentMultiplier {
  id: string;
  factor: string;
  level: AdjustmentLevel;
  multiplier: number;
  rationale: string;
  modifiedBy: ModifiedBy;
}

export interface CompositeMultiplier {
  complexityMultiplier: number;
  adjustmentProduct: number;
  compositeMultiplier: number;
}

export interface EffortEntry {
  id: string;
  taskCategory: string;
  minPD: number;
  maxPD: number;
  saOverridePD: number | null;
  phasePercent: string;
  notes: string;
  modifiedBy: ModifiedBy;
}

export interface EffortTotals {
  baseMin: number;
  baseMax: number;
  saAdjustedTotal: number;
  contingencyPercent: number;
  contingencyPD: number;
  grandTotal: number;
}

export interface WBSPhase {
  id: string;
  phaseNumber: number;
  name: string;
  allocationPercent: number;
  tasks: string[];
}

export interface EstimationAssumption {
  assumption: string;
  value: string;
  impactIfWrong: string;
}

export interface DurationConversion {
  totalEffort: number;
  teamSize: number;
  focusFactor: number;
  durationDays: number;
  durationWeeks: number;
  durationMonths: number;
}

// Phase 5B: Budget & Pricing extensions

export type BudgetFitStatus = "Green" | "Amber" | "Red";

export interface BudgetConstraint {
  clientBudget: number | null;
  budgetFit: BudgetFitStatus | null;
  estimatedCost: number | null;
  fitRatio: number | null;
  notes: string;
}

export interface PricingModelEntry {
  id: string;
  model: string;
  shortName: string;
  fields: Record<string, string>;
  whenToUse: string;
}

export interface EstimationData {
  metadata: EstimationMetadata;
  quickRef: QuickRefRow[];
  complexityScores: ComplexityScore[];
  averageScore: number;
  overallTier: string;
  baseComplexityMultiplier: number;
  adjustmentMultipliers: AdjustmentMultiplier[];
  compositeMultiplier: CompositeMultiplier;
  effortEntries: EffortEntry[];
  effortTotals: EffortTotals;
  wbsPhases: WBSPhase[];
  assumptions: EstimationAssumption[];
  durationConversion: DurationConversion;
  budgetConstraint: BudgetConstraint;
  pricingModels: PricingModelEntry[];
  selectedPricingModel: string | null;
}

// --- Phase 5 Test Data ---

export const estimationTestMetadata: EstimationMetadata = {
  engagement: "Anthem Blue Cross — Claims Processing AI Platform",
  date: "2026-04-05",
  sa: "Akash Gupta",
  status: "Draft",
  complexityTier: "Complex",
  totalEffort: "847 Person-Days",
};

export const estimationTestQuickRef: QuickRefRow[] = [
  { scope: "Single PoC", duration: "4–8 weeks", effortRange: "40–200", budgetRange: "$20K–$50K", thisDeal: false },
  { scope: "Single MVP", duration: "8–16 weeks", effortRange: "200–600", budgetRange: "$50K–$150K", thisDeal: false },
  { scope: "Single Production System", duration: "16–32 weeks", effortRange: "400–1,200", budgetRange: "$100K–$500K", thisDeal: true },
  { scope: "Multi-Use-Case Platform", duration: "6–18 months", effortRange: "1,200–4,000+", budgetRange: "$500K–$2M+", thisDeal: false },
];

export const estimationTestComplexityScores: ComplexityScore[] = [
  { id: "CS-001", dimension: "Data Sources", score: 3, tier: "Complex", rationale: "8 claim data sources across multiple formats, legacy mainframe extracts", modifiedBy: "Agent" },
  { id: "CS-002", dimension: "Model Approach", score: 3, tier: "Complex", rationale: "Multi-model pipeline: GPT-4o for complex reasoning, Phi-3 for classification, custom fine-tuned embeddings", modifiedBy: "Agent" },
  { id: "CS-003", dimension: "Integration", score: 3, tier: "Complex", rationale: "Enterprise integration with claims processing system, provider network, member portal; SSO + RBAC", modifiedBy: "Agent" },
  { id: "CS-004", dimension: "Compliance", score: 4, tier: "Very Complex", rationale: "HIPAA BAA required, PHI handling, SOC2 Type II, state insurance regulations", modifiedBy: "Agent" },
  { id: "CS-005", dimension: "Evaluation", score: 3, tier: "Complex", rationale: "Red-teaming for medical accuracy, bias testing across demographics, regression suites for claims decisions", modifiedBy: "Agent" },
  { id: "CS-006", dimension: "User Impact", score: 3, tier: "Complex", rationale: "2,000+ claims adjusters, 500+ nurses, cross-department", modifiedBy: "Agent" },
  { id: "CS-007", dimension: "Autonomy", score: 2, tier: "Medium", rationale: "Human approval on all claim decisions, supervised triage", modifiedBy: "Agent" },
];

export const estimationTestAdjustmentMultipliers: AdjustmentMultiplier[] = [
  { id: "ADJ-001", factor: "Data Quality", level: "High", multiplier: 1.3, rationale: "Legacy claims data requires significant cleaning; inconsistent coding across regions", modifiedBy: "Agent" },
  { id: "ADJ-002", factor: "Integration Complexity", level: "High", multiplier: 1.3, rationale: "Enterprise integration layer with 5+ backend systems including mainframe", modifiedBy: "Agent" },
  { id: "ADJ-003", factor: "Compliance Requirements", level: "Very High", multiplier: 1.6, rationale: "HIPAA, SOC2, state insurance regulations; full audit trail required", modifiedBy: "Agent" },
  { id: "ADJ-004", factor: "Team Experience", level: "Nominal", multiplier: 1.0, rationale: "Accenture team has solid healthcare AI experience", modifiedBy: "Agent" },
  { id: "ADJ-005", factor: "Technology Maturity", level: "Nominal", multiplier: 1.0, rationale: "Azure OpenAI + Cognitive Search is proven stack for RAG", modifiedBy: "Agent" },
  { id: "ADJ-006", factor: "Org Readiness", level: "High", multiplier: 1.3, rationale: "Anthem has some AI projects but this is first GenAI in claims processing", modifiedBy: "Agent" },
];

export const estimationTestCompositeMultiplier: CompositeMultiplier = {
  complexityMultiplier: 3.0,
  adjustmentProduct: 2.77,
  compositeMultiplier: 8.32,
};

export const estimationTestEffortEntries: EffortEntry[] = [
  { id: "EFF-001", taskCategory: "Discovery & Planning", minPD: 20, maxPD: 40, saOverridePD: null, phasePercent: "5%", notes: "Includes compliance workshop", modifiedBy: "Agent" },
  { id: "EFF-002", taskCategory: "Data Engineering", minPD: 100, maxPD: 200, saOverridePD: 180, phasePercent: "25%", notes: "Heavy ETL from legacy claims systems", modifiedBy: "SA" },
  { id: "EFF-003", taskCategory: "Prompt Engineering", minPD: 40, maxPD: 80, saOverridePD: null, phasePercent: "8%", notes: "Multi-prompt pipeline for claims triage", modifiedBy: "Agent" },
  { id: "EFF-004", taskCategory: "Model Development", minPD: 60, maxPD: 120, saOverridePD: null, phasePercent: "12%", notes: "Fine-tuning for medical coding accuracy", modifiedBy: "Agent" },
  { id: "EFF-005", taskCategory: "Agent Orchestration", minPD: 50, maxPD: 100, saOverridePD: null, phasePercent: "10%", notes: "4-agent system: triage, extraction, validation, routing", modifiedBy: "Agent" },
  { id: "EFF-006", taskCategory: "Integration & API Dev", minPD: 50, maxPD: 100, saOverridePD: 90, phasePercent: "12%", notes: "Reduced — reusing existing API gateway", modifiedBy: "SA" },
  { id: "EFF-007", taskCategory: "Testing & Evaluation", minPD: 60, maxPD: 120, saOverridePD: null, phasePercent: "13%", notes: "Extended red-teaming for medical decisions", modifiedBy: "Agent" },
  { id: "EFF-008", taskCategory: "Deployment & MLOps", minPD: 30, maxPD: 60, saOverridePD: null, phasePercent: "6%", notes: "Azure AKS with GPU autoscaling", modifiedBy: "Agent" },
  { id: "EFF-009", taskCategory: "Change Management", minPD: 25, maxPD: 50, saOverridePD: null, phasePercent: "5%", notes: "Training for 2,500+ end users", modifiedBy: "Agent" },
  { id: "EFF-010", taskCategory: "Project Management", minPD: 40, maxPD: 80, saOverridePD: null, phasePercent: "8%", notes: "9-month program with phase gates", modifiedBy: "Agent" },
];

export const estimationTestEffortTotals: EffortTotals = {
  baseMin: 475,
  baseMax: 950,
  saAdjustedTotal: 847,
  contingencyPercent: 20,
  contingencyPD: 170,
  grandTotal: 1017,
};

export const estimationTestWBSPhases: WBSPhase[] = [
  { id: "WBS-001", phaseNumber: 1, name: "Discovery & Strategy", allocationPercent: 12, tasks: ["Business requirements and use case definition", "Data landscape assessment", "Technical feasibility analysis", "Architecture and technology selection", "Compliance and governance requirements", "Success criteria and KPI definition", "Estimation and roadmap planning"] },
  { id: "WBS-002", phaseNumber: 2, name: "Data Engineering", allocationPercent: 25, tasks: ["Data source identification and access", "Extraction and ingestion pipeline", "Cleaning and transformation", "Document processing and chunking", "Embedding generation and vector store setup", "Data validation and pipeline automation"] },
  { id: "WBS-003", phaseNumber: 3, name: "Prompt Engineering & Model Dev", allocationPercent: 15, tasks: ["Prompt design and template development", "System prompt architecture", "Few-shot / chain-of-thought engineering", "RAG retrieval pipeline", "Model selection and benchmarking", "Fine-tuning for claims coding", "Guardrails and safety layer implementation"] },
  { id: "WBS-004", phaseNumber: 4, name: "Agent Orchestration", allocationPercent: 12, tasks: ["Agent architecture design", "Tool / function calling implementation", "Memory and state management", "Multi-agent communication and routing", "Human-in-the-loop escalation flows", "Error handling and fallback strategies"] },
  { id: "WBS-005", phaseNumber: 5, name: "Integration & Development", allocationPercent: 10, tasks: ["API development", "Authentication and authorization", "Backend system integration", "Frontend / UI development", "Webhook and event integration"] },
  { id: "WBS-006", phaseNumber: 6, name: "Testing & Evaluation", allocationPercent: 10, tasks: ["Unit and integration testing", "Model evaluation (accuracy, relevance, faithfulness)", "RAG evaluation (retrieval precision, context relevance)", "Red-teaming and adversarial testing", "Bias and fairness testing", "Performance and load testing", "UAT and regression test suite"] },
  { id: "WBS-007", phaseNumber: 7, name: "Deployment & MLOps", allocationPercent: 6, tasks: ["CI/CD pipeline", "Infrastructure provisioning", "Containerization", "Model serving and scaling", "Monitoring and observability setup", "Drift detection and alerting"] },
  { id: "WBS-008", phaseNumber: 8, name: "Change Management", allocationPercent: 5, tasks: ["End-user training program", "Documentation (user guides, admin guides, runbooks)", "Support model definition", "User adoption program"] },
  { id: "WBS-009", phaseNumber: 9, name: "Project Management", allocationPercent: 5, tasks: ["Project planning and sprint setup", "Progress tracking and reporting", "Risk management", "Stakeholder communication", "Governance and change control"] },
];

export const estimationTestAssumptions: EstimationAssumption[] = [
  { assumption: "Productive hours per day", value: "6 hours", impactIfWrong: "±25% effort variance" },
  { assumption: "Sprint velocity", value: "70% of planned capacity", impactIfWrong: "±20% duration variance" },
  { assumption: "Contingency buffer", value: "20%", impactIfWrong: "Under-buffered projects overrun 40–60%" },
  { assumption: "Model training iterations", value: "4 minimum", impactIfWrong: "Each iteration = 2 weeks" },
  { assumption: "First-of-kind premium", value: "+10% additional contingency", impactIfWrong: "Novel HIPAA-compliant GenAI implementation" },
  { assumption: "Annual MLOps overhead", value: "30% of initial deployment cost", impactIfWrong: "$250K–$400K/year ongoing" },
];

export const estimationTestDuration: DurationConversion = {
  totalEffort: 1017,
  teamSize: 8,
  focusFactor: 0.75,
  durationDays: 170,
  durationWeeks: 34,
  durationMonths: 8.5,
};

export const estimationTestBudgetConstraint: BudgetConstraint = {
  clientBudget: 350000,
  budgetFit: "Amber",
  estimatedCost: 423500,
  fitRatio: 121,
  notes: "Estimated cost exceeds budget by 21%. Consider phased delivery or scope reduction for Phase 1.",
};

export const estimationTestPricingModels: PricingModelEntry[] = [
  {
    id: "PM-TM",
    model: "Time & Materials",
    shortName: "T&M",
    fields: {
      "Model": "Time & Materials",
      "Total PD": "1017",
      "Blended Rate": "$450/day",
      "Base Cost": "$457,650",
      "Margin": "15%",
      "Total Price": "$526,298",
      "Payment": "Monthly actuals",
      "Risk Allocation": "Client bears scope risk",
    },
    whenToUse: "Discovery/PoC phases, uncertain scope, client wants flexibility",
  },
  {
    id: "PM-FP",
    model: "Fixed Price",
    shortName: "Fixed",
    fields: {
      "Model": "Fixed Price",
      "Total PD": "1017",
      "Blended Rate": "$450/day",
      "Base Cost": "$457,650",
      "Risk Premium": "15%",
      "Margin": "15%",
      "Total Price": "$605,242",
      "Payment": "Milestone-based (4 gates)",
      "Risk Allocation": "SI bears delivery risk",
    },
    whenToUse: "Well-defined scope, client wants cost certainty, competitive bids",
  },
  {
    id: "PM-OB",
    model: "Outcome-Based",
    shortName: "Outcome",
    fields: {
      "Model": "Outcome-Based",
      "Total PD": "1017",
      "Blended Rate": "$450/day",
      "Base Fee": "50% of T&M ($263,149)",
      "Performance Bonus": "Up to 40% tied to KPIs",
      "Total Price Range": "$263,149\u2013$368,409",
      "Payment": "Base monthly + quarterly bonus",
      "Risk Allocation": "Shared \u2014 both parties invested in outcomes",
    },
    whenToUse: "Measurable business outcomes, long-term partnership",
  },
  {
    id: "PM-HY",
    model: "Hybrid",
    shortName: "Hybrid",
    fields: {
      "Model": "Hybrid",
      "Total PD": "1017",
      "Blended Rate": "$450/day",
      "Discovery Phase (T&M)": "Phases 1\u20133: $183,060",
      "Build Phase (Fixed)": "Phases 4\u20139: $378,258",
      "Total Price": "$561,318",
      "Payment": "T&M monthly for discovery, milestone for build",
      "Risk Allocation": "Shared \u2014 flexibility early, certainty later",
    },
    whenToUse: "Most common for GenAI \u2014 uncertainty early, predictability later",
  },
];

export const estimationTestSelectedPricingModel = "Hybrid";

// ─── Phase 6: Staffing Plan ─────────────────────────────────────

export type LocationType = "Onshore" | "Offshore";
export type NamedStatus = "Named" | "TBD";

export interface StaffingMetadata {
  engagement: string;
  date: string;
  sa: string;
  status: string;
  projectSize: string;
  totalFte: number;
  peakTeamSize: number;
  duration: string;
}

export interface StaffingRole {
  id: string;
  role: string;
  smallBenchmark: string;
  mediumBenchmark: string;
  largeBenchmark: string;
  thisDeal: number;
  location: LocationType;
  named: NamedStatus;
  modifiedBy: ModifiedBy;
}

export interface OffshoreDistribution {
  id: string;
  phase: string;
  onshorePercent: number;
  offshorePercent: number;
  rationale: string;
  modifiedBy: ModifiedBy;
}

export interface RampUpEntry {
  id: string;
  phase: string;
  capacityPercent: number;
  teamSize: number;
  durationWeeks: string;
  keyRoles: string;
  modifiedBy: ModifiedBy;
}

export interface ClientResource {
  role: string;
  commitment: string;
  purpose: string;
}

export interface NamedPosition {
  id: string;
  position: string;
  status: NamedStatus;
  name: string;
  notes: string;
  modifiedBy: ModifiedBy;
}

export interface RateCardEntry {
  id: string;
  role: string;
  onshoreRate: number;
  offshoreRate: number;
  blendedRate: number;
  modifiedBy: ModifiedBy;
}

export interface CostLineItem {
  id: string;
  role: string;
  fte: number;
  durationDays: number;
  blendedRate: number;
  roleCost: number;
  modifiedBy: ModifiedBy;
}

export interface CostSummary {
  totalLaborCost: number;
  totalPersonDays: number;
  blendedRateAvg: number;
  duration: string;
  marginPercent: number;
  totalDealValue: number;
  lineItems: CostLineItem[];
  costNotes: string;
}

export interface CommercialsData {
  staffingMetadata: StaffingMetadata;
  rateCard: RateCardEntry[];
  costSummary: CostSummary | null;
  roles: StaffingRole[];
  offshoreDistribution: OffshoreDistribution[];
  estimationTotalPD: number | null;
  budgetConstraint: BudgetConstraint | null;
  pricingModels: PricingModelEntry[] | null;
  selectedPricingModel: string | null;
  estimationDuration: DurationConversion | null;
}

export interface StaffingData {
  metadata: StaffingMetadata;
  roles: StaffingRole[];
  totalRow: { smallBenchmark: string; mediumBenchmark: string; largeBenchmark: string; thisDeal: number };
  offshoreDistribution: OffshoreDistribution[];
  mustOnshoreRoles: string[];
  typicallyOffshoreRoles: string[];
  rampUp: RampUpEntry[];
  clientResources: ClientResource[];
  namedPositions: NamedPosition[];
  rateCard: RateCardEntry[];
  costSummary: CostSummary | null;
}

// ─── Phase 6: Test Data ─────────────────────────────────────────

export const staffingTestMetadata: StaffingMetadata = {
  engagement: "TechFlow AI — GenAI Customer Intelligence Platform",
  date: "2026-04-01",
  sa: "Akash Gupta",
  status: "Draft",
  projectSize: "Medium (3 Use Cases)",
  totalFte: 12,
  peakTeamSize: 14,
  duration: "28 weeks",
};

export const staffingTestRoles: StaffingRole[] = [
  { id: "ST-01", role: "AI/ML Engineer", smallBenchmark: "1–2", mediumBenchmark: "2–4", largeBenchmark: "4–8", thisDeal: 3, location: "Offshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-02", role: "Senior AI/ML Engineer", smallBenchmark: "0.5–1", mediumBenchmark: "1–2", largeBenchmark: "2–3", thisDeal: 1.5, location: "Onshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-03", role: "Data Engineer", smallBenchmark: "0.5–1", mediumBenchmark: "1–2", largeBenchmark: "2–4", thisDeal: 1.5, location: "Offshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-04", role: "Solution Architect", smallBenchmark: "0.25–0.5", mediumBenchmark: "0.5–1", largeBenchmark: "1–2", thisDeal: 0.75, location: "Onshore", named: "Named", modifiedBy: "Agent" },
  { id: "ST-05", role: "Prompt Engineer", smallBenchmark: "0.5–1", mediumBenchmark: "1–2", largeBenchmark: "2–3", thisDeal: 1, location: "Offshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-06", role: "AI Ethics / Governance Lead", smallBenchmark: "0.1–0.25", mediumBenchmark: "0.25–0.5", largeBenchmark: "0.5–1", thisDeal: 0.25, location: "Onshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-07", role: "Project Manager", smallBenchmark: "0.5–1", mediumBenchmark: "1", largeBenchmark: "1–2", thisDeal: 1, location: "Onshore", named: "Named", modifiedBy: "Agent" },
  { id: "ST-08", role: "QA / AI Testing Specialist", smallBenchmark: "0.5–1", mediumBenchmark: "1–2", largeBenchmark: "2–4", thisDeal: 1.5, location: "Offshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-09", role: "DevOps / MLOps Engineer", smallBenchmark: "0.5–1", mediumBenchmark: "1", largeBenchmark: "1–2", thisDeal: 1, location: "Offshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-10", role: "Business Analyst / Product Owner", smallBenchmark: "0.5–1", mediumBenchmark: "1", largeBenchmark: "1–2", thisDeal: 1, location: "Onshore", named: "TBD", modifiedBy: "Agent" },
  { id: "ST-11", role: "Change Management Lead", smallBenchmark: "0.1–0.25", mediumBenchmark: "0.25–0.5", largeBenchmark: "0.5–1", thisDeal: 0.25, location: "Onshore", named: "TBD", modifiedBy: "Agent" },
];

export const staffingTestTotalRow = {
  smallBenchmark: "~5–9",
  mediumBenchmark: "~9–16",
  largeBenchmark: "~17–32",
  thisDeal: 12.75,
};

export const staffingTestOffshoreDistribution: OffshoreDistribution[] = [
  { id: "OD-01", phase: "Discovery", onshorePercent: 75, offshorePercent: 25, rationale: "Client-facing, requirements clarity", modifiedBy: "Agent" },
  { id: "OD-02", phase: "Design", onshorePercent: 65, offshorePercent: 35, rationale: "Architecture decisions, stakeholder alignment", modifiedBy: "Agent" },
  { id: "OD-03", phase: "Development", onshorePercent: 25, offshorePercent: 75, rationale: "Execution-heavy, scalable offshore", modifiedBy: "Agent" },
  { id: "OD-04", phase: "Testing", onshorePercent: 35, offshorePercent: 65, rationale: "UAT onshore, functional testing offshore", modifiedBy: "Agent" },
  { id: "OD-05", phase: "Deployment", onshorePercent: 45, offshorePercent: 55, rationale: "Mixed — infra offshore, coordination onshore", modifiedBy: "Agent" },
  { id: "OD-06", phase: "Hypercare", onshorePercent: 55, offshorePercent: 45, rationale: "Client-facing support", modifiedBy: "Agent" },
];

export const staffingTestMustOnshoreRoles: string[] = [
  "Solution Architect",
  "Project Manager",
  "Business Analyst / Product Owner",
  "AI Ethics / Governance Lead",
  "Senior AI/ML Engineer",
];

export const staffingTestTypicallyOffshoreRoles: string[] = [
  "AI/ML Engineer",
  "Data Engineer",
  "QA / AI Testing Specialist",
  "DevOps / MLOps Engineer",
  "Prompt Engineer",
];

export const staffingTestRampUp: RampUpEntry[] = [
  { id: "RU-01", phase: "Discovery", capacityPercent: 25, teamSize: 3, durationWeeks: "4", keyRoles: "SA, PM, BA/PO, Senior AI/ML, Ethics", modifiedBy: "Agent" },
  { id: "RU-02", phase: "Design", capacityPercent: 45, teamSize: 6, durationWeeks: "4", keyRoles: "+ Data Engineer, Prompt Engineer", modifiedBy: "Agent" },
  { id: "RU-03", phase: "Development", capacityPercent: 100, teamSize: 13, durationWeeks: "8", keyRoles: "Full team", modifiedBy: "Agent" },
  { id: "RU-04", phase: "Testing", capacityPercent: 80, teamSize: 10, durationWeeks: "4", keyRoles: "QA ramps up, dev ramps down", modifiedBy: "Agent" },
  { id: "RU-05", phase: "Deployment", capacityPercent: 60, teamSize: 8, durationWeeks: "4", keyRoles: "MLOps, SA, PM", modifiedBy: "Agent" },
  { id: "RU-06", phase: "Hypercare", capacityPercent: 35, teamSize: 5, durationWeeks: "3", keyRoles: "Reduced support", modifiedBy: "Agent" },
  { id: "RU-07", phase: "Steady-State", capacityPercent: 20, teamSize: 3, durationWeeks: "Ongoing", keyRoles: "Ongoing MLOps", modifiedBy: "Agent" },
];

export const staffingTestClientResources: ClientResource[] = [
  { role: "Product Owner (dedicated)", commitment: "Full-time during Discovery, 50%+ ongoing", purpose: "Decision authority, backlog prioritization" },
  { role: "Subject Matter Experts (2–3)", commitment: "2–4 hours/week per SME", purpose: "Domain validation, UAT participation" },
  { role: "IT / Infrastructure Support", commitment: "On-call", purpose: "Environment access, network, permissions" },
  { role: "Data Steward", commitment: "4–8 hours/week", purpose: "Data access, quality validation, governance" },
  { role: "Security / Compliance POC", commitment: "As-needed", purpose: "Security review, compliance sign-off" },
  { role: "Executive Sponsor", commitment: "Bi-weekly steering", purpose: "Escalation, strategic alignment, funding" },
];

export const staffingTestNamedPositions: NamedPosition[] = [
  { id: "NP-01", position: "Solution Architect (Lead)", status: "Named", name: "Akash Gupta", notes: "Engagement lead, client-facing", modifiedBy: "Agent" },
  { id: "NP-02", position: "Project Manager", status: "Named", name: "TBD", notes: "To be assigned from delivery pool", modifiedBy: "Agent" },
  { id: "NP-03", position: "Senior AI/ML Engineer", status: "TBD", name: "—", notes: "Staffing request post-closure", modifiedBy: "Agent" },
  { id: "NP-04", position: "All other roles", status: "TBD", name: "—", notes: "Staffing request to be raised upon deal closure", modifiedBy: "Agent" },
];

// ─── Phase 6B: Rate Card & Commercials Test Data ────────────────

export const rateCardTestData: RateCardEntry[] = [
  { id: "RC-01", role: "AI/ML Engineer", onshoreRate: 850, offshoreRate: 350, blendedRate: 600, modifiedBy: "Agent" },
  { id: "RC-02", role: "Senior AI/ML Engineer", onshoreRate: 1200, offshoreRate: 550, blendedRate: 1200, modifiedBy: "Agent" },
  { id: "RC-03", role: "Data Engineer", onshoreRate: 800, offshoreRate: 320, blendedRate: 560, modifiedBy: "Agent" },
  { id: "RC-04", role: "Solution Architect", onshoreRate: 1400, offshoreRate: 600, blendedRate: 1400, modifiedBy: "Agent" },
  { id: "RC-05", role: "Prompt Engineer", onshoreRate: 750, offshoreRate: 300, blendedRate: 525, modifiedBy: "Agent" },
  { id: "RC-06", role: "AI Ethics / Governance Lead", onshoreRate: 1100, offshoreRate: 500, blendedRate: 1100, modifiedBy: "Agent" },
  { id: "RC-07", role: "Project Manager", onshoreRate: 1000, offshoreRate: 450, blendedRate: 1000, modifiedBy: "Agent" },
  { id: "RC-08", role: "QA / AI Testing Specialist", onshoreRate: 700, offshoreRate: 280, blendedRate: 490, modifiedBy: "Agent" },
  { id: "RC-09", role: "DevOps / MLOps Engineer", onshoreRate: 900, offshoreRate: 380, blendedRate: 640, modifiedBy: "Agent" },
  { id: "RC-10", role: "Business Analyst / Product Owner", onshoreRate: 950, offshoreRate: 420, blendedRate: 950, modifiedBy: "Agent" },
  { id: "RC-11", role: "Change Management Lead", onshoreRate: 1000, offshoreRate: 450, blendedRate: 1000, modifiedBy: "Agent" },
];

export const costSummaryTestData: CostSummary = {
  totalLaborCost: 1381100,
  totalPersonDays: 1786,
  blendedRateAvg: 692,
  duration: "28 weeks (140 working days)",
  marginPercent: 15,
  totalDealValue: 1588265,
  lineItems: [
    { id: "CS-01", role: "AI/ML Engineer", fte: 3, durationDays: 140, blendedRate: 600, roleCost: 252000, modifiedBy: "Agent" },
    { id: "CS-02", role: "Senior AI/ML Engineer", fte: 1.5, durationDays: 140, blendedRate: 1200, roleCost: 252000, modifiedBy: "Agent" },
    { id: "CS-03", role: "Data Engineer", fte: 1.5, durationDays: 140, blendedRate: 560, roleCost: 117600, modifiedBy: "Agent" },
    { id: "CS-04", role: "Solution Architect", fte: 0.75, durationDays: 140, blendedRate: 1400, roleCost: 147000, modifiedBy: "Agent" },
    { id: "CS-05", role: "Prompt Engineer", fte: 1, durationDays: 140, blendedRate: 525, roleCost: 73500, modifiedBy: "Agent" },
    { id: "CS-06", role: "AI Ethics / Governance Lead", fte: 0.25, durationDays: 140, blendedRate: 1100, roleCost: 38500, modifiedBy: "Agent" },
    { id: "CS-07", role: "Project Manager", fte: 1, durationDays: 140, blendedRate: 1000, roleCost: 140000, modifiedBy: "Agent" },
    { id: "CS-08", role: "QA / AI Testing Specialist", fte: 1.5, durationDays: 140, blendedRate: 490, roleCost: 102900, modifiedBy: "Agent" },
    { id: "CS-09", role: "DevOps / MLOps Engineer", fte: 1, durationDays: 140, blendedRate: 640, roleCost: 89600, modifiedBy: "Agent" },
    { id: "CS-10", role: "Business Analyst / Product Owner", fte: 1, durationDays: 140, blendedRate: 950, roleCost: 133000, modifiedBy: "Agent" },
    { id: "CS-11", role: "Change Management Lead", fte: 0.25, durationDays: 140, blendedRate: 1000, roleCost: 35000, modifiedBy: "Agent" },
  ],
  costNotes: "Role costs are calculated as FTE × Duration (days) × Blended Rate. Total labor cost includes all roles. Deal value adds 15% margin to cover SI overheads.",
};

// ═══════════════════════════════════════════════════════════════
// PHASE 7: SOLUTION PLAN TYPES
// ═══════════════════════════════════════════════════════════════

// -- Section metadata --
export type SectionType = "narrative" | "structured" | "reference" | "matrix";

export interface SolutionPlanMetadata {
  client: string;
  opportunity: string;
  version: string;
  date: string;
  authors: string;
}

export interface SPSection {
  number: number;
  title: string;
  type: SectionType;
  modifiedBy: ModifiedBy | "Reference";
}

// -- Section 1: Executive Summary --
export interface ExecutiveSummary {
  narrative: string;
  keyMetrics: {
    duration: string;
    totalEffort: string;
    costRange: string;
    teamSize: string;
  };
  keySuccessFactors?: string;
  criticalDependencies?: string;
  modifiedBy: ModifiedBy;
}

// -- Section 2: Scope Statement --
export interface ScopeItem {
  id: string;
  item: string;
  category: string;
  details: string;
  modifiedBy: ModifiedBy;
}

export interface ScopeExclusion {
  id: string;
  exclusion: string;
  rationale: string;
  modifiedBy: ModifiedBy;
}

export interface ScopeTBC {
  id: string;
  item: string;
  dependency: string;
  targetResolution: string;
  modifiedBy: ModifiedBy;
}

export interface ScopeStatement {
  inScope: ScopeItem[];
  outOfScope: ScopeExclusion[];
  tbc: ScopeTBC[];
  modifiedBy: ModifiedBy;
}

// -- Section 3, 5, 6, 7: Cross-Phase References --
export interface CrossPhaseReference {
  number: number;
  title: string;
  summary: string;
  referencePhase: number;
  referenceLabel: string;
}

// -- Section 4: Delivery Approach --
export interface DeliveryApproach {
  narrative: string;
  modifiedBy: ModifiedBy;
}

// -- Section 8: Timeline & Milestones --
export interface Milestone {
  id: string;
  milestone: string;
  targetDate: string;
  dependencies: string;
  status: "Planned" | "In Progress" | "Complete" | "At Risk" | "Delayed";
  modifiedBy: ModifiedBy;
}

export interface TimelineMilestones {
  milestones: Milestone[];
  criticalPath: string;
  modifiedBy: ModifiedBy;
}

// -- Section 9: Assumptions --
export type AssumptionConfidence = "High" | "Medium" | "Low";
export type AssumptionCategory = "Estimation" | "Delivery" | "Technical" | "General";

export interface SPAssumption {
  id: string;
  assumption: string;
  confidence: AssumptionConfidence;
  modifiedBy: ModifiedBy;
}

export interface SPAssumptions {
  estimation: SPAssumption[];
  delivery: SPAssumption[];
  technical: SPAssumption[];
  general: SPAssumption[];
  modifiedBy: ModifiedBy;
}

// -- Section 10: Dependencies --
export type DependencyType = "Internal" | "External" | "Third-Party";
export type DependencyStatus = "Open" | "In Progress" | "Resolved" | "Blocked";

export interface SPDependency {
  id: string;
  dependency: string;
  type: DependencyType;
  owner: string;
  dueDate: string;
  status: DependencyStatus;
  modifiedBy: ModifiedBy;
}

// -- Section 11: Risk Register --
export type RiskCategory = "Technical" | "Data" | "Delivery" | "Regulatory" | "Organizational";
export type RiskStatus = "Active" | "Monitoring" | "Mitigated" | "Closed";

export interface RiskEntry {
  id: string;
  description: string;
  category: RiskCategory;
  probability: number;
  impact: number;
  score: number;
  mitigation: string;
  owner: string;
  status: RiskStatus;
  modifiedBy: ModifiedBy;
}

// -- Section 12: RACI Matrix --
export type RACIValue = "R" | "A" | "C" | "I" | "";

export interface RACIActivity {
  phase: string;
  activity: string;
  assignments: Record<string, RACIValue>;
  modifiedBy: ModifiedBy;
}

// -- Section 13: Governance Model --
export interface GovernanceModel {
  narrative: string;
  modifiedBy: ModifiedBy;
}

// -- Section 14: Acceptance Criteria --
export interface FunctionalAcceptance {
  id: string;
  useCase: string;
  testScenario: string;
  threshold: string;
  modifiedBy: ModifiedBy;
}

export interface PerformanceThreshold {
  metric: string;
  target: string;
  modifiedBy: ModifiedBy;
}

export interface NFRValidation {
  metric: string;
  target: string;
  modifiedBy: ModifiedBy;
}

export interface GoNoGoCriterion {
  id: string;
  criterion: string;
  category: string;
  modifiedBy: ModifiedBy;
}

export interface HypercareCriterion {
  id: string;
  criterion: string;
  modifiedBy: ModifiedBy;
}

export interface AcceptanceCriteria {
  functional: FunctionalAcceptance[];
  performanceThresholds: PerformanceThreshold[];
  nfrValidation: NFRValidation[];
  uatProcess: string;
  goNoGo: GoNoGoCriterion[];
  hypercareExit: HypercareCriterion[];
  modifiedBy: ModifiedBy;
}

// -- EU AI Act --
export interface EUAIActEntry {
  spSection: string;
  touchpoint: string;
  status: "Addressed" | "Partial" | "Not Addressed";
  modifiedBy: ModifiedBy;
}

// -- Full Solution Plan --
export interface SolutionPlanData {
  metadata: SolutionPlanMetadata;
  sections: SPSection[];
  executiveSummary: ExecutiveSummary;
  scopeStatement: ScopeStatement;
  architectureRef: CrossPhaseReference;
  deliveryApproach: DeliveryApproach;
  wbsRef: CrossPhaseReference;
  estimationRef: CrossPhaseReference;
  staffingRef: CrossPhaseReference;
  timelineMilestones: TimelineMilestones;
  assumptions: SPAssumptions;
  dependencies: SPDependency[];
  riskRegister: RiskEntry[];
  raciMatrix: RACIActivity[];
  governanceModel: GovernanceModel;
  acceptanceCriteria: AcceptanceCriteria;
  euAIAct: EUAIActEntry[];
}

// ─── QA Report Types ─────────────────────────────────────────
export type QACheckStatus = "pass" | "warn" | "fail";
export type QACategory = "completeness" | "consistency" | "cross-reference" | "compliance";

export interface QACheckResult {
  id: string;
  category: QACategory;
  check: string;
  status: QACheckStatus;
  details: string;
}

export interface QAReport {
  timestamp: string;
  overallStatus: QACheckStatus;
  checks: QACheckResult[];
  summary: { pass: number; warn: number; fail: number; total: number };
}

// ═══════════════════════════════════════════════════════════════
// PHASE 7: SOLUTION PLAN TEST DATA
// ═══════════════════════════════════════════════════════════════

export const spTestMetadata: SolutionPlanMetadata = {
  client: "MediCorp Health Systems",
  opportunity: "AI-Powered Clinical Documentation & Coding Automation",
  version: "1.0",
  date: "2026-03-15",
  authors: "Akash Gupta (SA Lead)",
};

export const spTestSections: SPSection[] = [
  { number: 1, title: "Executive Summary", type: "narrative", modifiedBy: "Agent" },
  { number: 2, title: "Scope Statement", type: "structured", modifiedBy: "Agent" },
  { number: 3, title: "Solution Architecture Overview", type: "reference", modifiedBy: "Reference" },
  { number: 4, title: "Delivery Approach & Methodology", type: "narrative", modifiedBy: "Agent" },
  { number: 5, title: "Work Breakdown Structure", type: "reference", modifiedBy: "Reference" },
  { number: 6, title: "Estimation Summary", type: "reference", modifiedBy: "Reference" },
  { number: 7, title: "Staffing Plan", type: "reference", modifiedBy: "Reference" },
  { number: 8, title: "Timeline & Milestones", type: "structured", modifiedBy: "Agent" },
  { number: 9, title: "Assumptions", type: "structured", modifiedBy: "Agent" },
  { number: 10, title: "Dependencies", type: "structured", modifiedBy: "Agent" },
  { number: 11, title: "Risk Register", type: "matrix", modifiedBy: "Agent" },
  { number: 12, title: "RACI Matrix", type: "matrix", modifiedBy: "Agent" },
  { number: 13, title: "Governance Model", type: "narrative", modifiedBy: "Agent" },
  { number: 14, title: "Acceptance Criteria", type: "structured", modifiedBy: "Agent" },
];

export const spTestExecutiveSummary: ExecutiveSummary = {
  narrative: `MediCorp Health Systems seeks to modernize its clinical documentation and medical coding workflows through an AI-powered platform. The current manual processes for clinical note transcription, ICD-10/CPT code assignment, and prior authorization submissions result in significant physician burden, coding delays, and revenue cycle inefficiencies. Clinicians spend an estimated 2+ hours daily on documentation tasks that could be augmented or automated through AI.

The proposed solution leverages a multi-agent architecture with retrieval-augmented generation (RAG) pipelines grounded in clinical guidelines (CMS, AMA, payer-specific rules). The platform encompasses three primary use cases: (1) ambient clinical documentation with real-time dictation-to-note conversion, (2) automated ICD-10/CPT coding with confidence scoring and human-in-the-loop review, and (3) prior authorization automation with payer rule matching and submission tracking. The architecture integrates with MediCorp's existing Epic EHR via FHIR R4 APIs, ensuring seamless clinician workflows without disrupting established care delivery patterns.

The engagement follows a phased delivery approach with AI-specific quality gates, including model accuracy thresholds (≥ 92%), guardrail compliance (≥ 95% pass rate), and latency targets (P95 ≤ 3s). A dedicated AI Ethics and Governance Lead will ensure HIPAA/HITECH compliance, bias monitoring, and alignment with emerging EU AI Act requirements for high-risk healthcare AI systems.`,
  keyMetrics: {
    duration: "28 weeks",
    totalEffort: "26 person-months (520 person-days)",
    costRange: "$1,300,000–$1,600,000",
    teamSize: "13 FTE (peak)",
  },
  modifiedBy: "Agent",
};

export const spTestScopeStatement: ScopeStatement = {
  inScope: [
    { id: "IS-01", item: "Clinical Documentation NLP", category: "Use Case", details: "Ambient dictation capture, speaker diarization, clinical note structuring using fine-tuned LLM with medical ontology grounding", modifiedBy: "Agent" },
    { id: "IS-02", item: "ICD-10/CPT Auto-Coding", category: "Use Case", details: "Automated code suggestion from clinical notes with confidence scoring, multi-code support, and human-in-the-loop review workflow", modifiedBy: "Agent" },
    { id: "IS-03", item: "Prior Authorization Automation", category: "Use Case", details: "Payer rule matching engine, automated form population, submission tracking dashboard, denial prediction scoring", modifiedBy: "Agent" },
    { id: "IS-04", item: "Clinical Decision Support RAG", category: "Platform", details: "RAG pipeline grounded in CMS guidelines, AMA coding rules, and payer-specific policies with citation provenance", modifiedBy: "Agent" },
    { id: "IS-05", item: "EHR Integration (Epic FHIR)", category: "Integration", details: "Bi-directional FHIR R4 integration with Epic for patient context retrieval and note writeback via Cabernet/Cosmos APIs", modifiedBy: "Agent" },
    { id: "IS-06", item: "Ambient Dictation Pipeline", category: "Platform", details: "Real-time audio capture, speech-to-text processing, clinical entity extraction, and structured note generation pipeline", modifiedBy: "Agent" },
  ],
  outOfScope: [
    { id: "OS-01", exclusion: "EHR migration or replacement", rationale: "MediCorp retains Epic as system of record; solution integrates via APIs only", modifiedBy: "Agent" },
    { id: "OS-02", exclusion: "Billing system replacement", rationale: "Revenue cycle management system remains unchanged; auto-coding feeds into existing billing workflow", modifiedBy: "Agent" },
    { id: "OS-03", exclusion: "Patient-facing chatbot or portal", rationale: "Patient engagement is a separate initiative; this engagement focuses on clinician-facing tools", modifiedBy: "Agent" },
    { id: "OS-04", exclusion: "Pharmacy automation", rationale: "Medication management and e-prescribing automation excluded from current scope", modifiedBy: "Agent" },
    { id: "OS-05", exclusion: "Non-US regulatory compliance", rationale: "Initial deployment targets US healthcare regulations (HIPAA/HITECH); international compliance deferred", modifiedBy: "Agent" },
  ],
  tbc: [
    { id: "TBC-01", item: "Multi-language clinical notes support", dependency: "MediCorp patient demographics analysis", targetResolution: "Week 4 — Discovery phase", modifiedBy: "Agent" },
    { id: "TBC-02", item: "Voice recognition vendor selection", dependency: "Evaluation of Azure Speech vs. AWS Transcribe Medical vs. Nuance DAX", targetResolution: "Week 3 — Technical spike", modifiedBy: "Agent" },
    { id: "TBC-03", item: "Real-time coding during encounters", dependency: "Latency feasibility assessment; may defer to post-encounter batch mode", targetResolution: "Week 6 — Design phase", modifiedBy: "Agent" },
  ],
  modifiedBy: "Agent",
};

export const spTestArchitectureRef: CrossPhaseReference = {
  number: 3,
  title: "Solution Architecture Overview",
  summary: `The proposed architecture follows a 6-layer design pattern optimized for healthcare AI workloads: (1) Data Ingestion Layer handling real-time audio streams and FHIR resource polling, (2) Processing Layer with clinical NLP pipelines and entity extraction, (3) AI/ML Layer hosting fine-tuned models for documentation, coding, and authorization tasks, (4) RAG Layer with vector stores grounded in clinical guidelines and payer rules, (5) Integration Layer managing bi-directional Epic FHIR connectivity, and (6) Presentation Layer delivering clinician-facing dashboards and review workflows.

The multi-agent orchestration pattern coordinates specialized agents for each use case, with a supervisor agent managing task routing, confidence thresholds, and human-in-the-loop escalation. All PHI data flows through a de-identification pipeline before model training, with re-identification only at the presentation layer under strict access controls.`,
  referencePhase: 4,
  referenceLabel: "See Phase 4 (Architecture Design) for full architecture diagrams, technology selections, and integration details.",
};

export const spTestDeliveryApproach: DeliveryApproach = {
  narrative: `The engagement follows an Agile/Scrum methodology adapted for AI/ML delivery using the PMI-CPMAI (Certified Professional in Machine Learning and AI) framework. Development proceeds in 2-week sprints with a phase-gate model governing progression through six delivery phases: Discovery (4 weeks), Design (4 weeks), Development (8 weeks), Testing (4 weeks), Deployment (4 weeks), and Hypercare (3 weeks), plus an ongoing steady-state support period.

Each sprint culminates in a sprint review with MediCorp stakeholders, including demonstration of model performance metrics, accuracy improvements, and integration progress. The AI-specific Definition of Done includes: model accuracy ≥ 92% on validation set, guardrail pass rate ≥ 95%, latency P95 ≤ 3s, unit test coverage ≥ 80%, and clinical SME sign-off on output quality for healthcare-critical workflows.

A formal change control process governs scope modifications, with all change requests evaluated for impact on timeline, cost, and model performance. The phase-gate model requires explicit sign-off at each transition: Discovery → Design (architecture approved), Design → Development (test strategy approved), Development → Testing (feature complete), Testing → Deployment (UAT passed), and Deployment → Hypercare (go-live approved).

Sprint velocity is baselined at 65% of theoretical capacity to account for AI-specific overhead including model experimentation, prompt iteration, data quality remediation, and clinical validation cycles. Retrospectives occur bi-weekly with a focus on AI delivery learnings and model improvement velocity.`,
  modifiedBy: "Agent",
};

export const spTestWBSRef: CrossPhaseReference = {
  number: 5,
  title: "Work Breakdown Structure",
  summary: "The engagement is structured across 9 work phases with a total estimated effort of 520 person-days. Major work packages include: Project Initiation & Discovery (45 PD), Solution Design & Architecture (65 PD), Data Engineering & Pipeline Development (85 PD), Model Development & Fine-Tuning (110 PD), Integration & API Development (70 PD), Testing & Quality Assurance (60 PD), Deployment & Go-Live (40 PD), Hypercare & Stabilization (25 PD), and Project Management & Governance (20 PD).",
  referencePhase: 5,
  referenceLabel: "See Phase 5 (Estimation) WBS View for full work breakdown structure with L2 task details, effort allocations, and complexity scoring.",
};

export const spTestEstimationRef: CrossPhaseReference = {
  number: 6,
  title: "Estimation Summary",
  summary: "The engagement is classified as Tier 3 (Complex) based on the multi-use-case scope, healthcare regulatory requirements, and EHR integration complexity. Total estimated effort is 520 person-days including a 20% contingency buffer. The base effort estimate of 433 PD was derived using parametric estimation calibrated against comparable healthcare AI engagements, with SA adjustments for MediCorp-specific complexity factors including Epic integration depth and HIPAA compliance requirements. Total labor cost is estimated at $1,381,100 based on blended rates across 11 roles.",
  referencePhase: 5,
  referenceLabel: "See Phase 5 (Estimation) for full effort breakdown, complexity scoring, and budget analysis.",
};

export const spTestStaffingRef: CrossPhaseReference = {
  number: 7,
  title: "Staffing Plan",
  summary: "The engagement requires a peak team of 13 FTE across 11 specialized roles, with a total allocation of 12.75 FTE over the 28-week duration. The team follows a 60/40 offshore/onshore distribution optimized for cost efficiency while maintaining onshore presence for client-facing and architecture-critical roles. Must-onshore roles include Solution Architect, Project Manager, Business Analyst/Product Owner, AI Ethics/Governance Lead, and Senior AI/ML Engineer. The ramp-up schedule follows a graduated model from 3 FTE in Discovery to full team in Development, with controlled ramp-down through Deployment and Hypercare.",
  referencePhase: 6,
  referenceLabel: "See Phase 6 (Staffing & Commercials) for full staffing matrix, team distribution, rate cards, and cost breakdown.",
};

export const spTestMilestones: TimelineMilestones = {
  milestones: [
    { id: "MS-01", milestone: "Project Kickoff", targetDate: "Week 1", dependencies: "Contracts signed, HIPAA BAA executed", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-02", milestone: "Architecture Approved", targetDate: "Week 4", dependencies: "Discovery complete, Epic FHIR sandbox access confirmed", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-03", milestone: "Data Pipeline Ready", targetDate: "Week 8", dependencies: "De-identified training dataset available, Azure provisioned", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-04", milestone: "Model v1 Complete", targetDate: "Week 14", dependencies: "Data pipeline operational, clinical SME validation", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-05", milestone: "Integration Complete", targetDate: "Week 18", dependencies: "Epic FHIR APIs stable, end-to-end flow validated", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-06", milestone: "UAT Start", targetDate: "Week 22", dependencies: "All features code-complete, test environments provisioned", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-07", milestone: "Go-Live", targetDate: "Week 26", dependencies: "UAT passed, security review cleared, clinical sign-off", status: "Planned", modifiedBy: "Agent" },
    { id: "MS-08", milestone: "Hypercare End", targetDate: "Week 28", dependencies: "Stability window met, knowledge transfer complete", status: "Planned", modifiedBy: "Agent" },
  ],
  criticalPath: "Epic FHIR sandbox access (Week 2) → Data pipeline development (Weeks 3–8) → Model training with clinical data (Weeks 8–14) → Integration testing (Weeks 14–18) → UAT with clinical staff (Weeks 22–26). Any delay in Epic sandbox access directly impacts the critical path by blocking data pipeline development and downstream model training.",
  modifiedBy: "Agent",
};

export const spTestAssumptions: SPAssumptions = {
  estimation: [
    { id: "AE-01", assumption: "Productive hours estimated at 6 hours per day per FTE", confidence: "High", modifiedBy: "Agent" },
    { id: "AE-02", assumption: "Sprint velocity baselined at 65% of theoretical capacity", confidence: "High", modifiedBy: "Agent" },
    { id: "AE-03", assumption: "3–5 model iteration cycles required to reach target accuracy thresholds", confidence: "Medium", modifiedBy: "Agent" },
    { id: "AE-04", assumption: "20% contingency buffer applied to base effort estimates", confidence: "High", modifiedBy: "Agent" },
    { id: "AE-05", assumption: "10% overhead for code review and peer validation", confidence: "High", modifiedBy: "Agent" },
    { id: "AE-06", assumption: "5% allocation for documentation and knowledge capture", confidence: "High", modifiedBy: "Agent" },
  ],
  delivery: [
    { id: "AD-01", assumption: "MediCorp provides a dedicated Product Owner with decision authority throughout engagement", confidence: "High", modifiedBy: "Agent" },
    { id: "AD-02", assumption: "Epic FHIR sandbox access granted within 10 business days of project kickoff", confidence: "Medium", modifiedBy: "Agent" },
    { id: "AD-03", assumption: "Bi-weekly sprint reviews with MediCorp clinical stakeholders", confidence: "High", modifiedBy: "Agent" },
    { id: "AD-04", assumption: "Formal change control process for all scope modifications", confidence: "High", modifiedBy: "Agent" },
    { id: "AD-05", assumption: "2-week sprint cadence maintained throughout delivery", confidence: "High", modifiedBy: "Agent" },
    { id: "AD-06", assumption: "Maximum 10% quarterly team attrition rate", confidence: "Medium", modifiedBy: "Agent" },
  ],
  technical: [
    { id: "AT-01", assumption: "Azure OpenAI GPT-4o available and provisioned for healthcare workloads", confidence: "High", modifiedBy: "Agent" },
    { id: "AT-02", assumption: "Epic FHIR R4 APIs available for patient context retrieval and note writeback", confidence: "Medium", modifiedBy: "Agent" },
    { id: "AT-03", assumption: "PHI data access available via de-identification pipeline for model training", confidence: "Medium", modifiedBy: "Agent" },
    { id: "AT-04", assumption: "Epic Cabernet/Cosmos integration points stable and documented", confidence: "Medium", modifiedBy: "Agent" },
  ],
  general: [
    { id: "AG-01", assumption: "Fixed scope with formal change control; no ad-hoc scope additions", confidence: "High", modifiedBy: "Agent" },
    { id: "AG-02", assumption: "No major MediCorp organizational restructuring during engagement", confidence: "Medium", modifiedBy: "Agent" },
    { id: "AG-03", assumption: "HIPAA/HITECH regulatory requirements remain stable throughout delivery", confidence: "High", modifiedBy: "Agent" },
    { id: "AG-04", assumption: "English-only clinical documentation support in initial release", confidence: "High", modifiedBy: "Agent" },
  ],
  modifiedBy: "Agent",
};

export const spTestDependencies: SPDependency[] = [
  { id: "D-01", dependency: "Epic FHIR sandbox access provisioned", type: "External", owner: "MediCorp IT", dueDate: "Week 2", status: "Open", modifiedBy: "Agent" },
  { id: "D-02", dependency: "De-identified clinical training dataset available", type: "External", owner: "MediCorp Data Governance", dueDate: "Week 4", status: "Open", modifiedBy: "Agent" },
  { id: "D-03", dependency: "Azure OpenAI GPT-4o provisioning complete", type: "Internal", owner: "Cloud Ops", dueDate: "Week 1", status: "Open", modifiedBy: "Agent" },
  { id: "D-04", dependency: "Clinical SME availability for validation sessions", type: "External", owner: "MediCorp Clinical", dueDate: "Ongoing", status: "Open", modifiedBy: "Agent" },
  { id: "D-05", dependency: "ICD-10/CPT code set license obtained", type: "Third-Party", owner: "AMA", dueDate: "Week 3", status: "Open", modifiedBy: "Agent" },
  { id: "D-06", dependency: "Security review and penetration test sign-off", type: "Internal", owner: "InfoSec", dueDate: "Week 6", status: "Open", modifiedBy: "Agent" },
  { id: "D-07", dependency: "HIPAA Business Associate Agreement executed", type: "External", owner: "Legal", dueDate: "Week 1", status: "Open", modifiedBy: "Agent" },
  { id: "D-08", dependency: "Production environment provisioning complete", type: "Internal", owner: "DevOps", dueDate: "Week 20", status: "Open", modifiedBy: "Agent" },
];

export const spTestRisks: RiskEntry[] = [
  { id: "R01", description: "LLM hallucination producing incorrect clinical outputs in production", category: "Technical", probability: 4, impact: 5, score: 20, mitigation: "RAG grounding in clinical guidelines, guardrails with confidence thresholds, HITL review for high-stakes coding decisions", owner: "SA/MLOps", status: "Active", modifiedBy: "Agent" },
  { id: "R02", description: "Clinical notes training data quality insufficient for target accuracy", category: "Data", probability: 4, impact: 4, score: 16, mitigation: "Data quality audit in discovery, iterative cleaning pipeline, quality gates before model training", owner: "Data Eng", status: "Active", modifiedBy: "Agent" },
  { id: "R03", description: "Scope creep from discovering new clinical use cases mid-engagement", category: "Delivery", probability: 4, impact: 3, score: 12, mitigation: "Change control board, formal scope change process, TBC category for unconfirmed items", owner: "PM", status: "Active", modifiedBy: "Agent" },
  { id: "R04", description: "MediCorp clinical data access delays blocking development sprints", category: "Delivery", probability: 3, impact: 4, score: 12, mitigation: "Early data access negotiation in discovery, parallel workstreams with synthetic data fallback", owner: "PM/Client PO", status: "Active", modifiedBy: "Agent" },
  { id: "R05", description: "Model performance degrades over time due to clinical data drift", category: "Technical", probability: 3, impact: 4, score: 12, mitigation: "Drift monitoring dashboards, automated alerting on accuracy degradation, scheduled retraining pipeline", owner: "MLOps", status: "Active", modifiedBy: "Agent" },
  { id: "R06", description: "Key clinical AI personnel attrition during engagement", category: "Organizational", probability: 3, impact: 4, score: 12, mitigation: "Knowledge documentation, cross-training on critical roles, minimum 2-deep staffing for AI/ML leads", owner: "PM", status: "Active", modifiedBy: "Agent" },
  { id: "R07", description: "Epic FHIR integration complexity exceeds estimates", category: "Technical", probability: 3, impact: 4, score: 12, mitigation: "Spike/PoC in design phase, API-first design pattern, early integration testing with sandbox", owner: "SA", status: "Active", modifiedBy: "Agent" },
  { id: "R08", description: "Prompt injection or adversarial attacks against clinical AI system", category: "Technical", probability: 3, impact: 5, score: 15, mitigation: "Input/output guardrails, red-teaming exercises, security testing, content filtering layer", owner: "SA/Security", status: "Active", modifiedBy: "Agent" },
  { id: "R09", description: "Vendor lock-in to Azure OpenAI limiting future flexibility", category: "Technical", probability: 3, impact: 3, score: 9, mitigation: "LLM gateway abstraction layer, multi-provider testing, model-agnostic architecture patterns", owner: "SA", status: "Monitoring", modifiedBy: "Agent" },
  { id: "R10", description: "Clinician resistance to AI-driven documentation and coding workflows", category: "Organizational", probability: 3, impact: 3, score: 9, mitigation: "Change management program, clinical champion network, phased rollout, quick wins demonstration", owner: "Change Lead", status: "Active", modifiedBy: "Agent" },
  { id: "R11", description: "Underestimation of clinical data engineering effort", category: "Delivery", probability: 4, impact: 3, score: 12, mitigation: "20–30% effort allocation for data engineering, buffer in estimates, phase-gate validation", owner: "SA/PM", status: "Active", modifiedBy: "Agent" },
  { id: "R12", description: "HIPAA/HITECH or EU AI Act regulatory non-compliance", category: "Regulatory", probability: 2, impact: 5, score: 10, mitigation: "Risk classification in scope phase, Ethics Lead from Day 1, conformity assessment for high-risk AI", owner: "Ethics Lead", status: "Active", modifiedBy: "Agent" },
  { id: "R13", description: "Clinical AI pipeline latency below production requirements", category: "Technical", probability: 3, impact: 4, score: 12, mitigation: "Performance benchmarking in design phase, model optimization, semantic caching, async processing patterns", owner: "SA/MLOps", status: "Active", modifiedBy: "Agent" },
  { id: "R14", description: "Azure OpenAI API cost overrun during model training and inference", category: "Delivery", probability: 3, impact: 3, score: 9, mitigation: "Cost monitoring and alerting, semantic caching layer, model optimization, token budget controls", owner: "MLOps/PM", status: "Monitoring", modifiedBy: "Agent" },
  { id: "R15", description: "AI agents taking clinical actions beyond authorized scope", category: "Technical", probability: 3, impact: 5, score: 15, mitigation: "Strict tool whitelisting, action scope boundaries, approval gates for patient-impacting decisions", owner: "SA", status: "Active", modifiedBy: "Agent" },
];

export const spTestRACI: RACIActivity[] = [
  // Discovery Phase
  { phase: "Discovery", activity: "Business Requirements", assignments: { PM: "A", SA: "C", "AI/ML Eng": "I", "Data Eng": "I", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "R", "Ethics Lead": "C", "Client PO": "R" }, modifiedBy: "Agent" },
  { phase: "Discovery", activity: "Technical Feasibility", assignments: { PM: "A", SA: "R", "AI/ML Eng": "C", "Data Eng": "C", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "C", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Discovery", activity: "AI Risk Classification", assignments: { PM: "A", SA: "C", "AI/ML Eng": "I", "Data Eng": "I", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "R", "Client PO": "A" }, modifiedBy: "Agent" },
  // Design Phase
  { phase: "Design", activity: "Solution Architecture", assignments: { PM: "A", SA: "R", "AI/ML Eng": "C", "Data Eng": "C", "Prompt Eng": "C", QA: "I", MLOps: "C", "BA/PO": "I", "Ethics Lead": "C", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Design", activity: "Data Architecture", assignments: { PM: "I", SA: "C", "AI/ML Eng": "I", "Data Eng": "R", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "A" }, modifiedBy: "Agent" },
  { phase: "Design", activity: "Test Strategy", assignments: { PM: "A", SA: "I", "AI/ML Eng": "C", "Data Eng": "I", "Prompt Eng": "I", QA: "R", MLOps: "I", "BA/PO": "I", "Ethics Lead": "C", "Client PO": "I" }, modifiedBy: "Agent" },
  // Development Phase
  { phase: "Development", activity: "Data Pipeline", assignments: { PM: "A", SA: "C", "AI/ML Eng": "I", "Data Eng": "R", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Development", activity: "Model Dev / Fine-tuning", assignments: { PM: "A", SA: "C", "AI/ML Eng": "R", "Data Eng": "I", "Prompt Eng": "C", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Development", activity: "Prompt Engineering", assignments: { PM: "A", SA: "C", "AI/ML Eng": "C", "Data Eng": "I", "Prompt Eng": "R", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Development", activity: "Agent Workflow", assignments: { PM: "A", SA: "C", "AI/ML Eng": "R", "Data Eng": "I", "Prompt Eng": "C", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "C", "Client PO": "I" }, modifiedBy: "Agent" },
  // Testing Phase
  { phase: "Testing", activity: "Model Evaluation", assignments: { PM: "A", SA: "I", "AI/ML Eng": "C", "Data Eng": "I", "Prompt Eng": "I", QA: "R", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Testing", activity: "Bias / Fairness Testing", assignments: { PM: "I", SA: "I", "AI/ML Eng": "C", "Data Eng": "I", "Prompt Eng": "I", QA: "C", MLOps: "I", "BA/PO": "I", "Ethics Lead": "R", "Client PO": "A" }, modifiedBy: "Agent" },
  { phase: "Testing", activity: "UAT", assignments: { PM: "A", SA: "I", "AI/ML Eng": "I", "Data Eng": "I", "Prompt Eng": "I", QA: "C", MLOps: "I", "BA/PO": "R", "Ethics Lead": "I", "Client PO": "R" }, modifiedBy: "Agent" },
  // Deployment Phase
  { phase: "Deployment", activity: "Production Deployment", assignments: { PM: "A", SA: "C", "AI/ML Eng": "I", "Data Eng": "I", "Prompt Eng": "I", QA: "I", MLOps: "R", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Deployment", activity: "Go-Live Sign-Off", assignments: { PM: "R", SA: "I", "AI/ML Eng": "I", "Data Eng": "I", "Prompt Eng": "I", QA: "I", MLOps: "I", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "A" }, modifiedBy: "Agent" },
  // Hypercare Phase
  { phase: "Hypercare", activity: "Incident Resolution", assignments: { PM: "A", SA: "I", "AI/ML Eng": "R", "Data Eng": "I", "Prompt Eng": "I", QA: "I", MLOps: "R", "BA/PO": "I", "Ethics Lead": "I", "Client PO": "I" }, modifiedBy: "Agent" },
  { phase: "Hypercare", activity: "Knowledge Transfer", assignments: { PM: "A", SA: "R", "AI/ML Eng": "R", "Data Eng": "R", "Prompt Eng": "R", QA: "R", MLOps: "R", "BA/PO": "R", "Ethics Lead": "R", "Client PO": "I" }, modifiedBy: "Agent" },
];

export const spTestGovernance: GovernanceModel = {
  narrative: `Engagement governance follows a three-tier structure ensuring strategic alignment, operational excellence, and technical quality throughout the delivery lifecycle.

**Steering Committee** meets bi-weekly and includes MediCorp's Chief Medical Officer (CMO), Chief Information Officer (CIO), and the SI Engagement Partner. This forum provides strategic direction, resolves escalated issues, approves major scope changes, and reviews overall program health against key milestones and budget. Decisions at this level are binding and documented in formal meeting minutes.

**Project Working Group** meets weekly and includes the Project Manager, Solution Architect, technical leads, and MediCorp's Product Owner. This operational forum reviews sprint progress, addresses impediments, manages the risk register, and coordinates cross-team dependencies. The working group owns the day-to-day delivery cadence and is the primary decision-making body for technical trade-offs within approved scope.

**Technical Review Board** convenes bi-weekly (or as-needed) and includes the Solution Architect, AI/ML leads, and MLOps Engineer. This forum evaluates architecture decisions, reviews model performance metrics, assesses technical risks, and approves design changes. All model promotion decisions (dev → staging → production) require TRB sign-off.

**Change Control Board** is convened as-needed when formal scope change requests are submitted. Membership mirrors the Steering Committee with addition of the PM and SA. All changes are evaluated for impact on timeline, cost, and model performance before approval or rejection.

**Reporting**: Weekly status reports are distributed to all stakeholders covering sprint velocity, model accuracy trends, risk status, and milestone progress. Monthly executive dashboards provide budget burn, timeline adherence, and key quality metrics for Steering Committee review.

**Escalation Path**: Team Lead → Project Manager → Solution Architect → Engagement Partner → Steering Committee. Escalation SLAs: 4 hours for critical (production-impacting), 1 business day for high, 3 business days for medium.`,
  modifiedBy: "Agent",
};

export const spTestAcceptanceCriteria: AcceptanceCriteria = {
  functional: [
    { id: "AC-01", useCase: "Ambient Dictation", testScenario: "Clinical note accuracy on standard encounter types", threshold: "≥ 92% accuracy vs. physician-authored notes", modifiedBy: "Agent" },
    { id: "AC-02", useCase: "ICD-10 Auto-Coding", testScenario: "Correct primary diagnosis code suggestion", threshold: "≥ 90% top-3 accuracy on validation set", modifiedBy: "Agent" },
    { id: "AC-03", useCase: "CPT Auto-Coding", testScenario: "Correct procedure code suggestion", threshold: "≥ 88% top-3 accuracy on validation set", modifiedBy: "Agent" },
    { id: "AC-04", useCase: "Prior Authorization", testScenario: "Payer rule matching and form population accuracy", threshold: "≥ 95% field accuracy on test submissions", modifiedBy: "Agent" },
    { id: "AC-05", useCase: "CDS RAG Pipeline", testScenario: "Clinical guideline retrieval relevance", threshold: "≥ 85% relevance score on curated query set", modifiedBy: "Agent" },
    { id: "AC-06", useCase: "End-to-End Pipeline", testScenario: "Dictation → structured note → coded → submitted", threshold: "Complete pipeline execution in ≤ 30 seconds", modifiedBy: "Agent" },
  ],
  performanceThresholds: [
    { metric: "Accuracy", target: "≥ 92%", modifiedBy: "Agent" },
    { metric: "F1 Score", target: "≥ 0.89", modifiedBy: "Agent" },
    { metric: "Latency P95", target: "≤ 3s", modifiedBy: "Agent" },
    { metric: "Throughput", target: "≥ 50 req/s", modifiedBy: "Agent" },
  ],
  nfrValidation: [
    { metric: "Availability SLA", target: "99.5% uptime", modifiedBy: "Agent" },
    { metric: "Response Time", target: "≤ 2s (P90)", modifiedBy: "Agent" },
    { metric: "Security Scan", target: "Zero critical/high vulnerabilities", modifiedBy: "Agent" },
    { metric: "HIPAA Compliance", target: "Full audit trail, PHI encryption at rest and in transit", modifiedBy: "Agent" },
  ],
  uatProcess: "User Acceptance Testing spans 3 weeks (Weeks 22–24) with participation from MediCorp clinical staff (physicians, coders, prior auth specialists), IT operations, and compliance officers. Defects are classified as Critical (blocks go-live, fix within 24 hours), Major (significant impact, fix within sprint), or Minor (cosmetic/low impact, fix in backlog). UAT sign-off requires zero open Critical defects, fewer than 3 open Major defects, and formal sign-off from MediCorp Product Owner and Clinical Lead.",
  goNoGo: [
    { id: "GNG-01", criterion: "Zero open Critical defects from UAT", category: "Quality", modifiedBy: "Agent" },
    { id: "GNG-02", criterion: "All model performance thresholds met on production data", category: "Technical", modifiedBy: "Agent" },
    { id: "GNG-03", criterion: "Security penetration test passed with no critical findings", category: "Security", modifiedBy: "Agent" },
    { id: "GNG-04", criterion: "Data governance and PHI handling audit completed", category: "Compliance", modifiedBy: "Agent" },
    { id: "GNG-05", criterion: "Clinical lead and Product Owner formal sign-off obtained", category: "Business", modifiedBy: "Agent" },
  ],
  hypercareExit: [
    { id: "HE-01", criterion: "Maximum 2 open Major defects with approved workarounds", modifiedBy: "Agent" },
    { id: "HE-02", criterion: "14 consecutive days of production stability (no P1/P2 incidents)", modifiedBy: "Agent" },
    { id: "HE-03", criterion: "Knowledge transfer to MediCorp IT operations team completed and signed off", modifiedBy: "Agent" },
  ],
  modifiedBy: "Agent",
};

export const spTestEUAIAct: EUAIActEntry[] = [
  { spSection: "Scope (Section 2)", touchpoint: "Classify each use case by AI Act risk level — clinical AI likely High-Risk (Annex III)", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "Architecture (Section 3)", touchpoint: "Ensure logging, traceability, and human oversight mechanisms in system design", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "Delivery (Section 4)", touchpoint: "Include conformity assessment activities in delivery timeline", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "Risk Register (Section 11)", touchpoint: "Map AI-specific risks to AI Act Article 9 risk management requirements", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "RACI (Section 12)", touchpoint: "Assign AI Act compliance responsibilities — Ethics Lead as R for conformity", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "Acceptance (Section 14)", touchpoint: "Include AI Act performance and robustness testing in UAT criteria", status: "Addressed", modifiedBy: "Agent" },
  { spSection: "Governance (Section 13)", touchpoint: "Establish post-deployment monitoring per Article 72 obligations", status: "Addressed", modifiedBy: "Agent" },
];
