
import { claims, budgetForecast, hospitalRankings, bedOccupancy, inventory, staffSchedule, hospitalPatients, hospitalBills, complianceViolationsData } from './data';
import type { ReportType, Vendor, HospitalBill, HospitalPatient, Hospital } from './data';

export type ReportData = { title: string, headers: string[]; data: Record<string, any>[] };

// New type for AI-powered reports
export type AiReport = {
  title: string;
  period: 'Daily' | 'Weekly' | 'Monthly';
  summary: {
    title: string;
    value: string;
    trend?: string;
  }[];
  aiInsight: string;
  recommendedAction: string;
  data?: any; // Raw data for detailed view
};

export function generateAiReports(): Record<string, AiReport[]> {
  return {
    systemStatus: [
      {
        title: "Daily Health System Snapshot",
        period: "Daily",
        summary: [
          { title: "Patients Served", value: "1,802", trend: "+5%" },
          { title: "ICU Occupancy", value: "88%", trend: "-2%" },
          { title: "Emergency Cases", value: "212", trend: "+12%" },
        ],
        aiInsight: "A significant spike in emergency cases was noted in the last 24 hours, primarily in the Northern district. ICU bed capacity remains stable, but continued monitoring is advised.",
        recommendedAction: "Review district-level emergency case data to identify potential local outbreaks or events.",
      },
      {
        title: "Weekly Disease Trend Report",
        period: "Weekly",
        summary: [
            { title: "Dominant Strain", value: "Influenza B" },
            { title: "New Cases", value: "4,512", trend: "+15%" },
            { title: "High-Risk Areas", value: "3 Districts" }
        ],
        aiInsight: "Influenza B cases have risen by 15% this week, concentrated in urban areas. AI models predict a peak within the next 5-7 days. Current resource allocation appears sufficient.",
        recommendedAction: "Issue a public health advisory regarding Influenza B symptoms and preventive measures. Ensure hospitals in high-risk districts have adequate testing kits."
      }
    ],
    financial: [
      {
        title: "Weekly Financial Summary",
        period: "Weekly",
        summary: [
          { title: "Budget Utilized", value: "₹2.1Cr", trend: "+3%" },
          { title: "Claims Approved", value: "1,245" },
          { title: "High-Risk Flags", value: "48", trend: "+8%" },
        ],
        aiInsight: "AI audit engine flagged an 8% increase in high-risk financial transactions, concentrated in claims related to elective surgeries from Tier-2 cities. This pattern requires investigation.",
        recommendedAction: "Initiate a focused audit on elective surgery claims from hospitals in Pune, Lucknow, and Jaipur.",
      },
      {
        title: "Monthly Budget Utilization",
        period: "Monthly",
        summary: [
          { title: "Total Disbursed", value: "₹8.9Cr" },
          { title: "Fraud Prevented", value: "₹1.2Cr" },
          { title: "Budget Variance", value: "+4.5%" }
        ],
        aiInsight: "Overall budget utilization is within acceptable parameters. AI-driven fraud prevention has saved an estimated ₹1.2Cr this month, primarily by blocking duplicate claims and upcoding.",
        recommendedAction: "Review the 'Fraud Prevented' breakdown and apply learnings to refine automated financial policies for the next quarter."
      }
    ],
    compliance: [
        {
            title: "Monthly Compliance Overview",
            period: "Monthly",
            summary: [
                { title: "Violations Detected", value: "15", trend: "-10%" },
                { title: "Hospitals Penalized", value: "3" },
                { title: "Open Issues", value: "7" }
            ],
            aiInsight: "Overall compliance has improved this month. However, 2 hospitals show repeated non-compliance in biomedical waste disposal, posing a significant environmental and health risk.",
            recommendedAction: "Escalate the biomedical waste issue for the two non-compliant hospitals to the regional enforcement director."
        },
        {
            title: "Policy Enforcement Report",
            period: "Weekly",
            summary: [
                { title: "Notices Sent", value: "5" },
                { title: "Auto-Escalations", value: "2" },
                { title: "Deadlines Missed", value: "3" }
            ],
            aiInsight: "AI automatically sent 5 notices for reporting failures this week. Two issues were auto-escalated due to non-response, indicating potential systemic problems at the flagged hospitals.",
            recommendedAction: "Review the two auto-escalated compliance cases and consider initiating a full audit."
        }
    ]
  };
}


