
'use server';

import { aiAssistedDiagnosis } from '@/ai/flows/ai-assisted-diagnosis';
import { smartSchemeMatcher, type SmartSchemeMatcherInput } from '@/ai/flows/smart-scheme-matcher';
import { predictResourceNeeds } from '@/ai/flows/predictive-resource-management';
import { comparePolicyImpacts, type PolicyComparisonInput } from '@/ai/flows/policy-comparison-flow';
import { generateSmartPrescription, type SmartPrescriptionInput } from '@/ai/flows/smart-prescription-flow';
import { medicalImageAnalyzer, type MedicalImageAnalysisInput } from '@/ai/flows/medical-image-analyzer';
import { symptomChecker, type SymptomCheckerInput } from '@/ai/flows/symptom-checker-flow';
import { generateDailyBriefing } from '@/ai/flows/daily-health-briefing';
import { generateDoctorsDailyBriefing } from '@/ai/flows/doctors-daily-briefing';
import { clinicalNoteScribe, type ClinicalNoteScribeInput } from '@/ai/flows/clinical-note-scribe';
import { generateAdminsDailyBriefing } from '@/ai/flows/admins-daily-briefing';
import { parseScheduleRequest } from '@/ai/flows/schedule-parser-flow';
import { generateGovernmentDailyBriefing } from '@/ai/flows/government-daily-briefing';
import { claims } from '@/lib/data';
import { patientData, inventory, patientLoadForecast, recentUsagePatterns, bedOccupancy, staffSchedule } from './data';
import type { AiAssistedDiagnosisInput } from '@/ai/schemas/ai-assisted-diagnosis';
import type { DailyHealthBriefingInput } from '@/ai/schemas/daily-health-briefing';
import type { DoctorsDailyBriefingInput } from '@/ai/schemas/doctors-daily-briefing';
import type { ScheduleParserInput } from '@/ai/schemas/schedule-parser';


export async function getAiAssistedDiagnosis(input: AiAssistedDiagnosisInput) {
  return await aiAssistedDiagnosis(input);
}

export async function getSmartSchemeMatcher(input: SmartSchemeMatcherInput) {
  return await smartSchemeMatcher(input);
}

export async function getPredictiveResourceNeeds() {
  const currentStockLevels = inventory.reduce((acc, item) => {
    acc[item.name] = item.current;
    return acc;
  }, {} as Record<string, number>);

  return await predictResourceNeeds({
    currentStockLevels,
    patientLoadForecast,
    recentUsagePatterns,
  });
}

export async function getPolicyComparison(input: PolicyComparisonInput) {
    return await comparePolicyImpacts(input);
}

export async function getSmartPrescription(input: SmartPrescriptionInput) {
  return await generateSmartPrescription(input);
}

export async function getMedicalImageAnalysis(input: MedicalImageAnalysisInput) {
    return await medicalImageAnalyzer(input);
}

export async function getSymptomAnalysis(input: SymptomCheckerInput) {
    return await symptomChecker(input);
}

export async function getDailyHealthBriefing(input: DailyHealthBriefingInput) {
    return await generateDailyBriefing(input);
}

export async function getDoctorsDailyBriefing(input: DoctorsDailyBriefingInput) {
    return await generateDoctorsDailyBriefing(input);
}

export async function getClinicalNote(input: ClinicalNoteScribeInput) {
    return await clinicalNoteScribe(input);
}

export async function getAdminsDailyBriefing(pendingLeaveRequestsCount: number) {
    const surgicalGloves = inventory.find(i => i.name === 'Surgical Gloves');
    const glovesStockInfo = surgicalGloves ? `${surgicalGloves.current} units` : 'stock data unavailable';
    
    const operationalData = `Bed Occupancy: General Ward at ${Math.round(bedOccupancy[0].occupied/bedOccupancy[0].total*100)}%, ICU at ${Math.round(bedOccupancy[1].occupied/bedOccupancy[1].total*100)}%. Critical Inventory: Surgical Gloves at ${glovesStockInfo}.`;
    const todaysEvents = "Major organ transplant surgery at 2 PM; Health ministry inspection at 11 AM";
    const pendingTasks = `Approve pending staff leave requests.`;

    const briefing = await generateAdminsDailyBriefing({
        operationalData,
        todaysEvents,
        pendingTasks: pendingTasks + (pendingLeaveRequestsCount > 0 ? ` (${pendingLeaveRequestsCount} pending)` : ''),
    });

    // Post-process to add actionable item names
    const enrichedAlerts = briefing.operationalAlerts.map(alertText => {
        let itemName: string | null = null;
        if (alertText.toLowerCase().includes('surgical gloves')) {
            itemName = 'Surgical Gloves';
        }
        return { text: alertText, item: itemName };
    });

    return { ...briefing, operationalAlerts: enrichedAlerts };
}

export async function getParsedSchedule(input: ScheduleParserInput) {
    return await parseScheduleRequest(input);
}

export async function getGovernmentDailyBriefing() {
  const highRiskClaims = claims
    .filter(c => c.trustScore < 40)
    .map(c => `Claim ID ${c.id} from ${c.hospital} for ₹${c.amount.toLocaleString()} (Reason: ${c.aiReason})`)
    .join('; ');
  
  const policyUpdates = "Quarterly compliance report for Maharashtra state due by EOD. New policy analysis on 'Subsidized Cancer Treatment' is ready for review.";
  const priorityTasks = "Review 5 high-value transactions flagged for manual audit.";

  const briefing = await generateGovernmentDailyBriefing({
    highRiskClaims,
    policyUpdates,
    priorityTasks,
  });

  return briefing;
}
