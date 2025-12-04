
import type { ButtonProps } from "@/components/ui/button";

export type Role = 'Government Officer' | 'Hospital Admin' | 'Doctor' | 'Patient';

export type ReportType = 'fraud_analysis' | 'budget_utilization' | 'hospital_performance' | 'bed_occupancy' | 'inventory_summary' | 'compliance_audit';


// Government Officer Data
export const claims = [
  { 
    id: 'CLM-8734', 
    timestamp: '2024-07-29 10:15:23', 
    hospital: 'Apollo Hospital, Delhi', 
    amount: 25000, 
    trustScore: 98, 
    patientId: 'PID-101',
    procedure: 'Routine Checkup & Blood Work',
    diagnosis: 'Hypertension Management',
    aiReason: 'Consistent with patient history and standard preventive care protocols. Low claim amount.'
  },
  { 
    id: 'CLM-8735', 
    timestamp: '2024-07-29 09:45:11', 
    hospital: 'Fortis Hospital, Mumbai', 
    amount: 150000,
    trustScore: 34, 
    patientId: 'PID-102',
    procedure: 'Angioplasty',
    diagnosis: 'Coronary Artery Disease',
    aiReason: 'Unusually high claim amount for this procedure from this provider. Patient has no prior cardiac history on record.'
  },
  { 
    id: 'CLM-8736', 
    timestamp: '2024-07-28 18:30:00', 
    hospital: 'Manipal Hospital, Bangalore', 
    amount: 75000, 
    trustScore: 85, 
    patientId: 'PID-103',
    procedure: 'Knee Arthroscopy',
    diagnosis: 'Torn Meniscus',
    aiReason: 'Procedure and cost are aligned with diagnosis. Hospital has a good record for orthopedic surgeries.'
  },
  { 
    id: 'CLM-8737', 
    timestamp: '2024-07-28 14:20:05', 
    hospital: 'City Clinic, Pune', 
    amount: 12000, 
    trustScore: 21, 
    patientId: 'PID-104',
    procedure: 'Advanced Allergy Testing',
    diagnosis: 'Unspecified Allergies',
    aiReason: 'Diagnosis is vague. Procedure is flagged as frequently overutilized by this specific clinic.'
  },
  { 
    id: 'CLM-8738',
    timestamp: '2024-07-27 11:55:41', 
    hospital: 'Apollo Hospital, Delhi', 
    amount: 32000, 
    trustScore: 96,
    patientId: 'PID-105',
    procedure: 'Cataract Surgery',
    diagnosis: 'Senile Cataract',
    aiReason: 'Standard procedure for patient demographic. Claim amount is within expected range.'
  },
  { 
    id: 'CLM-8739', 
    timestamp: '2024-07-27 09:12:15', 
    hospital: 'General Hospital, Jaipur', 
    amount: 55000, 
    trustScore: 65,
    patientId: 'PID-106',
    procedure: 'Appendectomy',
    diagnosis: 'Acute Appendicitis',
    aiReason: 'Standard emergency procedure. Trust score is slightly lowered due to two recent billing errors from this hospital.'
  },
];

export type Hospital = {
  id: number;
  rank: number;
  name: string;
  location: string;
  rating: number;
  totalClaims: number;
  avgClaim: number;
  riskScore: number;
  affordability: number;
  staffRatio: string;
  cleanliness: number;
  compliance: {
    status: 'Compliant' | 'Warning' | 'Critical';
    score: number;
    metrics: {
      hygiene: number;
      staffing: number;
      documentation: number;
      stock: number;
      waste: number;
      reporting: number;
    },
    issues: {
      timestamp: string;
      description: string;
      aiReasoning: string;
    }[];
  };
};

export const hospitalRankings: Hospital[] = [
    { 
      id: 1, 
      rank: 1, 
      name: 'AIIMS, New Delhi', 
      location: 'Delhi', 
      rating: 4.9, 
      totalClaims: 1204, 
      avgClaim: 45000, 
      riskScore: 5, 
      affordability: 9.5, 
      staffRatio: '1:4', 
      cleanliness: 9.8,
      compliance: {
        status: 'Compliant',
        score: 98,
        metrics: { hygiene: 99, staffing: 97, documentation: 98, stock: 99, waste: 97, reporting: 100 },
        issues: []
      }
    },
    { 
      id: 2, 
      rank: 2, 
      name: 'Apollo Hospital, Chennai', 
      location: 'Chennai', 
      rating: 4.8, 
      totalClaims: 980, 
      avgClaim: 62000, 
      riskScore: 8, 
      affordability: 7.8, 
      staffRatio: '1:6', 
      cleanliness: 9.5,
      compliance: {
        status: 'Compliant',
        score: 95,
        metrics: { hygiene: 96, staffing: 94, documentation: 95, stock: 98, waste: 96, reporting: 98 },
        issues: [
            { timestamp: '3 days ago', description: 'Minor delay in Q2 financial reporting.', aiReasoning: 'Report submitted 2 days past deadline.' }
        ]
      }
    },
    { 
      id: 3, 
      rank: 3, 
      name: 'Fortis Hospital, Mumbai', 
      location: 'Mumbai', 
      rating: 4.7, 
      totalClaims: 1520, 
      avgClaim: 95000, 
      riskScore: 15, 
      affordability: 6.5, 
      staffRatio: '1:7', 
      cleanliness: 9.2,
      compliance: {
        status: 'Critical',
        score: 72,
        metrics: { hygiene: 90, staffing: 85, documentation: 60, stock: 88, waste: 75, reporting: 65 },
        issues: [
            { timestamp: '1 day ago', description: 'Critical: Repeated billing for services not rendered.', aiReasoning: 'AI detected 3 claims this week with billing codes for procedures lacking corresponding medical orders.' },
            { timestamp: '5 days ago', description: 'Major: Overdue submission of infection control audit.', aiReasoning: 'Audit report is 5 days late, breaching the mandated timeline.' }
        ]
      }
    },
    { 
      id: 4, 
      rank: 4, 
      name: 'Manipal Hospital, Bangalore', 
      location: 'Bangalore', 
      rating: 4.7, 
      totalClaims: 850, 
      avgClaim: 71000, 
      riskScore: 12, 
      affordability: 7.2, 
      staffRatio: '1:6', 
      cleanliness: 9.4,
      compliance: {
        status: 'Warning',
        score: 88,
        metrics: { hygiene: 92, staffing: 80, documentation: 90, stock: 95, waste: 91, reporting: 89 },
        issues: [
            { timestamp: '2 days ago', description: 'Staffing ratio in ICU dropped below minimum for 2 hours.', aiReasoning: 'Roster data indicates a 1:5 nurse-to-patient ratio between 3 AM and 5 AM.' }
        ]
      }
    },
    { 
      id: 5, 
      rank: 5, 
      name: 'Narayana Hrudayalaya, Bangalore', 
      location: 'Bangalore', 
      rating: 4.6, 
      totalClaims: 1100, 
      avgClaim: 58000, 
      riskScore: 10, 
      affordability: 8.1, 
      staffRatio: '1:5', 
      cleanliness: 9.1,
      compliance: {
        status: 'Compliant',
        score: 96,
        metrics: { hygiene: 95, staffing: 96, documentation: 97, stock: 98, waste: 95, reporting: 97 },
        issues: []
      }
    },
];

export const penaltyHistory: {
    id: string;
    hospitalId: number;
    date: string;
    reason: string;
    action: string;
    amount?: number;
}[] = [
    { id: 'PEN-001', hospitalId: 3, date: '2024-05-20', reason: 'Billing for services not rendered', action: 'Fine', amount: 500000 },
    { id: 'PEN-002', hospitalId: 4, date: '2024-04-12', reason: 'Incorrect patient data submitted', action: 'Warning' },
    { id: 'PEN-003', hospitalId: 3, date: '2024-02-01', reason: 'Upcoding of procedures', action: 'Fine', amount: 250000 },
];

export const budgetForecast = [
  { name: 'Claims', budget: 25.4, allocated: 30.0, variance: -4.6 },
  { name: 'Infrastructure', budget: 12.1, allocated: 12.0, variance: 0.1 },
  { name: 'Salaries', budget: 8.5, allocated: 8.5, variance: 0.0 },
  { name: 'Supplies', budget: 6.3, allocated: 7.0, variance: -0.7 },
];

