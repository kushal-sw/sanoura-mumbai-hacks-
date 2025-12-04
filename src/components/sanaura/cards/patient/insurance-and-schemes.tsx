'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Search, ShieldCheck, FilePlus, Upload, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getSmartSchemeMatcher } from '@/lib/actions';
import type { SmartSchemeMatcherOutput } from '@/ai/flows/smart-scheme-matcher';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { insurancePlans, patientData, initialClaimsData, type Claim } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';


const insuranceFormSchema = z.object({
  age: z.coerce.number().min(18, "Must be at least 18").max(100, "Must be 100 or less"),
  income: z.coerce.number().min(50000, "Income must be at least 50,000"),
  conditions: z.string().optional(),
});

const claimFormSchema = z.object({
    claimType: z.string().min(1, "Please select a claim type."),
    amount: z.coerce.number().min(100, "Claim amount must be at least ₹100."),
    description: z.string().min(10, "Please provide a brief description."),
});

type InsurancePlan = typeof insurancePlans[0];


export default function InsuranceAndSchemes() {
  const [schemeResult, setSchemeResult] = useState<SmartSchemeMatcherOutput | null>(null);
  const [insuranceResult, setInsuranceResult] = useState<InsurancePlan[] | null>(null);
  const [isSchemeLoading, setIsSchemeLoading] = useState(false);
  const [isInsuranceLoading, setIsInsuranceLoading] = useState(false);
  const [schemeError, setSchemeError] = useState<string | null>(null);
  const { toast } = useToast();
  const [claims, setClaims] = useState<Claim[]>(initialClaimsData);


  const insuranceForm = useForm<z.infer<typeof insuranceFormSchema>>({
    resolver: zodResolver(insuranceFormSchema),
    defaultValues: {
      age: patientData.age,
      income: patientData.income,
      conditions: patientData.medicalHistory.join(', '),
    },
  });
  
  const claimForm = useForm<z.infer<typeof claimFormSchema>>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: {
        claimType: '',
        amount: '' as any,
        description: '',
    },
  });

  const handleMatchSchemes = async () => {
    setIsSchemeLoading(true);
    setSchemeError(null);
    setSchemeResult(null);
    toast({ title: '🤖 Scheme & Insurance Agent is working...', description: 'Searching for eligible government schemes.'})
    try {
      const patientDetails = `Age: ${patientData.age}, Income: ${patientData.income}, Location: ${patientData.location}, Medical History: ${patientData.medicalHistory.join(', ')}`;
      const result = await getSmartSchemeMatcher({ patientDetails });
      if (result.matchedSchemes.length > 0) {
        setSchemeResult(result);
        toast({
          title: "🎉 Schemes Found!",
          description: "Agent found healthcare schemes you might be eligible for.",
        });
      } else {
        setSchemeError("No matching government schemes found at this time.");
      }
    } catch (e) {
      setSchemeError('Agent failed to match schemes. Please try again.');
    } finally {
      setIsSchemeLoading(false);
    }
  };

  function onFindInsurance(values: z.infer<typeof insuranceFormSchema>) {
    setIsInsuranceLoading(true);
    setInsuranceResult(null);
    toast({ title: '🤖 Scheme & Insurance Agent is working...', description: 'Searching for personal insurance plans.'})
    setTimeout(() => {
      const filteredPlans = insurancePlans.filter(plan => {
        const incomeMatch = values.income >= plan.minIncome;
        const ageMatch = values.age >= plan.minAge && values.age <= plan.maxAge;
        return incomeMatch && ageMatch;
      });
      setInsuranceResult(filteredPlans);
      setIsInsuranceLoading(false);
      toast({
        title: "Plans Found!",
        description: "Agent found personal insurance plans matching your profile.",
      });
    }, 1500);
  }
  
  function onClaimSubmit(values: z.infer<typeof claimFormSchema>) {
    const newClaim: Claim = {
        id: `CLAIM-${Math.floor(Math.random() * 9000) + 1000}`,
        type: values.claimType,
        amount: values.amount,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
    };
    setClaims(prev => [newClaim, ...prev]);
    toast({
        title: "✅ Claim Submitted",
        description: `Your claim for ${values.claimType} has been submitted for review.`,
    });
    claimForm.reset();
  }
  
  const getClaimStatusBadge = (status: Claim['status']) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Pending':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Rejected':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
    }
  };


  return (
    <DashboardCard>
       <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Insurance, Schemes & Claims
        </h3>
      <Tabs defaultValue="schemes">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schemes">Govt Schemes</TabsTrigger>
          <TabsTrigger value="insurance">Personal Insurance</TabsTrigger>
          <TabsTrigger value="claims">File a Claim</TabsTrigger>
        </TabsList>
        <TabsContent value="schemes" className="mt-4">
          <div className="text-center p-4 rounded-lg bg-secondary/30 border">
            <h4 className="font-semibold flex items-center justify-center gap-2"><Bot className="w-5 h-5 text-accent"/>AI Government Scheme Matcher</h4>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Let the <span className="font-semibold text-foreground">Scheme & Insurance Agent</span> discover public healthcare schemes you're eligible for.
            </p>
            <Button onClick={handleMatchSchemes} disabled={isSchemeLoading}>
              {isSchemeLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Matching...</>
              ) : (
                "Find My Schemes"
              )}
            </Button>
          </div>

           <div className="mt-4 space-y-4">
                <AnimatePresence mode="wait">
                    {isSchemeLoading && (
                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-60 text-muted-foreground">
                            <Loader2 className="w-8 h-8 animate-spin mb-4" />
                            <p className="font-semibold">Agent is searching schemes...</p>
                        </motion.div>
                    )}
                    {schemeResult && schemeResult.matchedSchemes.length > 0 && (
                    <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                        {schemeResult.matchedSchemes.map((scheme, index) => (
                        <div key={index} className="p-4 bg-secondary/50 rounded-lg border">
                            <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-semibold">{scheme.schemeName}</h4>
                                <p className="text-sm font-bold text-accent">{scheme.coverageAmount} Coverage</p>
                            </div>
                            <Badge variant="default" className="bg-primary/90">
                                {scheme.matchConfidence}% Match
                            </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">{scheme.details}</p>
                            <Button size="sm" className="mt-3 bg-accent hover:bg-accent/90">Apply Now</Button>
                        </div>
                        ))}
                    </motion.div>
                    )}
                     {schemeError && (
                        <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-destructive p-4">
                            {schemeError}
                        </motion.div>
                     )}
                </AnimatePresence>
            </div>
        </TabsContent>
        <TabsContent value="insurance" className="mt-4">
            <Form {...insuranceForm}>
            <form onSubmit={insuranceForm.handleSubmit(onFindInsurance)} className="space-y-4 p-4 border rounded-lg bg-secondary/30">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={insuranceForm.control} name="age" render={({ field }) => (
                  <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={insuranceForm.control} name="income" render={({ field }) => (
                  <FormItem><FormLabel>Annual Income (₹)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={insuranceForm.control} name="conditions" render={({ field }) => (
                  <FormItem><FormLabel>Pre-existing Conditions</FormLabel><FormControl><Textarea placeholder="e.g., Diabetes, Hypertension" {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={isInsuranceLoading} className="w-full">
                {isInsuranceLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</> : "Find Insurance Plans"}
              </Button>
            </form>
          </Form>
           <div className="mt-4 space-y-4">
             <AnimatePresence mode="wait">
                {isInsuranceLoading && (
                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-60 text-muted-foreground">
                        <Loader2 className="w-8 h-8 animate-spin mb-4" />
                        <p className="font-semibold">Agent is finding best plans for you...</p>
                    </motion.div>
                )}
                {insuranceResult && (
                <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    {insuranceResult.map(plan => (
                    <div key={plan.id} className="p-4 bg-secondary/50 rounded-lg border">
                        <h4 className="font-semibold">{plan.name}</h4>
                        <div className="flex justify-between items-center mt-1">
                            <p className="text-sm font-bold text-accent">Up to {plan.coverage} Coverage</p>
                            <p className="text-lg font-bold">₹{plan.premium.toLocaleString()}<span className="text-xs text-muted-foreground">/year</span></p>
                        </div>
                        <Button size="sm" className="mt-3">View Details</Button>
                    </div>
                    ))}
                    {insuranceResult.length === 0 && (
                        <p className="text-center text-sm text-muted-foreground py-4">No suitable plans found for the given criteria.</p>
                    )}
                </motion.div>
                )}
            </AnimatePresence>
          </div>
        </TabsContent>
         <TabsContent value="claims" className="mt-4">
            <Form {...claimForm}>
            <form onSubmit={claimForm.handleSubmit(onClaimSubmit)} className="space-y-4 p-4 border rounded-lg bg-secondary/30">
              <h4 className="font-semibold text-lg">Submit a New Claim</h4>
              <div className="grid grid-cols-2 gap-4">
                 <FormField control={claimForm.control} name="claimType" render={({ field }) => (
                  <FormItem><FormLabel>Claim Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select type..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Vaccine Subsidy">Vaccine Subsidy</SelectItem>
                                <SelectItem value="Medical Compensation">Medical Compensation</SelectItem>
                                <SelectItem value="Travel Reimbursement">Travel Reimbursement</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                  <FormMessage /></FormItem>
                )} />
                <FormField control={claimForm.control} name="amount" render={({ field }) => (
                  <FormItem><FormLabel>Amount (₹)</FormLabel><FormControl><Input type="number" placeholder="e.g., 500" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={claimForm.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Briefly describe the reason for your claim..." {...field} rows={3} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="flex justify-between items-center">
                <Button type="button" variant="outline"><Upload className="mr-2 h-4 w-4"/> Upload Documents</Button>
                <Button type="submit"><FilePlus className="mr-2 h-4 w-4"/> Submit Claim</Button>
              </div>
            </form>
          </Form>

          <div className="mt-6">
            <h4 className="font-semibold text-lg mb-2">Your Claim History</h4>
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Claim Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {claims.map((claim) => (
                            <TableRow key={claim.id}>
                                <TableCell className="font-medium">{claim.type}</TableCell>
                                <TableCell>₹{claim.amount.toLocaleString()}</TableCell>
                                <TableCell>{claim.date}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={cn(getClaimStatusBadge(claim.status))}>{claim.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 {claims.length === 0 && <p className="text-center text-sm text-muted-foreground p-4">You have not submitted any claims.</p>}
            </div>
          </div>

        </TabsContent>
      </Tabs>
    </DashboardCard>
  );
}