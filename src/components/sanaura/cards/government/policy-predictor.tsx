
'use client';
import { useState, useMemo, useEffect } from 'react';
import { Lightbulb, FileText, CheckSquare, AlertTriangle, Wand2, Bot, SlidersHorizontal, Settings, DollarSign, Activity, Shield, Info, Edit, Save, Plus, Trash2, ArrowRight, BookCopy, ChevronDown, ListChecks } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { policyIntelligenceData, type Policy } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

export default function PolicyPredictor() {
  const [policies, setPolicies] = useState<Policy[]>(policyIntelligenceData);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(policyIntelligenceData[0].id);
  const { toast } = useToast();

  const selectedPolicy = useMemo(() => policies.find(p => p.id === selectedPolicyId), [policies, selectedPolicyId]);

  const handleUpdate = (field: keyof Policy['controls'], value: any) => {
    setPolicies(prev => prev.map(p => {
      if (p.id === selectedPolicyId) {
        return { ...p, controls: { ...p.controls, [field]: value } };
      }
      return p;
    }));
  };

  const handleSave = () => {
    toast({ title: '✅ Policy Updated', description: `Changes to "${selectedPolicy?.name}" have been saved.` });
  };
  
  if (!selectedPolicy) return <div>Loading...</div>;

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          Policy AI: Intelligence & Control Panel
        </h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        Analyze, control, and get AI-driven recommendations for individual government healthcare policies.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel: Policy List */}
        <div className="lg:col-span-1 border-r pr-4">
          <h4 className="font-semibold text-lg mb-4">Active Policies</h4>
          <ScrollArea className="h-[70vh]">
            <div className="space-y-2 pr-2">
              {policies.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPolicyId(p.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-md border transition-colors",
                    selectedPolicyId === p.id ? 'bg-primary/10 border-primary' : 'bg-secondary/30 hover:bg-secondary/60'
                  )}
                >
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.category}</p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel: Policy Details */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div key={selectedPolicy.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Tabs defaultValue="overview">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview"><BookCopy className="w-4 h-4 mr-2" />Overview</TabsTrigger>
                  <TabsTrigger value="settings"><Settings className="w-4 h-4 mr-2" />Settings</TabsTrigger>
                  <TabsTrigger value="automation"><Bot className="w-4 h-4 mr-2" />Automation</TabsTrigger>
                  <TabsTrigger value="suggestions"><Wand2 className="w-4 h-4 mr-2" />AI Suggestions</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-4">
                  <ScrollArea className="h-[65vh] pr-4">
                    <div className="space-y-6">
                      <div className="p-4 border rounded-lg bg-secondary/30">
                        <h4 className="font-semibold text-lg mb-2">{selectedPolicy.name}</h4>
                        <p className="text-sm text-muted-foreground">{selectedPolicy.description}</p>
                      </div>

                      <Collapsible>
                        <CollapsibleTrigger className="flex justify-between items-center w-full font-semibold text-left">
                          AI Explanation & Checklists <ChevronDown className="w-4 h-4" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-2 space-y-4">
                           <div className="p-3 rounded-md bg-blue-900/30 border border-blue-500/30">
                              <h4 className="font-semibold text-blue-300 text-sm mb-1">AI Explanation</h4>
                              <p className="text-sm text-blue-300/80">{selectedPolicy.aiExplanation}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Checklist title="For Hospitals" items={selectedPolicy.hospitalActions} />
                            <Checklist title="For Officers" items={selectedPolicy.officerActions} />
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                      
                       <Collapsible>
                          <CollapsibleTrigger className="flex justify-between items-center w-full font-semibold text-left">
                              Policy Impact Summary <ChevronDown className="w-4 h-4" />
                          </CollapsibleTrigger>
                           <CollapsibleContent className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4">
                            {selectedPolicy.impact.map(item => (
                              <div key={item.metric} className="p-3 rounded-lg bg-secondary/50 text-center">
                                <p className="text-2xl font-bold">{item.value}</p>
                                <p className="text-xs text-muted-foreground">{item.metric}</p>
                              </div>
                            ))}
                          </CollapsibleContent>
                       </Collapsible>
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="settings" className="mt-4">
                  <ScrollArea className="h-[65vh] pr-4">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-lg">Policy Controls & Thresholds</h4>
                      <div className="space-y-3">
                         <div className="p-3 bg-background/50 rounded-md border">
                            <label className="font-medium text-sm">Monthly Consumables Cap (₹)</label>
                            <Input type="number" value={selectedPolicy.controls.monthlyConsumableCap} onChange={e => handleUpdate('monthlyConsumableCap', parseInt(e.target.value))} className="mt-1" />
                         </div>
                         <div className="p-3 bg-background/50 rounded-md border">
                            <label className="font-medium text-sm">Medicine Stock Buffer (days)</label>
                            <Input type="number" value={selectedPolicy.controls.medicineStockBuffer} onChange={e => handleUpdate('medicineStockBuffer', parseInt(e.target.value))} className="mt-1" />
                         </div>
                         <div className="p-3 bg-background/50 rounded-md border">
                            <label className="font-medium text-sm">Emergency Oxygen Threshold (%)</label>
                            <Input type="number" value={selectedPolicy.controls.emergencyOxygenThreshold} onChange={e => handleUpdate('emergencyOxygenThreshold', parseInt(e.target.value))} className="mt-1" />
                         </div>
                      </div>
                      <Button onClick={handleSave} className="w-full"><Save className="mr-2 h-4 w-4"/>Save Changes</Button>
                    </div>
                  </ScrollArea>
                </TabsContent>
                
                <TabsContent value="automation" className="mt-4">
                   <ScrollArea className="h-[65vh] pr-4">
                      <div className="space-y-4">
                         <h4 className="font-semibold text-lg">Policy Enforcement Automation</h4>
                         {selectedPolicy.automationRules.map(rule => (
                           <div key={rule.description} className="flex items-center justify-between p-3 bg-background/50 rounded-md border">
                             <p className="text-sm font-medium pr-4">{rule.description}</p>
                             <Switch checked={rule.enabled} onCheckedChange={(checked) => {
                                const newRules = selectedPolicy.automationRules.map(r => r.description === rule.description ? {...r, enabled: checked} : r);
                                setPolicies(policies.map(p => p.id === selectedPolicyId ? {...p, automationRules: newRules} : p));
                             }} />
                           </div>
                         ))}
                      </div>
                   </ScrollArea>
                </TabsContent>

                <TabsContent value="suggestions" className="mt-4">
                   <ScrollArea className="h-[65vh] pr-4">
                      <div className="space-y-4">
                        <h4 className="font-semibold text-lg">AI Recommendations for Improvement</h4>
                        {selectedPolicy.aiSuggestions.map((suggestion, index) => (
                           <div key={index} className="p-4 rounded-lg bg-secondary/50 border">
                             <h5 className="font-semibold flex items-center gap-2 mb-1"><Wand2 className="w-4 h-4 text-accent"/>{suggestion.title}</h5>
                             <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                             <p className="text-xs text-amber-300 mt-2"><strong>Reasoning:</strong> {suggestion.reasoning}</p>
                             <Button size="sm" variant="ghost" className="mt-2 h-8 text-xs">Implement Suggestion</Button>
                           </div>
                        ))}
                      </div>
                    </ScrollArea>
                </TabsContent>

              </Tabs>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}


const Checklist = ({ title, items }: { title: string, items: string[] }) => (
    <div className="p-4 rounded-lg bg-secondary/50 border">
        <h5 className="font-semibold mb-2 flex items-center gap-2"><ListChecks className="w-5 h-5"/>{title}</h5>
        <ul className="space-y-2">
            {items.map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckSquare className="w-4 h-4 mt-0.5 text-primary shrink-0"/>
                    <span className="text-muted-foreground">{item}</span>
                </li>
            ))}
        </ul>
    </div>
);
