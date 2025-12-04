
'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FilePenLine, Loader2, Pill, FlaskConical, ClipboardList, Printer, Search, Edit, Save, Trash2, PlusCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { getSmartPrescription } from '@/lib/actions';
import { SmartPrescriptionOutputSchema, type SmartPrescriptionOutput } from '@/ai/schemas/smart-prescription';
import { Separator } from '@/components/ui/separator';
import { SanauraLogo } from '../../icons';
import { useToast } from '@/hooks/use-toast';
import { patientHistoryData, type PatientHistory, prescriptionData } from '@/lib/data';

const patientSearchFormSchema = z.object({
  patientDetails: z.string().min(1, 'Please select a patient.'),
  symptoms: z.string().min(10, 'Please describe the symptoms.'),
  diagnosis: z.string().min(3, 'Please provide a provisional diagnosis.'),
});

// We use the AI output schema for the manual edit form
const manualEditFormSchema = SmartPrescriptionOutputSchema;

export default function SmartPrescription() {
  const [result, setResult] = useState<SmartPrescriptionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientHistory | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const patientSearchForm = useForm<z.infer<typeof patientSearchFormSchema>>({
    resolver: zodResolver(patientSearchFormSchema),
    defaultValues: {
      patientDetails: '',
      symptoms: '',
      diagnosis: '',
    },
  });

  const manualEditForm = useForm<z.infer<typeof manualEditFormSchema>>({
    resolver: zodResolver(manualEditFormSchema),
    defaultValues: {
      medications: [],
      diagnosticTests: [],
      generalAdvice: [],
    },
  });

  const { fields: medicationFields, append: appendMedication, remove: removeMedication } = useFieldArray({
    control: manualEditForm.control,
    name: "medications",
  });
  const { fields: testFields, append: appendTest, remove: removeTest } = useFieldArray({
    control: manualEditForm.control,
    name: "diagnosticTests",
  });
  const { fields: adviceFields, append: appendAdvice, remove: removeAdvice } = useFieldArray({
    control: manualEditForm.control,
    name: "generalAdvice",
  });

  const handlePatientSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;
    setPatientSearch(searchTerm);
    if (searchTerm.length > 2) {
      const foundPatient = patientHistoryData.find(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (foundPatient) {
        setSelectedPatient(foundPatient);
        const details = `${foundPatient.name}, ${foundPatient.age}y ${foundPatient.gender}. Conditions: ${foundPatient.conditions.join(', ')}. Allergies: ${foundPatient.allergies.join(', ') || 'None'}.`;
        patientSearchForm.setValue('patientDetails', details);
      } else {
        setSelectedPatient(null);
        patientSearchForm.setValue('patientDetails', '');
      }
    } else {
      setSelectedPatient(null);
      patientSearchForm.setValue('patientDetails', '');
    }
  };

  async function onGenerate(values: z.infer<typeof patientSearchFormSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setIsEditing(false);
    setIsSent(false);
    try {
      const prescriptionResult = await getSmartPrescription(values);
      setResult(prescriptionResult);
      manualEditForm.reset(prescriptionResult);
    } catch (e) {
      setError('Failed to generate prescription. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const onSaveEdits = (data: SmartPrescriptionOutput) => {
    setResult(data);
    setIsEditing(false);
    toast({
      title: '✅ Prescription Saved',
      description: 'Your changes to the prescription have been saved.',
    });
  };
  
  const handleSendToPatient = () => {
    if (!result || !selectedPatient) return;

    // This is a simulation. In a real app, this would be an API call.
    // We are adding the new medications to the shared data source.
    const newMedications = result.medications.map(med => ({
      id: `MED-${Math.floor(Math.random() * 9000) + 1000}`,
      name: med.name,
      dosage: med.dosage,
      schedule: med.frequency,
      instructions: med.instructions,
      daysRemaining: parseInt(med.duration) || 30, // Fallback to 30 days
      totalDays: parseInt(med.duration) || 30,
      reminderEnabled: true,
      date: new Date().toISOString().split('T')[0],
      doctor: 'Dr. Sharma', // Assuming current doctor
    }));

    // NOTE: This direct mutation is for simulation purposes.
    // In a real app, you'd use a state management library or API calls.
    newMedications.forEach(med => prescriptionData.current.unshift(med));

    toast({
      title: '✅ Prescription Sent!',
      description: `The prescription has been sent to ${selectedPatient.name}.`,
    });
    setIsSent(true);
  };

  const handlePrint = () => {
    if (!result || !selectedPatient) return;

    const { symptoms, diagnosis } = patientSearchForm.getValues();
    const printWindow = window.open('', '', 'height=800,width=800');

    if (printWindow) {
      const prescriptionHTML = `
        <html>
          <head>
            <title>Prescription for ${selectedPatient.name}</title>
            <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
            <style>
              body { font-family: "Inter", sans-serif; padding: 20px; color: #333; }
              .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
              .header h1 { font-size: 24px; margin: 0; color: #111; }
              .header .doctor-details { text-align: right; font-size: 14px; color: #555; }
              .patient-info { border: 1px solid #ddd; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
              .patient-info table { width: 100%; }
              .patient-info td { padding: 4px 0; }
              .patient-info td:first-child { font-weight: 600; color: #444; width: 100px; }
              h2 { font-size: 18px; color: #222; border-bottom: 1px solid #eee; padding-bottom: 5px; margin: 25px 0 10px 0; }
              table.meds { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
              .meds th, .meds td { border: 1px solid #ddd; padding: 10px; text-align: left; }
              .meds th { background-color: #f9f9f9; font-weight: 600; }
              ul { padding-left: 20px; font-size: 14px; color: #555; }
              .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-style: italic; color: #777; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <h1>Sanaura Clinic</h1>
                <p>Digital Prescription</p>
              </div>
              <div class="doctor-details">
                <strong>Dr. Anjali Sharma</strong><br>
                MD, Cardiology<br>
                Reg. No: 12345
              </div>
            </div>

            <div class="patient-info">
              <table>
                <tr><td>Patient Name:</td><td>${selectedPatient.name}</td></tr>
                <tr><td>Age / Gender:</td><td>${selectedPatient.age} / ${selectedPatient.gender}</td></tr>
                <tr><td>Date:</td><td>${new Date().toLocaleDateString()}</td></tr>
              </table>
            </div>
            
            <div class="patient-info">
              <table>
                <tr><td>Symptoms:</td><td>${symptoms}</td></tr>
                <tr><td>Diagnosis:</td><td>${diagnosis}</td></tr>
              </table>
            </div>

            <h2><span style="font-size: 24px; vertical-align: middle;">℞</span> Medications</h2>
            <table class="meds">
              <thead><tr><th>Name</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
              <tbody>
                ${result.medications.map(med => `
                  <tr><td>${med.name}</td><td>${med.dosage}</td><td>${med.frequency}</td><td>${med.duration}</td><td>${med.instructions}</td></tr>
                `).join('')}
              </tbody>
            </table>

            <h2>Diagnostic Tests</h2>
            <ul>${result.diagnosticTests.map(test => `<li>${test}</li>`).join('')}</ul>

            <h2>General Advice</h2>
            <ul>${result.generalAdvice.map(advice => `<li>${advice}</li>`).join('')}</ul>

            <div class="footer">
              <p>Get well soon! Please follow the instructions carefully and contact us for any concerns.</p>
            </div>
          </body>
        </html>
      `;

      printWindow.document.write(prescriptionHTML);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <FilePenLine className="w-5 h-5 text-primary" />
          AI Smart Prescription
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="space-y-6">
          <Form {...patientSearchForm}>
            <form onSubmit={patientSearchForm.handleSubmit(onGenerate)} className="space-y-4">
              <div className="space-y-2">
                <FormLabel htmlFor="patient-search">Search Patient (Name or ID)</FormLabel>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="patient-search"
                    placeholder="e.g., Rajesh Kumar or P4829" 
                    value={patientSearch}
                    onChange={handlePatientSearch}
                    className="pl-9"
                  />
                </div>
              </div>
              
              <FormField
                control={patientSearchForm.control}
                name="patientDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient Details</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Patient details will appear here after search..." 
                        {...field} 
                        readOnly 
                        className="bg-secondary/50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={patientSearchForm.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Symptoms</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Fever, cough, and body aches for 3 days." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={patientSearchForm.control}
                name="diagnosis"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provisional Diagnosis</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Viral Fever / Influenza" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading || !selectedPatient} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Prescription
              </Button>
            </form>
          </Form>
           {error && <p className="mt-4 text-sm text-center text-destructive">{error}</p>}
        </div>

        {/* Prescription Display Section */}
        <div className="border rounded-lg p-4 bg-secondary/30 relative">
          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 backdrop-blur-sm z-10">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p className="font-semibold">AI is preparing the prescription...</p>
              </motion.div>
            )}
            {!isLoading && !result && (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                <FilePenLine className="w-12 h-12 mb-4" />
                <h4 className="font-semibold">Prescription will appear here</h4>
                <p className="text-sm">Fill out the form to generate a prescription with AI.</p>
              </motion.div>
            )}
            {result && (
              <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 h-full overflow-y-auto">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">Prescription</h2>
                    {!isEditing ? (
                        <div className="flex gap-2">
                            <Button onClick={handleSendToPatient} size="sm" disabled={isSent}><Send className="mr-2 h-4 w-4" /> {isSent ? 'Sent' : 'Send to Patient'}</Button>
                            <Button onClick={() => setIsEditing(true)} size="sm" variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                            <Button onClick={handlePrint} size="sm" variant="outline"><Printer className="mr-2 h-4 w-4" /> Print</Button>
                        </div>
                    ) : (
                         <Button onClick={manualEditForm.handleSubmit(onSaveEdits)} size="sm"><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
                    )}
                </div>
                <Form {...manualEditForm}>
                  <form onSubmit={manualEditForm.handleSubmit(onSaveEdits)}>
                    <div id="printable-prescription-display" className="space-y-4">
                      {isEditing ? (
                        <div>
                           <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><Pill className="w-5 h-5" /> Medications (Rx)</h3>
                           <div className="space-y-2">
                            {medicationFields.map((field, index) => (
                                <div key={field.id} className="grid grid-cols-6 gap-2 items-center p-2 rounded-md bg-background/50">
                                    <Input {...manualEditForm.register(`medications.${index}.name`)} placeholder="Name" className="col-span-2" />
                                    <Input {...manualEditForm.register(`medications.${index}.dosage`)} placeholder="Dosage" />
                                    <Input {...manualEditForm.register(`medications.${index}.frequency`)} placeholder="Frequency" />
                                    <Input {...manualEditForm.register(`medications.${index}.duration`)} placeholder="Duration" />
                                    <Button type="button" size="icon" variant="ghost" onClick={() => removeMedication(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                    <Textarea {...manualEditForm.register(`medications.${index}.instructions`)} placeholder="Instructions" className="col-span-6" rows={1} />
                                </div>
                            ))}
                            <Button type="button" size="sm" variant="ghost" onClick={() => appendMedication({name: '', dosage: '', frequency: '', duration: '', instructions: ''})}>
                                <PlusCircle className="mr-2 h-4 w-4"/> Add Medication
                            </Button>
                           </div>
                        </div>
                      ) : (
                         <div>
                          <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><Pill className="w-5 h-5" /> Medications (Rx)</h3>
                          <div className="overflow-x-auto">
                            <table>
                              <thead><tr><th>Name</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
                              <tbody>
                                {result.medications.map((med, index) => (
                                  <tr key={index}><td className="font-medium">{med.name}</td><td>{med.dosage}</td><td>{med.frequency}</td><td>{med.duration}</td><td>{med.instructions}</td></tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      <Separator />

                       {isEditing ? (
                        <div>
                           <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><FlaskConical className="w-5 h-5" /> Diagnostic Tests</h3>
                           <div className="space-y-2">
                             {testFields.map((field, index) => (
                               <div key={field.id} className="flex items-center gap-2">
                                 <Input {...manualEditForm.register(`diagnosticTests.${index}` as const)} placeholder="Test name"/>
                                 <Button type="button" size="icon" variant="ghost" onClick={() => removeTest(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                               </div>
                             ))}
                             <Button type="button" size="sm" variant="ghost" onClick={() => appendTest({value: ''} as any)}><PlusCircle className="mr-2 h-4 w-4"/> Add Test</Button>
                           </div>
                        </div>
                      ) : (
                         <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><FlaskConical className="w-5 h-5" /> Diagnostic Tests</h3>
                            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                {result.diagnosticTests.map((test, index) => (<li key={index}>{test}</li>))}
                            </ul>
                        </div>
                      )}
                      
                      <Separator />

                       {isEditing ? (
                         <div>
                           <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><ClipboardList className="w-5 h-5" /> General Advice</h3>
                           <div className="space-y-2">
                             {adviceFields.map((field, index) => (
                               <div key={field.id} className="flex items-center gap-2">
                                 <Input {...manualEditForm.register(`generalAdvice.${index}` as const)} placeholder="Advice"/>
                                 <Button type="button" size="icon" variant="ghost" onClick={() => removeAdvice(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                               </div>
                             ))}
                             <Button type="button" size="sm" variant="ghost" onClick={() => appendAdvice({value: ''} as any)}><PlusCircle className="mr-2 h-4 w-4"/> Add Advice</Button>
                           </div>
                         </div>
                       ) : (
                         <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary"><ClipboardList className="w-5 h-5" /> General Advice</h3>
                            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                {result.generalAdvice.map((advice, index) => (<li key={index}>{advice}</li>))}
                            </ul>
                        </div>
                       )}
                    </div>
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}

    