export const fraudDetectionTrendsData = [
  { month: 'Jan', fraud: 45, legit: 55 },
  { month: 'Feb', fraud: 52, legit: 48 },
  { month: 'Mar', fraud: 38, legit: 62 },
  { month: 'Apr', fraud: 58, legit: 42 },
  { month: 'May', fraud: 65, legit: 35 },
  { month: 'Jun', fraud: 72, legit: 28 },
];

export const budgetByRegionData = [
    { region: 'North', value: 450, fill: 'hsl(var(--chart-1))' },
    { region: 'West', value: 520, fill: 'hsl(var(--chart-3))' },
    { region: 'East', value: 290, fill: 'hsl(var(--chart-4))' },
    { region: 'South', value: 380, fill: 'hsl(var(--chart-2))' },
];

export type AuditLogEntry = {
  id: string;
  timestamp: string;
  actor: {
    type: 'AI' | 'Human';
    id: string;
    name: string;
    role: string;
  };
  action: {
    type: string;
    category: 'Financial' | 'Policy' | 'Compliance' | 'System';
  };
  target: {
    type: string;
    id: string;
    name: string;
  };
  details: {
    summary: string;
    reason?: string;
    oldValue?: string;
    newValue?: string;
    documents?: { name: string; id: string }[];
  };
};

export const detailedAuditTrailData: AuditLogEntry[] = [
  {
    id: 'ADT-001',
    timestamp: '2024-07-30 10:15:23',
    actor: { type: 'AI', id: 'fraud-detection-v2.1', name: 'AI Audit Engine', role: 'System' },
    action: { type: 'Flag Claim', category: 'Financial' },
    target: { type: 'Claim', id: 'CLM-8735', name: 'Fortis Hospital, Mumbai' },
    details: {
      summary: 'Flagged claim for manual review due to high fraud risk score.',
      reason: 'Claim amount (₹150,000) is 2.5x the regional average for Angioplasty procedures. Patient has no prior cardiac history on record.',
      newValue: 'Status: Pending Manual Review',
      oldValue: 'Status: Pending Auto-Approval',
      documents: [{ name: 'Claim Document CLM-8735', id: 'DOC-981' }, { name: 'AI Risk Analysis Report', id: 'REP-AI-112' }]
    }
  },
  {
    id: 'ADT-002',
    timestamp: '2024-07-30 09:30:11',
    actor: { type: 'Human', id: 'U-001', name: 'Amit Singh', role: 'Government Officer' },
    action: { type: 'Update Policy Rule', category: 'Policy' },
    target: { type: 'Policy', id: 'POL-001', name: 'Ayushman Bharat PM-JAY' },
    details: {
      summary: 'Updated a spending rule for a major national policy.',
      reason: 'To curb rising costs in non-critical procedures.',
      newValue: 'Max Auto-Approve Claim: ₹5,000',
      oldValue: 'Max Auto-Approve Claim: ₹7,500'
    }
  },
  {
    id: 'ADT-003',
    timestamp: '2024-07-29 18:00:00',
    actor: { type: 'AI', id: 'compliance-monitor-v1.8', name: 'AI Compliance Monitor', role: 'System' },
    action: { type: 'Issue Notice', category: 'Compliance' },
    target: { type: 'Hospital', id: 'HOS-003', name: 'Fortis Hospital, Mumbai' },
    details: {
      summary: 'Automatically generated and issued a notice for compliance breach.',
      reason: 'Hospital failed to submit the mandatory quarterly infection control audit for Q2 2024. Report is 5 days overdue.',
      documents: [{ name: 'System Notice SN-451', id: 'DOC-982' }]
    }
  },
  {
    id: 'ADT-004',
    timestamp: '2024-07-29 14:20:05',
    actor: { type: 'Human', id: 'HOS-ADM-02', name: 'R. Mehra', role: 'Hospital Admin' },
    action: { type: 'Submit Report', category: 'Compliance' },
    target: { type: 'Hospital', id: 'HOS-002', name: 'Apollo Hospital, Chennai' },
    details: {
      summary: 'Submitted the monthly financial utilization report for July 2024.',
      documents: [{ name: 'July_Finance_Report.pdf', id: 'DOC-983' }]
    }
  },
  {
    id: 'ADT-005',
    timestamp: '2024-07-28 11:00:00',
    actor: { type: 'AI', id: 'resource-tracker-v3.0', name: 'AI Resource AI', role: 'System' },
    action: { type: 'Create Alert', category: 'System' },
    target: { type: 'Hospital', id: 'HOS-004', name: 'Manipal Hospital, Bangalore' },
    details: {
      summary: 'Generated a critical alert for a resource shortage.',
      reason: 'Staffing ratio in the ICU dropped to 1:5, below the policy minimum of 1:2, for over 2 hours.',
      newValue: 'ICU Staffing Status: Critical Shortage',
      oldValue: 'ICU Staffing Status: Normal',
    }
  },
];


export type ComplianceViolation = {
  id: string;
  timestamp: string;
  hospital: string;
  hospitalId: number;
  violation: string;
  severity: 'Critical' | 'Major' | 'Minor';
  details: string;
  aiReasoning: string;
  claimId?: string;
};

export const complianceViolationsData: ComplianceViolation[] = [
    {
      id: 'V-001',
      timestamp: '2 min ago',
      hospital: 'Fortis Hospital, Mumbai',
      hospitalId: 3,
      violation: 'Billing for services not rendered',
      severity: 'Critical' as const,
      details: 'Claim CLM-8735 includes charges for a "Comprehensive Cardiac Panel" that was not performed according to patient records.',
      aiReasoning: 'AI cross-referenced billing codes with lab orders and found no corresponding order for the billed service. Confidence: 98%.',
      claimId: 'CLM-8735'
    },
    {
      id: 'V-002',
      timestamp: '15 min ago',
      hospital: 'City Clinic, Pune',
      hospitalId: 0, // Not in top 5
      violation: 'Exceeding standard treatment costs',
      severity: 'Major' as const,
      details: 'Claim CLM-8737 for "Advanced Allergy Testing" is 250% higher than the national average cost for this procedure.',
      aiReasoning: 'Cost anomaly detected when comparing against the standardized procedure cost model. This clinic has a history of high billing for this specific test.',
      claimId: 'CLM-8737'
    },
    {
      id: 'V-003',
      timestamp: '1 hour ago',
      hospital: 'Manipal Hospital, Bangalore',
      hospitalId: 4,
      violation: 'Incorrect patient data submitted',
      severity: 'Minor' as const,
      details: 'Patient ID mismatch found on claim CLM-8736. The submitted patient ID does not match the name on record.',
      aiReasoning: 'Data integrity check failed. The system identified a discrepancy between the provided patient identifier and the name in the central database.',
      claimId: 'CLM-8736'
    },
    {
      id: 'V-004',
      timestamp: '3 hours ago',
      hospital: 'General Hospital, Jaipur',
      hospitalId: 0, // Not in top 5
      violation: 'Delayed claim submission',
      severity: 'Minor' as const,
      details: 'Claim CLM-8739 was submitted 45 days post-service, exceeding the 30-day submission window.',
      aiReasoning: 'System flag triggered for late submission based on claim timestamp vs. service date.',
      claimId: 'CLM-8739'
    },
     {
      id: 'V-005',
      timestamp: '8 hours ago',
      hospital: 'Fortis Hospital, Mumbai',
      hospitalId: 3,
      violation: 'Upcoding of procedures',
      severity: 'Major' as const,
      details: 'A routine check-up was billed under a code for a "complex diagnostic consultation".',
      aiReasoning: 'AI detected a mismatch between the simple diagnosis code and the complex billing code, a common pattern for upcoding.',
    },
];

export type Policy = {
  id: string;
  name: string;
  category: string;
  description: string;
  aiExplanation: string;
  hospitalActions: string[];
  officerActions: string[];
  controls: {
    monthlyConsumableCap: number;
    medicineStockBuffer: number;
    emergencyOxygenThreshold: number;
  };
  automationRules: {
    description: string;
    enabled: boolean;
  }[];
  impact: {
    metric: string;
    value: string;
  }[];
  aiSuggestions: {
    title: string;
    description: string;
    reasoning: string;
  }[];
};