export function generateReportData(reportType: ReportType): ReportData {
  switch (reportType) {
    case 'fraud_analysis':
      return {
        title: 'Fraud Analysis',
        headers: ['Claim ID', 'Timestamp', 'Patient ID', 'Hospital', 'Amount', 'AI Trust Score', 'Status'],
        data: claims.map(c => ({
          'Claim ID': c.id,
          'Timestamp': c.timestamp,
          'Patient ID': c.patientId,
          'Hospital': c.hospital,
          'Amount': c.amount,
          'AI Trust Score': c.trustScore,
          'Status': c.trustScore < 50 ? 'Flagged' : 'Approved'
        })),
      };
    case 'budget_utilization':
      return {
        title: 'Budget Utilization',
        headers: ['Category', 'Budget (Cr)', 'Allocated (Cr)', 'Variance (Cr)'],
        data: budgetForecast.map(b => ({
          'Category': b.name,
          'Budget (Cr)': b.budget,
          'Allocated (Cr)': b.allocated,
          'Variance (Cr)': b.variance
        })),
      };
    case 'hospital_performance':
       return {
        title: 'Hospital Performance & Risk Rankings',
        headers: ['Rank', 'Name', 'Location', 'Rating', 'Risk Score', 'Avg. Claim (₹)'],
        data: hospitalRankings.map(h => ({
          'Rank': h.rank,
          'Name': h.name,
          'Location': h.location,
          'Rating': h.rating,
          'Risk Score': h.riskScore,
          'Avg. Claim (₹)': h.avgClaim.toLocaleString(),
        })),
      };
    case 'compliance_audit':
        return {
            title: 'Detailed Compliance Audit',
            headers: ['Timestamp', 'Hospital', 'Violation', 'Severity', 'AI Reasoning'],
            data: complianceViolationsData.map(v => ({
                'Timestamp': v.timestamp,
                'Hospital': v.hospital,
                'Violation': v.violation,
                'Severity': v.severity,
                'AI Reasoning': v.aiReasoning,
            }))
        }
    default:
      return { title: 'Unknown Report', headers: [], data: [] };
  }
}

