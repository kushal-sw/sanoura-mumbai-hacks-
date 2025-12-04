
'use client';

import { useState } from 'react';
import { BookUp, Download, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { governmentReports as initialReports, type GovernmentReport, type ReportType } from '@/lib/data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { generateReportData, type ReportData, generatePrintableReportHTML } from '@/lib/reports';

const reportTypeMapping: Record<string, ReportType> = {
  'Proof of Stock': 'inventory_summary',
  'Bed Occupancy Data': 'bed_occupancy',
  'Compliance Audit': 'compliance_audit',
};


export default function GovernmentReporting() {
  const { toast } = useToast();
  const [reports, setReports] = useState<GovernmentReport[]>(initialReports);
  const [reportType, setReportType] = useState('');
  const [selectedReportData, setSelectedReportData] = useState<ReportData | null>(null);

  const handleSubmitReport = () => {
    if (!reportType) {
        toast({
            variant: 'destructive',
            title: 'No Report Type Selected',
            description: 'Please select a report type to submit.',
        });
        return;
    }

    const newReport: GovernmentReport = {
        id: `REP-G-${Math.floor(Math.random() * 900) + 100}`,
        type: reportType,
        date: new Date().toISOString().split('T')[0],
        status: 'Submitted',
    };

    setReports(prev => [newReport, ...prev]);
    toast({
      title: '✅ Report Submitted',
      description: `Your "${reportType}" report has been sent for review.`,
    });
    setReportType('');
  };

  const handleViewReport = (reportType: string) => {
    const mappedType = reportTypeMapping[reportType];
    if (mappedType) {
      const generated = generateReportData(mappedType);
      setSelectedReportData(generated);
    } else {
        toast({ variant: 'destructive', title: 'Preview not available for this report type.'})
        setSelectedReportData(null);
    }
  }

  const handleDownloadDetailedReport = () => {
    if (!selectedReportData) return;

    const reportHtml = generatePrintableReportHTML(selectedReportData);
    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
      printWindow.document.write(reportHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
     toast({
        title: 'Report Ready for Printing',
        description: `Your detailed report is being generated.`,
    });
  }
  
  const getStatusBadge = (status: GovernmentReport['status']) => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Acknowledged':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Action Required':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    }
  };

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <BookUp className="w-5 h-5 text-primary" />
        Government Reporting
      </h3>
      
      <div className="p-4 rounded-md bg-secondary/50 border space-y-3">
         <h4 className="font-semibold">Submit New Report</h4>
         <div className="grid grid-cols-3 gap-2">
            <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="col-span-2">
                    <SelectValue placeholder="Select report type..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Proof of Stock">Proof of Stock</SelectItem>
                    <SelectItem value="Bed Occupancy Data">Bed Occupancy Data</SelectItem>
                    <SelectItem value="Compliance Audit">Compliance Audit</SelectItem>
                </SelectContent>
            </Select>
            <Button onClick={handleSubmitReport} className="w-full">
                Submit
            </Button>
        </div>
      </div>

      <div className="mt-6">
        <h4 className="font-semibold mb-2">Submission History</h4>
        <Dialog>
            <ScrollArea className="h-80 border rounded-md">
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Report ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                <AnimatePresence>
                    {reports.map((report) => (
                    <motion.tr
                        key={report.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <TableCell className="font-mono text-xs">{report.id}</TableCell>
                        <TableCell className="font-medium">{report.type}</TableCell>
                        <TableCell>{report.date}</TableCell>
                        <TableCell>
                        <Badge variant="outline" className={cn('font-semibold', getStatusBadge(report.status))}>
                            {report.status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => handleViewReport(report.type)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View
                            </Button>
                          </DialogTrigger>
                        </TableCell>
                    </motion.tr>
                    ))}
                </AnimatePresence>
                </TableBody>
            </Table>
            </ScrollArea>
             <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Report Preview: {selectedReportData?.title}</DialogTitle>
                <DialogDescription>
                  This is a preview of the submitted report data.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                <ScrollArea className="h-96 border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {selectedReportData?.headers.map(header => <TableHead key={header}>{header}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedReportData?.data.map((row, rowIndex) => (
                        <TableRow key={rowIndex}>
                          {selectedReportData.headers.map((header) => (
                            <TableCell key={`${header}-${rowIndex}`}>{row[header] || ''}</TableCell>
                           ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Close</Button>
                </DialogClose>
                <Button onClick={handleDownloadDetailedReport}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Detailed Report
                </Button>
              </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>
    </DashboardCard>
  );
}