export const policyIntelligenceData: Policy[] = [
  {
    id: 'POL_STOCK_01',
    name: 'Medicine & Consumables Stock Policy',
    category: 'Resource Management',
    description: 'Ensures all empaneled hospitals maintain adequate stock levels of essential medicines and consumables to prevent shortages and ensure patient care continuity.',
    aiExplanation: 'This policy requires hospitals to keep a minimum buffer of medicines and supplies. It sets rules on how much can be ordered and triggers alerts if stock levels become critical.',
    hospitalActions: [
      'Maintain a digital inventory of all essential items.',
      'Submit weekly stock level reports to the government portal.',
      'Ensure stock levels do not fall below the mandated buffer.',
      'Place new orders only when stock reaches the re-order threshold.'
    ],
    officerActions: [
      'Monitor real-time inventory dashboards for compliance.',
      'Review AI-flagged alerts for critical shortages.',
      'Approve emergency procurement requests from hospitals.',
      'Audit hospital stock reports against their purchase history.'
    ],
    controls: {
      monthlyConsumableCap: 500000,
      medicineStockBuffer: 30, // days
      emergencyOxygenThreshold: 40, // percent
    },
    automationRules: [
      { description: 'Auto-alert officer if any medicine stock drops below a 15-day buffer.', enabled: true },
      { description: 'Auto-reject purchase orders that exceed the monthly consumables cap.', enabled: true },
      { description: 'Auto-generate weekly "Top 5 Low Stock Items" report.', enabled: false },
    ],
    impact: [
      { metric: 'Alerts Triggered', value: '14' },
      { metric: 'Auto-Rejections', value: '3' },
      { metric: 'Emergency Orders', value: '1' },
      { metric: 'Reports Overdue', value: '2' },
    ],
    aiSuggestions: [
      {
        title: 'Add Dynamic Thresholds',
        description: 'Introduce dynamic stock thresholds for seasonal diseases (e.g., increase dengue-related supplies during monsoon).',
        reasoning: 'Current static thresholds do not account for predictable seasonal demand spikes, leading to potential shortages.'
      },
      {
        title: 'Simplify Reporting',
        description: 'Automate weekly stock reports by integrating directly with hospital inventory management systems via API.',
        reasoning: 'Manual report submission is a frequent point of failure and delays. Automation would improve data accuracy and compliance.'
      }
    ]
  },
  {
    id: 'POL_FIN_01',
    name: 'Financial Reporting & Billing Policy',
    category: 'Financial Compliance',
    description: 'Defines the rules and timelines for financial reporting, claim submission, and billing practices to ensure transparency and prevent fraud.',
    aiExplanation: 'This policy sets the deadlines for financial reports and what billing practices are allowed. It helps the AI detect fraud by defining what a "normal" financial transaction looks like.',
    hospitalActions: [
      'Submit all patient claims within 15 days of discharge.',
      'Provide itemized bills for all claims exceeding ₹25,000.',
      'Submit monthly fund utilization reports by the 5th of the following month.',
      'Adhere strictly to approved billing codes for all procedures.'
    ],
    officerActions: [
      'Review AI-flagged high-risk claims and transactions.',
      'Audit submitted utilization reports for discrepancies.',
      'Approve or reject claims based on policy compliance.',
      'Issue notices for delayed or inaccurate financial reporting.'
    ],
    controls: {
      monthlyConsumableCap: 0,
      medicineStockBuffer: 0,
      emergencyOxygenThreshold: 0,
    },
    automationRules: [
      { description: 'Auto-flag claims submitted 30+ days after service.', enabled: true },
      { description: 'Auto-generate notice for overdue monthly utilization reports.', enabled: true },
      { description: 'Auto-reject claims with known fraudulent billing codes.', enabled: true },
    ],
    impact: [
       { metric: 'Alerts Triggered', value: '42' },
      { metric: 'Notices Generated', value: '8' },
      { metric: 'Claims Flagged', value: '112' },
      { metric: 'Funds Frozen', value: '0' },
    ],
    aiSuggestions: [
      {
        title: 'Refine Billing Codes',
        description: 'Update the list of disallowed billing code combinations based on the latest fraud patterns detected by the AI in the last quarter.',
        reasoning: 'Fraudsters constantly evolve their methods. The policy\'s rule-based logic needs to be updated to keep pace with new threats.'
      }
    ]
  }
];


export type EmergencyEvent = {
  id: string;
  type: 'Oxygen Shortage' | 'ICU Overload' | 'Outbreak Signal' | 'Ambulance Shortage';
  location: string;
  severity: 'Critical' | 'High' | 'Moderate';
  timestamp: string;
  status: 'Active' | 'Resolved';
  summary: string;
  escalationRisk: number;
  aiRecommendation: string;
  recommendedActions: { label: string; action: () => void }[];
};

export const emergencyEvents: EmergencyEvent[] = [
    {
        id: 'EVT-001',
        type: 'ICU Overload',
        location: 'Fortis Hospital, Mumbai',
        severity: 'Critical',
        timestamp: 'Just now',
        status: 'Active',
        summary: 'ICU occupancy at 100%. Unable to accept new critical patients.',
        escalationRisk: 95,
        aiRecommendation: 'Divert incoming critical patients to Apollo Hospital, Chennai. Approve emergency fund release for additional staffing.',
        recommendedActions: [{ label: 'Divert Patients', action: () => {} }, { label: 'Release Funds', action: () => {} }],
    },
    {
        id: 'EVT-002',
        type: 'Oxygen Shortage',
        location: 'Manipal Hospital, Bangalore',
        severity: 'High',
        timestamp: '15 min ago',
        status: 'Active',
        summary: 'Oxygen supply at 15%. Predicted to last 4 hours at current consumption rate.',
        escalationRisk: 80,
        aiRecommendation: 'Approve immediate dispatch from regional reserve in Bangalore. Notify nearby hospitals to be on standby.',
        recommendedActions: [{ label: 'Dispatch Reserve', action: () => {} }, { label: 'Notify Hospitals', action: () => {} }],
    },
    {
        id: 'EVT-003',
        type: 'Outbreak Signal',
        location: 'Pune District',
        severity: 'Moderate',
        timestamp: '1 hour ago',
        status: 'Active',
        summary: 'AI detected a 300% spike in search queries for "dengue symptoms" and a 150% increase in related medicine sales.',
        escalationRisk: 60,
        aiRecommendation: 'Issue a public health advisory for Pune. Dispatch rapid response teams for on-ground verification.',
        recommendedActions: [{ label: 'Issue Advisory', action: () => {} }, { label: 'Dispatch Teams', action: () => {} }],
    },
    {
        id: 'EVT-004',
        type: 'Ambulance Shortage',
        location: 'Delhi NCR',
        severity: 'High',
        timestamp: '2 hours ago',
        status: 'Resolved',
        summary: 'Average ambulance response time exceeded 30 minutes due to a major traffic incident.',
        escalationRisk: 40,
        aiRecommendation: 'Temporarily reroute 3 ambulances from a low-demand zone. This was automatically resolved.',
        recommendedActions: [],
    }
];

export type ComplianceNotice = {
  id: string;
  hospitalId: number;
  hospitalName: string;
  dateIssued: string;
  reason: string;
  description: string;
  status: 'Pending Hospital Response' | 'Resolved' | 'Escalated';
  severity: 'Low' | 'Medium' | 'High';
  deadline: string;
};

export const complianceNotices: ComplianceNotice[] = [
    {
        id: 'NOTICE-001',
        hospitalId: 3,
        hospitalName: 'Fortis Hospital, Mumbai',
        dateIssued: '2024-07-29',
        reason: 'Delayed claim submission',
        description: 'Multiple claims were submitted past the 30-day deadline.',
        status: 'Pending Hospital Response',
        severity: 'Low',
        deadline: '2024-08-05'
    },
];

export type AuditCase = {
  id: string;
  hospitalId: number;
  hospitalName: string;
  type: string;
  status: 'AI Preliminary Checks' | 'Pending Officer Review' | 'Complete';
  dateInitiated: string;
  preliminaryFindings: string;
};

export const auditCases: AuditCase[] = [
    {
        id: 'AUDIT-001',
        hospitalId: 4,
        hospitalName: 'Manipal Hospital, Bangalore',
        type: 'Staffing Audit',
        status: 'Pending Officer Review',
        dateInitiated: '2024-07-28',
        preliminaryFindings: 'AI found discrepancies in roster vs. actual punch-in data for 3 nurses in the ICU department on July 27th.'
    }
];


// Hospital Admin Data
export type StaffMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'on-duty' | 'on-break' | 'off-duty' | 'on-lunch';
  attendanceConfirmed?: boolean;
  schedule: {
    'Mon': string;
    'Tue': string;
    'Wed': string;
    'Thu': string;
    'Fri': string;
    'Sat': string;
    'Sun': string;
  };
  punchHistory: {
    date: string;
    in: string;
    out: string;
    duration: string;
  }[];
  leaveHistory: {
    id: string;
    date: string;
    type: 'Sick' | 'Annual' | 'Unpaid';
    status: 'Approved' | 'Pending' | 'Rejected';
    reason: string;
  }[];
};

