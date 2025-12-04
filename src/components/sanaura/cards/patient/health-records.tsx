'use client';
import { useState } from 'react';
import { FileText, Stethoscope, Beaker, Download } from 'lucide-react';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { prescriptionData, labReportsData, type Medication, type LabReport } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

type RecordItem = (Medication & { type: 'Prescription' }) | (LabReport & { type: 'Lab Report' });

export default function HealthRecords() {
  const { toast } = useToast();
  const allRecords: RecordItem[] = [
    ...prescriptionData.past.map(p => ({ ...p, type: 'Prescription' as const })),
    ...labReportsData.map(l => ({ ...l, type: 'Lab Report' as const })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleDownload = (recordName: string) => {
    toast({
        title: 'Download Started',
        description: `Your record "${recordName}" is being prepared for download.`,
    });
  }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-primary" />
        Health Records
      </h3>
      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Records</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="labs">Lab Reports</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <RecordList records={allRecords} onDownload={handleDownload} />
        </TabsContent>
        <TabsContent value="prescriptions" className="mt-4">
          <RecordList records={allRecords.filter(r => r.type === 'Prescription')} onDownload={handleDownload} />
        </TabsContent>
        <TabsContent value="labs" className="mt-4">
          <RecordList records={allRecords.filter(r => r.type === 'Lab Report')} onDownload={handleDownload} />
        </TabsContent>
      </Tabs>
    </DashboardCard>
  );
}

function RecordList({ records, onDownload }: { records: RecordItem[], onDownload: (name: string) => void }) {
  return (
    <ScrollArea className="h-[500px]">
      <div className="space-y-3 pr-4">
        {records.map((record) => (
          <Dialog key={record.id}>
            <DialogTrigger asChild>
                <button className="w-full text-left p-4 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                        {record.type === 'Prescription' ? <Stethoscope className="w-5 h-5 text-purple-400" /> : <Beaker className="w-5 h-5 text-sky-400" />}
                        <div>
                            <p className="font-semibold">{record.type === 'Prescription' ? record.name : record.testName}</p>
                            <p className="text-xs text-muted-foreground">
                                {record.type} • {new Date(record.date).toLocaleDateString()}
                            </p>
                        </div>
                        </div>
                        <Badge variant="outline">{record.type === 'Prescription' ? record.doctor : record.status}</Badge>
                    </div>
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                 <DialogHeader>
                    <DialogTitle>{record.type === 'Prescription' ? `Prescription: ${record.name}` : `Lab Report: ${record.testName}`}</DialogTitle>
                    <DialogDescription>
                        Record from {new Date(record.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </DialogDescription>
                </DialogHeader>
                <Separator />

                {record.type === 'Prescription' && (
                    <div className="space-y-3 py-2">
                        <p><strong>Doctor:</strong> {record.doctor}</p>
                        <p><strong>Dosage:</strong> {record.dosage}</p>
                        <p><strong>Schedule:</strong> {record.schedule}</p>
                        <p><strong>Instructions:</strong> {record.instructions}</p>
                        <p><strong>Duration:</strong> {record.totalDays} days</p>
                    </div>
                )}
                
                {record.type === 'Lab Report' && (
                     <div className="space-y-3 py-2">
                        <div className="flex items-center gap-2">
                            <strong>Status:</strong> <Badge variant={record.status === 'Normal' ? 'secondary' : 'destructive'}>{record.status}</Badge>
                        </div>
                         <p><strong>Ordering Physician:</strong> {record.orderingDoctor}</p>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Component</TableHead>
                                <TableHead>Result</TableHead>
                                <TableHead>Reference Range</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {record.results.map(res => (
                                    <TableRow key={res.component}>
                                        <TableCell className="font-medium">{res.component}</TableCell>
                                        <TableCell>{res.value} {res.unit}</TableCell>
                                        <TableCell>{res.range}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                     </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={() => onDownload(record.type === 'Prescription' ? record.name : record.testName)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                    </Button>
                </DialogFooter>
            </DialogContent>
          </Dialog>
        ))}
        {records.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
                <p>No records found for this category.</p>
            </div>
        )}
      </div>
    </ScrollArea>
  );
}