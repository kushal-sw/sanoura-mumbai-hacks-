
'use client';
import { useState, useMemo } from 'react';
import { Activity, Search, User, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { patientHistoryData } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

type PatientHistory = typeof patientHistoryData[0];

export default function PatientTimeline() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientHistory>(patientHistoryData[0]);

  const filteredPatients = useMemo(() =>
    patientHistoryData.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase())
    ), [searchTerm]);

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Patient Consultation Timeline
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
        {/* Patient List */}
        <div className="md:col-span-1 flex flex-col border-r-0 md:border-r md:pr-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-2">
              {filteredPatients.map(patient => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${selectedPatient.id === patient.id ? 'bg-primary/10' : 'hover:bg-secondary/50'}`}
                >
                  <p className="font-semibold">{patient.name}</p>
                  <p className="text-sm text-muted-foreground">{patient.id} • {patient.age}y</p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Patient Details & Timeline */}
        <div className="md:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPatient.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full flex flex-col"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xl font-bold">{selectedPatient.name}</h4>
                    <p className="text-muted-foreground">{selectedPatient.age}y {selectedPatient.gender} • {selectedPatient.bloodType}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">Allergies: {selectedPatient.allergies.join(', ') || 'None'}</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                   {selectedPatient.conditions.map(c => <Badge key={c} variant="secondary">{c}</Badge>)}
                </div>
              </div>

              <Separator className="my-4" />
              
              <h5 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Consultation History
              </h5>
              <ScrollArea className="flex-1">
                <div className="space-y-4 pr-2">
                  {selectedPatient.consultations.map((item, index) => (
                    <motion.div 
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="relative pl-6"
                    >
                      <div className="absolute left-0 top-1 w-2 h-2 rounded-full bg-primary mt-1" />
                      <div className="absolute left-[3px] top-4 h-full w-0.5 bg-border" />
                      
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-semibold">{item.date}</p>
                        <p className="text-xs text-muted-foreground">{item.doctor}</p>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 bg-secondary/30 p-3 rounded-md">{item.notes}</p>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}