export const hospitalLocation: [number, number] = [12.9716, 77.5946]; // Bangalore

export const emergencyLocation: [number, number] = [12.9791, 77.5971]; // Example emergency location

export const ambulances = [
  { id: 'Alpha-01', status: 'en-route' as const, eta: 4, fuel: 60, patient: 'Critical', coordinates: [12.9750, 77.5960] as [number, number] },
  { id: 'Bravo-03', status: 'available' as const, eta: null, fuel: 95, patient: null, coordinates: [12.9680, 77.5900] as [number, number] },
  { id: 'Charlie-02', status: 'at-hospital' as const, eta: null, fuel: 80, patient: null, coordinates: [12.9716, 77.5946] as [number, number] },
  { id: 'Delta-05', status: 'available' as const, eta: null, fuel: 88, patient: null, coordinates: [12.9780, 77.5850] as [number, number] },
  { id: 'Echo-07', status: 'available' as const, eta: null, fuel: 75, patient: null, coordinates: [12.9650, 77.6050] as [number, number] },
  { id: 'Foxtrot-09', status: 'available' as const, eta: null, fuel: 90, patient: null, coordinates: [12.9695, 77.6010] as [number, number] },
  { id: 'Golf-04', status: 'available' as const, eta: null, fuel: 82, patient: null, coordinates: [12.9730, 77.5880] as [number, number] },
];

export const bedOccupancy = [
  { type: 'General', occupied: 89, total: 120, forecast: 5 },
  { type: 'ICU', occupied: 18, total: 20, forecast: 10 },
  { type: 'Emergency', occupied: 12, total: 15, forecast: 20 },
  { type: 'Isolation', occupied: 4, total: 10, forecast: 0 },
];

export const wardCleanliness: Record<string, 'Clean' | 'Requires Cleaning'> = {
  'General': 'Clean',
  'ICU': 'Clean',
  'Emergency': 'Requires Cleaning',
  'Isolation': 'Clean',
};

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const inventory = [
  // Medical Consumables
  { name: 'Surgical Gloves', current: 80, total: 1000, price: 15, level: 8 },
  { name: 'Surgical masks', current: 250, total: 1000, price: 2, level: 25 },
  { name: 'IV cannulas', current: 300, total: 500, price: 30, level: 60 },
  { name: 'Alcohol swabs', current: 1500, total: 5000, price: 1, level: 30 },
  
  // Medicines
  { name: 'Paracetamol', current: 800, total: 2000, price: 1, level: 40 },
  { name: 'Ibuprofen', current: 950, total: 2000, price: 2, level: 47.5 },
  { name: 'Amoxicillin', current: 400, total: 1000, price: 5, level: 40 },
  { name: 'Metformin', current: 600, total: 1500, price: 3, level: 40 },
  
  // Injections & IV
  { name: 'Ceftriaxone Injection', current: 150, total: 300, price: 60, level: 50 },
  { name: 'Pantoprazole Injection', current: 200, total: 400, price: 40, level: 50 },
  { name: 'NS (IV Fluid)', current: 45, total: 300, price: 35, level: 15 },
  
  // Emergency
  { name: 'Oxygen cylinders', current: 9, total: 30, price: 5000, level: 30 },
  { name: 'PPE kits', current: 120, total: 300, price: 450, level: 40 },
];


export const patientLoadForecast = { "General": 150, "ICU": 25 };
export const recentUsagePatterns = { "Surgical Gloves": 500, "Surgical masks": 1000, "Syringes (5ml)": 2000, "NS (IV Fluid)": 300 };

export const staffSchedule: StaffMember[] = [
  {
    id: 'DOC-01',
    name: 'Dr. Anjali Sharma',
    role: 'Senior Cardiologist',
    department: 'Cardiology',
    status: 'on-duty',
    attendanceConfirmed: true,
    schedule: { 'Mon': '9am-5pm', 'Tue': '9am-5pm', 'Wed': 'OFF', 'Thu': '9am-5pm', 'Fri': '1pm-9pm', 'Sat': '1pm-9pm', 'Sun': 'OFF' },
    punchHistory: [
        { date: '2024-07-29', in: '09:02 AM', out: '05:05 PM', duration: '8h 3m'},
        { date: '2024-07-28', in: '09:00 AM', out: '05:10 PM', duration: '8h 10m'},
        { date: '2024-07-25', in: '09:00 AM', out: '05:00 PM', duration: '8h 0m' },
        { date: '2024-07-24', in: '09:00 AM', out: '05:00 PM', duration: '8h 0m' },
    ],
    leaveHistory: [
        { id: 'L-001', date: '2024-06-15', type: 'Annual', status: 'Approved', reason: 'Family vacation' },
    ]
  },
  {
    id: 'NUR-05',
    name: 'Rajesh Kumar',
    role: 'Head Nurse',
    department: 'ICU',
    status: 'on-duty',
    attendanceConfirmed: true,
    schedule: { 'Mon': '7am-7pm', 'Tue': '7am-7pm', 'Wed': 'OFF', 'Thu': 'OFF', 'Fri': '7am-7pm', 'Sat': '7am-7pm', 'Sun': '7am-7pm' },
    punchHistory: [
        { date: '2024-07-29', in: '06:55 AM', out: '07:05 PM', duration: '12h 10m'},
        { date: '2024-07-28', in: '06:58 AM', out: '07:15 PM', duration: '12h 17m'},
        { date: '2024-07-26', in: '07:00 AM', out: '07:00 PM', duration: '12h 0m' },
    ],
    leaveHistory: [
      { id: 'L-005', date: '2024-08-12', type: 'Annual', status: 'Pending', reason: 'Family function.' },
    ]
  },
  {
    id: 'DOC-03',
    name: 'Dr. Priya Singh',
    role: 'Pediatrician',
    department: 'Pediatrics',
    status: 'on-lunch',
    schedule: { 'Mon': '10am-6pm', 'Tue': '10am-6pm', 'Wed': '10am-6pm', 'Thu': 'OFF', 'Fri': '10am-6pm', 'Sat': 'OFF', 'Sun': 'OFF' },
    punchHistory: [
        { date: '2024-07-29', in: '10:05 AM', out: '06:00 PM', duration: '7h 55m'},
    ],
    leaveHistory: [
        { id: 'L-003', date: '2024-07-10', type: 'Sick', status: 'Approved', reason: 'Flu' },
    ]
  },
  {
    id: 'NUR-12',
    name: 'Sunita Verma',
    role: 'Surgical Nurse',
    department: 'Emergency',
    status: 'off-duty',
    schedule: { 'Mon': 'OFF', 'Tue': '8pm-8am', 'Wed': '8pm-8am', 'Thu': '8pm-8am', 'Fri': 'OFF', 'Sat': '8pm-8am', 'Sun': '8pm-8am' },
    punchHistory: [
        { date: '2024-07-28', in: '07:55 PM', out: '08:05 AM', duration: '12h 10m'},
        { date: '2024-07-29', in: '07:58 PM', out: '08:02 AM', duration: '12h 4m'},
    ],
    leaveHistory: []
  },
    {
    id: 'DOC-08',
    name: 'Dr. Vikram Rathod',
    role: 'General Surgeon',
    department: 'Emergency',
    status: 'on-break',
    schedule: { 'Mon': '24hr', 'Tue': 'OFF', 'Wed': 'OFF', 'Thu': '24hr', 'Fri': 'OFF', 'Sat': '24hr', 'Sun': 'OFF' },
    punchHistory: [
        { date: '2024-07-29', in: '08:00 AM', out: 'N/A', duration: 'N/A'},
    ],
    leaveHistory: []
  },
  {
    id: 'DOC-02',
    name: 'Dr. Ramesh Gupta',
    role: 'General Physician',
    department: 'Cardiology',
    status: 'on-duty',
    schedule: { 'Mon': '9am-5pm', 'Tue': '9am-5pm', 'Wed': '9am-5pm', 'Thu': '9am-5pm', 'Fri': '9am-5pm', 'Sat': 'OFF', 'Sun': 'OFF' },
    punchHistory: [
        { date: '2024-07-29', in: '08:58 AM', out: 'N/A', duration: 'N/A'},
        { date: '2024-07-25', in: '09:00 AM', out: '05:00 PM', duration: '8h 0m' },
    ],
    leaveHistory: [
      { id: 'L-006', date: '2024-08-15', type: 'Annual', status: 'Pending', reason: 'Conference attendance.' },
    ]
  },
  {
    id: 'DOC-04',
    name: 'Dr. Meena Joshi',
    role: 'Orthopedic Surgeon',
    department: 'Emergency',
    status: 'off-duty',
    schedule: { 'Mon': 'OFF', 'Tue': '9am-5pm', 'Wed': '9am-5pm', 'Thu': '9am-5pm', 'Fri': '9am-5pm', 'Sat': '9am-5pm', 'Sun': 'OFF' },
    punchHistory: [
      { date: '2024-07-23', in: '09:00 AM', out: '05:00 PM', duration: '8h 0m' },
      { date: '2024-07-29', in: '09:00 AM', out: '05:00 PM', duration: '8h 0m' },
    ],
    leaveHistory: []
  }
];

