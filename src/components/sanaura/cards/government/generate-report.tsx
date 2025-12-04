
'use client';

import { useState } from 'react';
import { Download, TrendingUp, DollarSign, ShieldCheck, FileText, Bot, AlertCircle, CheckCircle, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateAiReports, generateReportData, generatePrintableReportHTML } from '@/lib/reports';
import type { AiReport, ReportData, ReportType } from '@/lib/reports';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

type ReportCategory = 'systemStatus' | 'financial' | 'compliance';

const categoryMap: Record<ReportCategory, { icon: React.ReactNode, title: string, reportType: ReportType }> = {
    systemStatus: {
        icon: <TrendingUp className="w-5 h-5 text-blue-400" />,
        title: "Health System Status",
        reportType: 'hospital_performance'
    },
    financial: {
        icon: <DollarSign className="w-5 h-5 text-green-400" />,
        title: "Financial Activity",
        reportType: 'fraud_analysis'
    },
    compliance: {
        icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
        title: "Compliance & Policy",
        reportType: 'compliance_audit'
    }
};

export default function GenerateReport() {
  const { toast } = useToast();
  const [reports] = useState<Record<string, AiReport[]>>(generateAiReports());

  const handlePrint = (reportType: ReportType) => {
    const data = generateReportData(reportType);
    const html = generatePrintableReportHTML(data);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.print();
    }
    toast({
        title: "Report Ready for Printing",
        description: `Your "${data.title}" report is being generated.`,
    });
  };

  const renderReportCard = (report: AiReport, reportType: ReportType) => (
    <motion.div
        key={report.title}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border rounded-lg p-4 bg-secondary/50 flex flex-col justify-between"
    >
        <div>
            <div className='flex justify-between items-center'>
                <h4 className="font-semibold text-lg">{report.title}</h4>
                <span className="text-xs font-medium bg-background px-2 py-1 rounded-full">{report.period}</span>
            </div>
            
            <div className="my-4 grid grid-cols-3 gap-4">
                {report.summary.map(s => (
                    <div key={s.title}>
                        <p className="text-sm text-muted-foreground">{s.title}</p>
                        <p className="text-2xl font-bold">{s.value}</p>
                        {s.trend && <p className={cn("text-xs font-semibold", s.trend.startsWith('+') ? 'text-red-400' : 'text-green-400')}>{s.trend}</p>}
                    </div>
                ))}
            </div>
            
            <Separator />

            <div className="mt-4 p-3 rounded-md bg-background/50 space-y-2">
                <h5 className="font-semibold text-sm flex items-center gap-2"><Bot className="w-4 h-4 text-accent"/> AI Insight</h5>
                <p className="text-sm text-muted-foreground">{report.aiInsight}</p>
            </div>
        </div>

        <div className="mt-4">
             <div className="mt-4 p-3 rounded-md bg-green-900/20 border border-green-500/30 space-y-2">
                <h5 className="font-semibold text-sm flex items-center gap-2 text-green-300"><Lightbulb className="w-4 h-4"/> Recommended Action</h5>
                <p className="text-sm text-green-400/80">{report.recommendedAction}</p>
            </div>
            <Button className="w-full mt-4" variant="outline" onClick={() => handlePrint(reportType)}>
                <FileText className="mr-2 h-4 w-4"/> View & Print Detailed Report
            </Button>
        </div>
    </motion.div>
  );

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <Download className="w-5 h-5 text-primary" />
        AI-Generated Reports
      </h3>
      <Tabs defaultValue="systemStatus" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {Object.keys(reports).map(key => (
            <TabsTrigger key={key} value={key} className="gap-2">
              {categoryMap[key as ReportCategory].icon} {categoryMap[key as ReportCategory].title}
            </TabsTrigger>
          ))}
        </TabsList>
        {Object.entries(reports).map(([key, value]) => (
          <TabsContent key={key} value={key} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {value.map(report => renderReportCard(report, categoryMap[key as ReportCategory].reportType))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </DashboardCard>
  );
}

    