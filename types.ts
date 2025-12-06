export interface Requirement {
  id: string;
  text: string;
  source: string; // e.g., "SRS-v1.2"
}

export enum TestCaseStatus {
  DRAFT = 'Draft',
  REVIEWED = 'Reviewed',
  APPROVED = 'Approved'
}

export enum Priority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export interface TestStep {
  stepNumber: number;
  action: string;
  expectedResult: string;
}

export interface TestCase {
  id: string;
  requirementId: string;
  title: string;
  description: string;
  preconditions: string[];
  steps: TestStep[];
  complianceTags: string[]; // e.g., "FDA 21 CFR Part 11", "HIPAA"
  priority: Priority;
  status: TestCaseStatus;
  estimatedDurationMinutes: number;
}

export interface GenerationConfig {
  standards: string[];
  almTarget: 'Jira' | 'Polarion' | 'AzureDevOps';
  generateNegativeScenarios: boolean;
  complianceLevel: 'Strict' | 'Standard';
}

export interface StatMetric {
  label: string;
  value: string | number;
  trend?: string;
  positive?: boolean;
}