export type Vendor = {
  id: string;
  name: string;
  category: 'Pharmaceuticals' | 'Medical Equipment' | 'Consumables' | 'Logistics';
  status: 'Active' | 'On-hold' | 'Inactive';
  rating: number;
  lastOrderDate: string;
  contactPerson: string;
  contactEmail: string;
  performanceHistory: string[];
  orderHistory: {
    orderId: string;
    date: string;
    amount: number;
    deliveryDate: string;
    status: 'Delivered' | 'Pending' | 'Delayed';
    items: {
      name: string;
      quantity: number;
      price: number;
    }[];
  }[];
};

export const vendorData: Vendor[] = [
  { 
    id: 'VEN-001', 
    name: 'PharmaLink Distributors', 
    category: 'Pharmaceuticals', 
    status: 'Active', 
    rating: 4.8, 
    lastOrderDate: '2024-07-25', 
    contactPerson: 'Anil Mehta', 
    contactEmail: 'anil.mehta@pharmalink.com', 
    performanceHistory: ['Consistently on-time deliveries.', 'Good pricing on bulk orders.'],
    orderHistory: [
      { orderId: 'PO-2024-071', date: '2024-07-25', amount: 120000, deliveryDate: '2024-07-28', status: 'Delivered', items: [{ name: 'Pantoprazole Injection', quantity: 2000, price: 40 }, { name: 'NS (IV Fluid)', quantity: 800, price: 50 }] },
      { orderId: 'PO-2024-068', date: '2024-06-20', amount: 95000, deliveryDate: '2024-06-23', status: 'Delivered', items: [{ name: 'Amoxicillin', quantity: 19000, price: 5 }] },
    ]
  },
  { 
    id: 'VEN-002', 
    name: 'MediQuip Advanced', 
    category: 'Medical Equipment', 
    status: 'Active', 
    rating: 4.9, 
    lastOrderDate: '2024-07-22', 
    contactPerson: 'Sunita Rao', 
    contactEmail: 's.rao@mediquip.com', 
    performanceHistory: ['Excellent support and maintenance.', 'Premium pricing but high reliability.'],
    orderHistory: [
      { orderId: 'PO-2024-065', date: '2024-07-22', amount: 850000, deliveryDate: '2024-07-29', status: 'Pending', items: [{ name: 'Oxygen cylinders', quantity: 100, price: 7000 }, { name: 'Syringes (10ml)', quantity: 10000, price: 15 }] },
    ]
  },
  { 
    id: 'VEN-003', 
    name: 'SurgiSupplies Inc.', 
    category: 'Consumables', 
    status: 'Active', 
    rating: 4.7, 
    lastOrderDate: '2024-06-15', 
    contactPerson: 'Vijay Singh', 
    contactEmail: 'vijay@surgisupplies.com', 
    performanceHistory: ['Recent delivery delays.', 'Issues with order accuracy.'],
    orderHistory: [
      { orderId: 'PO-2024-051', date: '2024-06-15', amount: 45000, deliveryDate: '2024-06-20', status: 'Delayed', items: [{ name: 'Surgical Gloves', quantity: 2000, price: 15 }, { name: 'Surgical masks', quantity: 1500, price: 10 }] },
    ]
  },
  { 
    id: 'VEN-004', 
    name: 'Global Health Logistics', 
    category: 'Logistics', 
    status: 'Active', 
    rating: 4.6, 
    lastOrderDate: '2024-07-28', 
    contactPerson: 'Priya Desai', 
    contactEmail: 'p.desai@ghl.com', 
    performanceHistory: ['Reliable cold-chain transport.', 'Flexible scheduling.'],
    orderHistory: []
  },
  { 
    id: 'VEN-005', 
    name: 'Apex Disposables', 
    category: 'Consumables', 
    status: 'Inactive', 
    rating: 2.8, 
    lastOrderDate: '2024-03-10', 
    contactPerson: 'Rohan Gupta', 
    contactEmail: 'rohan.g@apexdisp.com', 
    performanceHistory: ['Contract terminated due to quality issues.'],
    orderHistory: []
  },
  { 
    id: 'VEN-006', 
    name: 'Cipla', 
    category: 'Pharmaceuticals', 
    status: 'Active', 
    rating: 5.0, 
    lastOrderDate: '2024-07-29', 
    contactPerson: 'Kavita Reddy', 
    contactEmail: 'k.reddy@cipla.com', 
    performanceHistory: ['Industry leader.', 'Exceptional quality control.'],
    orderHistory: [
      { orderId: 'PO-2024-072', date: '2024-07-29', amount: 250000, deliveryDate: '2024-08-02', status: 'Pending', items: [{ name: 'Paracetamol', quantity: 250000, price: 1 }] },
    ]
  },
];

export type HospitalPatient = {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  assignedDoctor: string;
  status: 'Admitted' | 'Under Observation' | 'Discharged';
  treatment: string;
};

export const hospitalPatients: HospitalPatient[] = [
    { id: 'P5621', name: 'Sanjay Kumar', age: 65, gender: 'Male', assignedDoctor: 'Dr. Sharma', status: 'Admitted', treatment: 'Post-op Recovery' },
    { id: 'P4829', name: 'Rajesh Kumar', age: 58, gender: 'Male', assignedDoctor: 'Dr. Sharma', status: 'Under Observation', treatment: 'Cardiac Monitoring' },
    { id: 'P1123', name: 'Anita Desai', age: 72, gender: 'Female', assignedDoctor: 'Dr. Gupta', status: 'Admitted', treatment: 'Pneumonia Management' },
    { id: 'P2345', name: 'Rohan Mehra', age: 28, gender: 'Male', assignedDoctor: 'Dr. Joshi', status: 'Discharged', treatment: 'Fracture Care' },
    { id: 'P6789', name: 'Kavita Singh', age: 34, gender: 'Female', assignedDoctor: 'Dr. Priya Singh', status: 'Admitted', treatment: 'Maternity Care' },
    { id: 'P9981', name: 'Suresh Patel', age: 55, gender: 'Male', assignedDoctor: 'Dr. Rathod', status: 'Admitted', treatment: 'Emergency Appendectomy' },
    { id: 'P1597', name: 'Geeta Yadav', age: 41, gender: 'Female', assignedDoctor: 'Dr. Gupta', status: 'Under Observation', treatment: 'Migraine evaluation' },
    { id: 'P3579', name: 'Amit Verma', age: 68, gender: 'Male', assignedDoctor: 'Dr. Sharma', status: 'Discharged', treatment: 'Stent Follow-up' },
];

export type HospitalBill = {
  id: string;
  patientId: string;
  patientName: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  paymentMethod?: 'Card' | 'Cash' | 'UPI' | 'Insurance';
  insuranceCoverage?: number; // Percentage
};

export const hospitalBills: HospitalBill[] = [
    { id: 'BILL-001', patientId: 'P5621', patientName: 'Sanjay Kumar', amount: 150000, date: '2024-07-28', status: 'Paid', paymentMethod: 'Insurance', insuranceCoverage: 90 },
    { id: 'BILL-002', patientId: 'P1123', patientName: 'Anita Desai', amount: 45000, date: '2024-07-27', status: 'Pending' },
    { id: 'BILL-003', patientId: 'P2345', patientName: 'Rohan Mehra', amount: 80000, date: '2024-07-26', status: 'Paid', paymentMethod: 'Card' },
    { id: 'BILL-004', patientId: 'P6789', patientName: 'Kavita Singh', amount: 120000, date: '2024-07-25', status: 'Pending' },
    { id: 'BILL-005', patientId: 'P9981', patientName: 'Suresh Patel', amount: 210000, date: '2024-07-29', status: 'Pending' },
    { id: 'BILL-006', patientId: 'P3579', patientName: 'Amit Verma', amount: 15000, date: '2024-06-15', status: 'Overdue' },
];