export function downloadCSV(data: any[], headers: string[], filename: string) {
  const csvRows = [];
  // Add headers
  csvRows.push(headers.join(','));

  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const escaped = ('' + (row[header] !== undefined ? row[header] : '')).replace(/"/g, '\\"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}


export function generatePrintableReportHTML(reportData: ReportData): string {
    return `
      <html>
        <head>
          <title>${reportData.title}</title>
          <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
          <style>
            body { font-family: "Inter", sans-serif; padding: 20px; color: #333; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
            .header h1 { font-size: 24px; margin: 0; color: #111; }
            .header .details { text-align: right; font-size: 14px; color: #555; }
            h2 { font-size: 20px; color: #222; margin: 25px 0 15px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f9f9f9; font-weight: 600; }
            tr:nth-child(even) { background-color: #f2f2f2; }
            .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #555; display: flex; justify-content: space-between; }
            .signature-box { margin-top: 10px; border-top: 1px solid #333; padding-top: 5px; width: 250px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>Sanaura Platform</h1>
              <p>Official System-Generated Report</p>
            </div>
            <div class="details">
              <strong>Report Title:</strong> ${reportData.title}<br>
              <strong>Date Generated:</strong> ${new Date().toLocaleDateString()}
            </div>
          </div>
          
          <h2>Report Data</h2>
          <table>
            <thead>
              <tr>
                ${reportData.headers.map(h => `<th>${h}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${reportData.data.map(row => `
                <tr>
                  ${reportData.headers.map(header => `<td>${row[header] !== undefined ? row[header] : ''}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <div>
              <p>-- End of Report --</p>
            </div>
            <div>
              <div class="signature-box">
                Signature (Authorized Officer)
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
}

export function generateHospitalReportHTML(hospital: Hospital): string {
    const justification = `Ranked #${hospital.rank} due to a combination of high patient satisfaction (Rating: ${hospital.rating}/5), strong affordability (Score: ${hospital.affordability}/10), and a low AI fraud risk score (${hospital.riskScore}). The hospital maintains an excellent staff-to-patient ratio of ${hospital.staffRatio}, contributing to quality care.`;

    const chartData = [
      { name: 'Rating', value: hospital.rating, max: 5 },
      { name: 'Affordability', value: hospital.affordability, max: 10 },
      { name: 'Cleanliness', value: hospital.cleanliness, max: 10 },
    ];

    const chartBars = chartData.map(item => {
        const percentage = (item.value / item.max) * 100;
        return `
            <div class="chart-item">
                <div class="chart-label">${item.name}</div>
                <div class="chart-bar-container">
                    <div class="chart-bar" style="width: ${percentage}%;">
                        <span>${item.value} / ${item.max}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    return `
      <html>
        <head>
          <title>Comprehensive Report: ${hospital.name}</title>
          <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
          <style>
            body { font-family: "Inter", sans-serif; padding: 30px; color: #333; background-color: #f9fafb; }
            .report-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 15px rgba(0, 0, 0, 0.05); font-size: 16px; line-height: 24px; background-color: white; border-radius: 8px; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
            .header h1 { font-size: 26px; margin: 0; color: #111; }
            h2 { font-size: 20px; color: #222; margin: 30px 0 15px 0; border-bottom: 1px solid #eee; padding-bottom: 8px;}
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .grid-item { background: #f9f9f9; padding: 15px; border-radius: 6px; }
            .grid-item p { margin: 0; }
            .grid-item .label { font-size: 14px; color: #555; }
            .grid-item .value { font-size: 24px; font-weight: bold; }
            .justification { margin-top: 20px; padding: 15px; background-color: #eef2ff; border-left: 4px solid #4f46e5; color: #3730a3; font-style: italic; }
            .chart-container { margin-top: 20px; }
            .chart-item { margin-bottom: 12px; }
            .chart-label { font-size: 14px; font-weight: 500; margin-bottom: 4px; }
            .chart-bar-container { width: 100%; background: #e5e7eb; border-radius: 4px; }
            .chart-bar { background: linear-gradient(to right, #6366f1, #818cf8); height: 24px; border-radius: 4px; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; color: white; font-size: 12px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="report-box">
            <div class="header">
              <div>
                <h1>Sanaura Analytics</h1>
                <p>Hospital Performance Report</p>
              </div>
              <div style="text-align: right;">
                <strong>${hospital.name}</strong><br>
                ${hospital.location}<br>
                Date: ${new Date().toLocaleDateString()}
              </div>
            </div>
            
            <h2>Overall Score: Rank #${hospital.rank}</h2>
            <div class="grid">
              <div class="grid-item"><p class="label">Overall Rating</p><p class="value">${hospital.rating} / 5.0</p></div>
              <div class="grid-item"><p class="label">AI Fraud Risk Score</p><p class="value" style="color: ${hospital.riskScore > 12 ? '#ef4444' : '#10b981'};">${hospital.riskScore}</p></div>
              <div class="grid-item"><p class="label">Total Claims (1yr)</p><p class="value">${hospital.totalClaims.toLocaleString()}</p></div>
              <div class="grid-item"><p class="label">Avg. Claim Amount</p><p class="value">₹${hospital.avgClaim.toLocaleString()}</p></div>
            </div>

            <h2>Performance Metrics</h2>
            <div class="chart-container">
              ${chartBars}
            </div>

            <h2>Report Justification</h2>
            <div class="justification">
              <p>${justification}</p>
            </div>

          </div>
        </body>
      </html>
    `;
}


export function generatePurchaseOrderHTML(vendor: Vendor, order: Vendor['orderHistory'][0]): string {
  const totalAmount = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  return `
    <html>
      <head>
        <title>Purchase Order: ${order.orderId}</title>
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
        <style>
          body { font-family: "Inter", sans-serif; padding: 30px; color: #333; }
          .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); font-size: 16px; line-height: 24px; }
          .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
          .header .hospital-details { font-weight: bold; }
          .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px;}
          .vendor-details, .po-details { font-size: 14px; }
          h2 { font-size: 22px; margin: 0 0 10px; color: #111; }
          table { width: 100%; border-collapse: collapse; font-size: 14px; }
          thead th { background: #f2f2f2; text-align: left; padding: 8px; border-bottom: 2px solid #ddd; }
          tbody td { padding: 8px; border-bottom: 1px solid #eee; }
          .total-section { text-align: right; margin-top: 30px; }
          .total-section .total { font-size: 20px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <div class="hospital-details">
              <h2>Manipal Hospital, Bangalore</h2>
              <p>Purchase Order</p>
            </div>
            <div class="po-details" style="text-align: right;">
              <strong>PO Number:</strong> ${order.orderId}<br>
              <strong>Date:</strong> ${order.date}
            </div>
          </div>
          <div class="details-grid">
             <div class="vendor-details">
                <strong>Vendor:</strong><br>
                ${vendor.name}<br>
                ${vendor.contactPerson}<br>
                ${vendor.contactEmail}
              </div>
          </div>
          
          <h2>Order Summary</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity.toLocaleString()}</td>
                  <td>₹${item.price.toLocaleString()}</td>
                  <td>₹${(item.quantity * item.price).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total-section">
            <p class="total">Grand Total: ₹${totalAmount.toLocaleString()}</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function generateBillHTML(bill: HospitalBill, patient: HospitalPatient): string {
  const insurancePaid = bill.insuranceCoverage && bill.status === 'Paid' ? (bill.amount * bill.insuranceCoverage) / 100 : 0;
  const patientPaid = bill.amount - insurancePaid;

  const getStatusStyle = (status: HospitalBill['status']) => {
    switch (status) {
      case 'Paid': return 'color: #22c55e;'; // green-500
      case 'Overdue': return 'color: #ef4444;'; // red-500
      case 'Pending': return 'color: #f97316;'; // orange-500
      default: return '';
    }
  };
  
  return `
    <html>
      <head>
        <title>Invoice: ${bill.id}</title>
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
        <style>
          body { font-family: "Inter", sans-serif; padding: 30px; color: #333; }
          .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); font-size: 16px; line-height: 24px; }
          .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
          .header .hospital-details { font-weight: bold; }
          .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px;}
          .patient-details, .bill-details { font-size: 14px; }
          .bill-details .status { font-weight: bold; }
          h2 { font-size: 22px; margin: 0 0 10px; color: #111; }
          table { width: 100%; border-collapse: collapse; font-size: 14px; }
          thead th { background: #f2f2f2; text-align: left; padding: 8px; border-bottom: 2px solid #ddd; }
          tbody td { padding: 8px; border-bottom: 1px solid #eee; }
          .summary-section { text-align: right; margin-top: 30px; }
          .summary-section table { width: auto; margin-left: auto; }
          .summary-section .total { font-size: 20px; font-weight: bold; }
          .footer { margin-top: 30px; text-align: center; font-size: 14px; color: #777; }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <div class="hospital-details">
              <h2>Manipal Hospital, Bangalore</h2>
              <p>Patient Invoice</p>
            </div>
            <div class="bill-details" style="text-align: right;">
              <strong>Invoice #:</strong> ${bill.id}<br>
              <strong>Date:</strong> ${bill.date}<br>
              <strong class="status" style="${getStatusStyle(bill.status)}">Status: ${bill.status}</strong>
            </div>
          </div>
          <div class="details-grid">
             <div class="patient-details">
                <strong>Bill To:</strong><br>
                ${patient.name}<br>
                Patient ID: ${patient.id}<br>
                ${patient.age} years / ${patient.gender}
              </div>
          </div>
          
          <h2>Invoice Summary</h2>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Hospital Charges (Room, Services, etc.)</td>
                <td style="text-align: right;">₹${(bill.amount * 0.6).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Medication & Consumables</td>
                <td style="text-align: right;">₹${(bill.amount * 0.25).toLocaleString()}</td>
              </tr>
              <tr>
                <td>Doctor's Consultation & Procedure Fees</td>
                <td style="text-align: right;">₹${(bill.amount * 0.15).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div class="summary-section">
            <table>
              <tr>
                <td>Subtotal:</td>
                <td style="text-align: right;">₹${bill.amount.toLocaleString()}</td>
              </tr>
              ${bill.status === 'Paid' && insurancePaid > 0 ? `
              <tr>
                <td>Insurance Paid (${bill.insuranceCoverage}%):</td>
                <td style="text-align: right;">- ₹${insurancePaid.toLocaleString()}</td>
              </tr>
              <tr class="total">
                <td>Patient Paid (${bill.paymentMethod}):</td>
                <td style="text-align: right;">₹${patientPaid.toLocaleString()}</td>
              </tr>
              ` : `
              <tr class="total">
                <td>Total Amount Due:</td>
                <td style="text-align: right;">₹${bill.amount.toLocaleString()}</td>
              </tr>
              `}
            </table>
          </div>

          ${bill.status === 'Paid' ? '<div class="footer"><p>Thank you for your payment!</p></div>' : ''}

        </div>
      </body>
    </html>
  `;
}

    