export type GovernmentReport = {
  id: string;
  type: string;
  date: string;
  status: 'Submitted' | 'Acknowledged' | 'Action Required';
};

export const governmentReports: GovernmentReport[] = [
    { id: 'REP-G-001', type: 'Proof of Stock', date: '2024-07-01', status: 'Acknowledged'},
    { id: 'REP-G-002', type: 'Bed Occupancy Data', date: '2024-07-15', status: 'Acknowledged'},
    { id: 'REP-G-003', type: 'Compliance Audit', date: '2024-06-20', status: 'Action Required'},
];


// Doctor Data
export const patientVitals = [
  { day: 'Day 1', bp_systolic: 145, bp_diastolic: 95, heart_rate: 88 },
  { day: 'Day 2', bp_systolic: 142, bp_diastolic: 92, heart_rate: 85 },
  { day: 'Day 3', bp_systolic: 138, bp_diastolic: 90, heart_rate: 82 },
  { day: 'Day 4', bp_systolic: 135, bp_diastolic: 88, heart_rate: 80 },
  { day: 'Day 5', bp_systolic: 130, bp_diastolic: 85, heart_rate: 78 },
];

export const priorityPatients = [
    {
        id: 'P4829',
        name: 'Rajesh Kumar',
        age: 58,
        risk: 'critical',
        condition: 'Cardiac Risk',
        lastVisit: '2h ago'
    },
    {
        id: 'P5621',
        name: 'Sanjay Kumar',
        age: 65,
        risk: 'critical',
        condition: 'Post-op Recovery',
        lastVisit: '1d ago'
    },
    {
        id: 'P3847',
        name: 'Priya Sharma',
        age: 42,
        risk: 'moderate',
        condition: 'Diabetes Type 2',
        lastVisit: '1d ago'
    }
];

export const todaysSchedule: {
  id: string;
  time: string;
  duration: string;
  patient: string;
  reason: string;
  status: 'upcoming' | 'in-progress' | 'completed';
  notes: string;
}[] = [
    {
        id: 'APT-D-02',
        time: '10:00 AM',
        duration: '45m',
        patient: 'Rahul Mehta',
        reason: 'New patient consultation',
        status: 'upcoming',
        notes: 'First visit, review complete medical history.'
    },
    {
        id: 'APT-D-04',
        time: '02:00 PM',
        duration: '1h',
        patient: 'Sanjay Kumar',
        reason: 'Emergency follow-up',
        status: 'upcoming',
        notes: 'Check post-operative recovery status.'
    },
    {
        id: 'APT-D-01',
        time: '09:00 AM',
        duration: '30m',
        patient: 'Anjali Verma',
        reason: 'Follow-up',
        status: 'upcoming',
        notes: 'Review medication effectiveness for hypertension.'
    },
    {
        id: 'APT-D-05',
        time: '03:00 PM',
        duration: '15m',
        patient: 'Rajesh Kumar',
        reason: 'Urgent Cardiac Follow-up',
        status: 'upcoming',
        notes: 'Follow-up from high-risk alert.'
    }
];

export type PatientHistory = {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  bloodType: string;
  allergies: string[];
  conditions: string[];
  consultations: {
    date: string;
    doctor: string;
    notes: string;
  }[];
};

export const patientHistoryData: PatientHistory[] = [
  {
    id: 'P4829',
    name: 'Rajesh Kumar',
    age: 58,
    gender: 'Male',
    bloodType: 'O+',
    allergies: ['Peanuts'],
    conditions: ['Hypertension', 'High Cholesterol'],
    consultations: [
      { date: '2024-07-29', doctor: 'Dr. Sharma', notes: 'Patient reports chest pain. ECG shows minor abnormalities. Prescribed new medication and scheduled for a stress test.' },
      { date: '2024-06-15', doctor: 'Dr. Sharma', notes: 'Routine check-up. Blood pressure slightly elevated at 145/95. Advised dietary changes.' },
      { date: '2024-03-10', doctor: 'Dr. Sharma', notes: 'Initial consultation for hypertension. Prescribed Lisinopril.' },
    ]
  },
   {
    id: 'P5621',
    name: 'Sanjay Kumar',
    age: 65,
    gender: 'Male',
    bloodType: 'A-',
    allergies: ['Sulfa Drugs'],
    conditions: ['Coronary Artery Disease'],
    consultations: [
      { date: '2024-07-28', doctor: 'Dr. Sharma', notes: 'Post-op checkup after angioplasty. Patient is recovering well. Vitals stable. Continue medication as prescribed.' },
      { date: '2024-07-20', doctor: 'Dr. Sharma', notes: 'Pre-op consultation for angioplasty. Explained procedure and risks.' },
    ]
  },
  {
    id: 'P3847',
    name: 'Anjali Verma',
    age: 42,
    gender: 'Female',
    bloodType: 'A+',
    allergies: [],
    conditions: ['Type 2 Diabetes'],
    consultations: [
      { date: '2024-07-28', doctor: 'Dr. Gupta', notes: 'Quarterly diabetes review. HbA1c levels are stable at 6.8%. Patient is managing diet well.' },
      { date: '2024-04-20', doctor: 'Dr. Gupta', notes: 'Adjusted Metformin dosage. Patient reports occasional fatigue.' },
    ]
  },
  {
    id: 'P7890',
    name: 'Rahul Mehta',
    age: 35,
    gender: 'Male',
    bloodType: 'B+',
    allergies: ['Penicillin'],
    conditions: ['Asthma'],
    consultations: [
      { date: '2024-07-26', doctor: 'Dr. Sharma', notes: 'Follow-up for asthma. Patient reports improved breathing with new inhaler. Continue as prescribed.' },
    ]
  }
];

export type LabReport = {
  id: string;
  testName: string;
  date: string;
  status: 'Normal' | 'Abnormal' | 'Pending';
  orderingDoctor: string;
  results: {
    component: string;
    value: string;
    unit: string;
    range: string;
  }[];
};

export const labReportsData: LabReport[] = [
    {
        id: 'LAB-001',
        testName: 'Complete Blood Count (CBC)',
        date: '2024-07-20',
        status: 'Normal',
        orderingDoctor: 'Dr. Gupta',
        results: [
            { component: 'Hemoglobin', value: '14.5', unit: 'g/dL', range: '13.5-17.5' },
            { component: 'WBC', value: '7.2', unit: 'x10^9/L', range: '4.5-11.0' },
            { component: 'Platelets', value: '250', unit: 'x10^9/L', range: '150-450' },
        ]
    },
    {
        id: 'LAB-002',
        testName: 'Lipid Profile',
        date: '2024-07-20',
        status: 'Abnormal',
        orderingDoctor: 'Dr. Sharma',
        results: [
            { component: 'Total Cholesterol', value: '240', unit: 'mg/dL', range: '200-239' },
            { component: 'LDL', value: '160', unit: 'mg/dL', range: '100-129' },
            { component: 'HDL', value: '45', unit: 'mg/dL', range: '40-60' },
        ]
    }
];


// Patient Data
export const healthGoals = [
  { name: 'Weight', current: 68, target: 65, unit: 'kg', progress: 60 },
  { name: 'Blood Pressure', current: 130, target: 120, unit: 'mmHg', progress: 75 },
  { name: 'Blood Glucose', current: 110, target: 100, unit: 'mg/dL', progress: 90 },
];

export const patientData = {
    age: 45,
    income: 400000,
    medicalHistory: ['hypertension'],
    location: 'Mumbai'
};

export const appointmentHistory: {
  id: string;
  date: string;
  time: string;
  doctor: string;
  specialty: string;
  status: 'Upcoming' | 'Completed' | 'Canceled';
}[] = [
  { id: 'APT-101', date: '2024-08-15', time: '10:00 AM', doctor: 'Dr. Sharma', specialty: 'Cardiologist', status: 'Upcoming' },
  { id: 'APT-102', date: '2024-07-20', time: '02:30 PM', doctor: 'Dr. Gupta', specialty: 'General Physician', status: 'Completed' },
  { id: 'APT-103', date: '2024-07-10', time: '09:00 AM', doctor: 'Dr. Verma', specialty: 'Dermatologist', status: 'Canceled' },
];

export type Medication = {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  instructions: string;
  daysRemaining: number;
  totalDays: number;
  reminderEnabled: boolean;
  date: string;
  doctor: string;
};

export const prescriptionData: { current: Medication[], past: Medication[] } = {
  current: [
    { id: 'MED-01', name: 'Lisinopril', dosage: '10mg', schedule: 'Morning', instructions: 'After food', daysRemaining: 12, totalDays: 30, reminderEnabled: false, date: '2024-07-20', doctor: 'Dr. Gupta' },
    { id: 'MED-02', name: 'Metformin', dosage: '500mg', schedule: 'Morning & Evening', instructions: 'After food', daysRemaining: 25, totalDays: 90, reminderEnabled: true, date: '2024-07-20', doctor: 'Dr. Gupta' },
    { id: 'MED-03', name: 'Atorvastatin', dosage: '20mg', schedule: 'Evening', instructions: 'Before sleep', daysRemaining: 5, totalDays: 30, reminderEnabled: false, date: '2024-07-20', doctor: 'Dr. Gupta' },
  ],
  past: [
    { id: 'MED-04', name: 'Amoxicillin', dosage: '500mg', schedule: 'Morning, Noon, Night', instructions: 'After food', daysRemaining: 0, totalDays: 7, reminderEnabled: false, date: '2024-05-10', doctor: 'Dr. Gupta' },
    { id: 'MED-05', name: 'Lisinopril', dosage: '5mg', schedule: 'Morning', instructions: 'After food', daysRemaining: 0, totalDays: 30, reminderEnabled: false, date: '2024-06-20', doctor: 'Dr. Gupta' },
  ]
};

export const insurancePlans = [
    { id: 'INS-01', name: 'HDFC Ergo Optima Restore', coverage: '₹10L', premium: 12000, minAge: 18, maxAge: 65, minIncome: 300000 },
    { id: 'INS-02', name: 'Star Health Comprehensive', coverage: '₹15L', premium: 18000, minAge: 25, maxAge: 60, minIncome: 500000 },
    { id: 'INS-03', name: 'ICICI Lombard Health AdvantEdge', coverage: '₹25L', premium: 25000, minAge: 30, maxAge: 55, minIncome: 700000 },
    { id: 'INS-04', name: 'Care Supreme Health Insurance', coverage: '₹5L', premium: 8000, minAge: 18, maxAge: 70, minIncome: 200000 },
];

export type Claim = {
  id: string;
  type: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  date: string;
};

export const initialClaimsData: Claim[] = [
    { id: 'CLAIM-001', type: 'Medical Compensation', amount: 5000, status: 'Approved', date: '2024-07-15' },
    { id: 'CLAIM-002', type: 'Vaccine Subsidy', amount: 400, status: 'Approved', date: '2024-07-18' },
    { id: 'CLAIM-003', type: 'Travel Reimbursement', amount: 1200, status: 'Rejected', date: '2024-07-20' },
];

export type FamilyMember = {
  id: string;
  name: string;
  relation: string;
  age: number;
  lastCheckup: string;
  criticalAlert: string | null;
  vitals: {
    heartRate: number;
    bloodPressure: string;
  };
  upcomingAppointments: {
    date: string;
    doctor: string;
  }[];
};

export const familyMembers: FamilyMember[] = [
  {
    id: 'FAM-01',
    name: 'Aarav Kumar',
    relation: 'Husband',
    age: 48,
    lastCheckup: '2024-06-15',
    criticalAlert: 'High Blood Pressure',
    vitals: { heartRate: 85, bloodPressure: '145/92' },
    upcomingAppointments: [
      { date: '2024-08-20', doctor: 'Dr. Sharma' }
    ]
  },
  {
    id: 'FAM-02',
    name: 'Meera Kumar',
    relation: 'Daughter',
    age: 16,
    lastCheckup: '2024-07-02',
    criticalAlert: null,
    vitals: { heartRate: 70, bloodPressure: '110/70' },
    upcomingAppointments: []
  },
    {
    id: 'FAM-03',
    name: 'Sunita Kumar',
    relation: 'Mother',
    age: 72,
    lastCheckup: '2024-05-10',
    criticalAlert: null,
    vitals: { heartRate: 78, bloodPressure: '130/85' },
    upcomingAppointments: [
        { date: '2024-08-18', doctor: 'Dr. Gupta' }
    ]
  }
];


// AI Agent Sidebar Data
export type AlertAction = {
  label: string;
  variant: ButtonProps['variant'];
};

export type Alert = {
  id: number;
  role: Role | 'All';
  urgency: 'critical' | 'warning' | 'suggestion' | 'info';
  title: string;
  description: string;
  confidence: number;
  timestamp: string;
  actions: AlertAction[];
  claimId?: string;
  details?: {
    reasoning: string;
    files: { name: string; type: 'claim' | 'transaction' | 'log'; id: string }[];
  }
};

export const aiAlerts: Alert[] = [
  {
    id: 4,
    role: 'Doctor',
    urgency: 'critical',
    title: 'High-Risk Patient Alert',
    description: 'Patient #4829: Blood markers suggest cardiac event risk within 72hrs.',
    confidence: 91,
    timestamp: '19:42:16',
    actions: [
      { label: 'Schedule Emergency Consult', variant: 'destructive' },
      { label: 'Enhanced Monitoring', variant: 'secondary' },
    ],
  },
    {
    id: 7,
    role: 'Doctor',
    urgency: 'suggestion',
    title: 'Diagnosis Suggestion',
    description: 'Patient symptoms align 89% with Type 2 Diabetes. Recommend HbA1c test.',
    confidence: 89,
    timestamp: '19:42:16',
    actions: [
      { label: 'Order Test', variant: 'default' },
      { label: 'Review Later', variant: 'secondary' },
    ],
  },
  {
    id: 1,
    role: 'Government Officer',
    urgency: 'critical',
    title: 'Fraud Pattern Detected',
    description: 'City Clinic, Pune shows a 340% spike in claims for "Advanced Allergy Testing".',
    confidence: 94,
    timestamp: '2 min ago',
    claimId: 'CLM-8737',
    actions: [
      { label: 'Block Transactions', variant: 'destructive' },
      { label: 'Manual Review', variant: 'secondary' },
    ],
     details: {
      reasoning: 'The AI detected a statistically significant anomaly in the billing patterns for "Advanced Allergy Testing" from City Clinic, Pune. This procedure is being claimed at a rate 4.5 standard deviations above the regional average. The patient diagnoses attached to these claims are consistently vague (e.g., "unspecified allergies", "rash"), which is a known indicator for upcoding or unnecessary procedures.',
      files: [
        { name: 'Claim CLM-8737', type: 'claim', id: 'CLM-8737' },
        { name: 'Transaction History (City Clinic)', type: 'transaction', id: 'T-CC-001' },
        { name: 'System Log - Anomaly Detection', type: 'log', id: 'L-AD-945' },
      ]
    }
  },
  {
    id: 2,
    role: 'Government Officer',
    urgency: 'warning',
    title: 'Duplicate Claims Identified',
    description: '23 duplicate patient claims for routine checkups across 4 facilities in the last 48hrs.',
    confidence: 87,
    timestamp: '15 min ago',
    claimId: 'CLM-8735',
    actions: [
      { label: 'Auto-Reject Duplicates', variant: 'destructive' },
      { label: 'Manual Review', variant: 'secondary' },
    ],
    details: {
      reasoning: 'The system has identified 23 claims with matching Patient IDs and Service Dates from different, but geographically close, hospitals. This pattern strongly suggests either systemic billing errors or coordinated fraudulent activity. The probability of this occurring naturally is less than 0.1%.',
      files: [
        { name: 'Duplicate Claims Batch #1138', type: 'log', id: 'L-DC-1138' },
        { name: 'Transaction Log - Batch #1138', type: 'transaction', id: 'T-DC-1138' },
      ]
    }
  },
    {
    id: 6,
    role: 'Government Officer',
    urgency: 'info',
    title: 'Policy Impact Analysis',
    description: 'Analysis complete for the proposed "Rural Healthcare Infrastructure" policy.',
    confidence: 99,
    timestamp: '1 hour ago',
    actions: [
      { label: 'View Report', variant: 'default' },
    ],
  },
  {
    id: 3,
    role: 'Hospital Admin',
    urgency: 'critical',
    title: 'Critical Stock Level',
    description: 'Surgical Gloves: 8% remaining. Predicted depletion in 2.3 days.',
    confidence: 96,
    timestamp: 'Just now',
    actions: [
      { label: 'Auto-Order Stock', variant: 'default' },
      { label: 'Defer Order', variant: 'secondary' },
    ],
  },
  {
    id: 5,
    role: 'Patient',
    urgency: 'suggestion',
    title: 'Eligible Scheme Found',
    description: "You qualify for 'Pradhan Mantri Jan Arogya Yojana' - Coverage up to ₹5L.",
    confidence: 97,
    timestamp: '1 day ago',
    actions: [
      { label: 'Apply Now', variant: 'default' },
      { label: 'View Details', variant: 'outline' },
    ],
  },
];


export const dynamicAiAlerts: Alert[] = [
  {
    id: 201,
    role: 'Government Officer',
    urgency: 'warning',
    title: 'Irregular Billing',
    description: 'Max Hospital, Delhi, has billed for 15+ post-op consultations for a single appendectomy.',
    confidence: 78,
    timestamp: 'Just now',
    actions: [{ label: 'Flag for Audit', variant: 'destructive' }, { label: 'Manual Review', variant: 'secondary' }],
    details: {
      reasoning: 'The number of follow-up consultations greatly exceeds the average of 2-3 for this procedure. This may indicate unbundling of services or unnecessary follow-ups to maximize billing.',
      files: [
        { name: 'Patient File #P-45612', type: 'claim', id: 'C-9981' },
        { name: 'Max Hospital Billing Log', type: 'transaction', id: 'T-MH-011' },
      ]
    }
  },
  {
    id: 202,
    role: 'Hospital Admin',
    urgency: 'info',
    title: 'Resource Optimization',
    description: 'Ventilator usage in ICU has dropped by 20%. Consider reallocating resources.',
    confidence: 85,
    timestamp: 'Just now',
    actions: [{ label: 'View Analytics', variant: 'default' }],
  },
  {
    id: 203,
    role: 'Doctor',
    urgency: 'critical',
    title: 'High-Risk Patient Alert',
    description: 'Patient #4829: Blood markers suggest cardiac event risk within 72hrs.',
    confidence: 91,
    timestamp: '19:33:23',
    actions: [{ label: 'Schedule Emergency Consult', variant: 'destructive' }, { label: 'Enhanced Monitoring', variant: 'secondary' }],
  },
   {
    id: 205,
    role: 'Doctor',
    urgency: 'suggestion',
    title: 'Diagnosis Suggestion',
    description: 'Patient symptoms align 89% with Type 2 Diabetes. Recommend HbA1c test.',
    confidence: 89,
    timestamp: '19:33:23',
    actions: [
      { label: 'Order Test', variant: 'default' },
      { label: 'Review Later', variant: 'secondary' },
    ],
  },
  {
    id: 204,
    role: 'Patient',
    urgency: 'info',
    title: 'Appointment Reminder',
    description: 'Your follow-up with Dr. Gupta is scheduled for tomorrow at 11:00 AM.',
    confidence: 100,
    timestamp: 'Just now',
    actions: [{ label: 'Confirm', variant: 'default' }, { label: 'Reschedule', variant: 'outline' }],
  },
  {
    id: 301,
    role: 'Government Officer',
    urgency: 'info',
    title: 'Report Submitted',
    description: 'Manipal Hospital, Bangalore has submitted their Q3 proof of stock report.',
    confidence: 100,
    timestamp: 'Just now',
    actions: [{ label: 'View Report', variant: 'default' }],
  }
];

export type AIAgent = {
  id: string;
  name: string;
  role: Role;
  description: string;
  status: 'Monitoring' | 'Action Taken' | 'Idle' | 'Error';
  latestAction: string;
};

export const aiAgentsData: AIAgent[] = [
    // Government Officer Agents
    { id: 'GOV-01', name: 'Fraud Detection Agent', role: 'Government Officer', description: 'Constantly monitors claims for fraudulent patterns, duplicates, and anomalies.', status: 'Monitoring', latestAction: 'Flagged CLM-8735 for high-risk manual review.' },
    { id: 'GOV-02', name: 'Compliance Monitoring Agent', role: 'Government Officer', description: 'Tracks hospital reporting deadlines and compliance with policies.', status: 'Action Taken', latestAction: 'Issued automated notice to Fortis Hospital for overdue report.' },
    { id: 'GOV-03', name: 'Policy Automation Agent', role: 'Government Officer', description: 'Suggests and applies policy adjustments based on system trends.', status: 'Idle', latestAction: 'No new policy adjustments needed.' },
    { id: 'GOV-04', name: 'Budget Management Agent', role: 'Government Officer', description: 'Monitors spending against allocated budgets and predicts overspending.', status: 'Monitoring', latestAction: 'Monitoring fund utilization for Q3.' },
    { id: 'GOV-05', name: 'Audit Intelligence Agent', role: 'Government Officer', description: 'Autonomously builds audit cases and generates preliminary reports.', status: 'Action Taken', latestAction: 'Compiled audit file for City Clinic, Pune.' },
    { id: 'GOV-06', name: 'Emergency Prediction Agent', role: 'Government Officer', description: 'Analyzes regional data to predict and flag potential health emergencies.', status: 'Monitoring', latestAction: 'Detected spike in flu-like symptoms in Pune district.' },

    // Hospital Admin Agents
    { id: 'HOS-01', name: 'Inventory Auto-Order Agent', role: 'Hospital Admin', description: 'Predicts usage and automates purchase orders to prevent stockouts.', status: 'Action Taken', latestAction: 'Auto-ordered 500 units of Surgical Gloves.' },
    { id: 'HOS-02', name: 'Bed Optimization Agent', role: 'Hospital Admin', description: 'Suggests patient transfers to optimize bed allocation.', status: 'Idle', latestAction: 'ICU capacity is stable at 85%.' },
    { id: 'HOS-03', name: 'Staff Scheduling Agent', role: 'Hospital Admin', description: 'Fills schedule gaps and manages leave requests based on staffing policies.', status: 'Action Taken', latestAction: 'Auto-approved annual leave for NUR-08.' },
    { id: 'HOS-04', name: 'Auto-Reporting Agent', role: 'Hospital Admin', description: 'Compiles and drafts reports for government submission.', status: 'Monitoring', latestAction: 'Monthly compliance report generated and is pending review.' },
    { id: 'HOS-05', name: 'Ambulance Dispatch Agent', role: 'Hospital Admin', description: 'Manages fleet status and auto-dispatches the nearest ambulance during emergencies.', status: 'Action Taken', latestAction: 'Dispatched Alpha-01 to emergency scene.' },
    { id: 'HOS-06', name: 'Billing Verification Agent', role: 'Hospital Admin', description: 'Checks newly created bills for inconsistencies or errors.', status: 'Monitoring', latestAction: 'No billing errors detected in the last hour.' },

    // Doctor Agents
    { id: 'DOC-01', name: 'Vitals Early Warning Agent', role: 'Doctor', description: 'Monitors patient vitals and flags deteriorating conditions.', status: 'Action Taken', latestAction: 'Alerted Dr. Sharma about Patient #4829\'s cardiac risk.' },
    { id: 'DOC-02', name: 'Diagnosis Suggestion Agent', role: 'Doctor', description: 'Provides differential diagnoses based on patient symptoms and history.', status: 'Idle', latestAction: 'Awaiting new patient data for analysis.' },
    { id: 'DOC-03', name: 'SOAP Note Scribe Agent', role: 'Doctor', description: 'Converts dictated consultation summaries into structured SOAP notes.', status: 'Monitoring', latestAction: 'Last note generated for patient P1123.' },
    { id: 'DOC-04', name: 'Imaging Pre-Analysis Agent', role: 'Doctor', description: 'Analyzes medical images to highlight potential areas of concern for the doctor.', status: 'Idle', latestAction: 'No new images uploaded for analysis.' },

    // Patient Agents
    { id: 'PAT-01', name: 'Patient Health Risk Agent', role: 'Patient', description: 'Predicts health risks based on vitals and suggests actions.', status: 'Monitoring', latestAction: 'Monitoring daily vitals for anomalies.' },
    { id: 'PAT-02', name: 'Medication Auto-Refill Agent', role: 'Patient', description: 'Automatically re-orders medication before it runs out.', status: 'Action Taken', latestAction: 'Scheduled auto-refill for Atorvastatin.' },
    { id: 'PAT-03', name: 'Scheme & Insurance Agent', role: 'Patient', description: 'Finds and helps apply for eligible health schemes and insurance.', status: 'Action Taken', latestAction: 'Found 1 new eligible government scheme.' },
    { id: 'PAT-04', name: 'Family Health Agent', role: 'Patient', description: 'Monitors the health data of linked family members.', status: 'Action Taken', latestAction: 'Alert generated for high blood pressure in family member Aarav Kumar.' },
];

      