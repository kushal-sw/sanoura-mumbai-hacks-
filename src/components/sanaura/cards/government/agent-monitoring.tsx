'use client';
import { useState, useMemo } from 'react';
import { Cpu, Search, Building2, Stethoscope, Heart, Shield, ChevronDown, CheckCircle, AlertTriangle, Clock, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { aiAgentsData, type AIAgent } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const roles = [
  'All',
  'Government Officer',
  'Hospital Admin',
  'Doctor',
  'Patient',
];

const roleIcons: { [key: string]: React.ReactNode } = {
  'Government Officer': <Shield className="w-4 h-4 text-blue-400" />,
  'Hospital Admin': <Building2 className="w-4 h-4 text-purple-400" />,
  'Doctor': <Stethoscope className="w-4 h-4 text-green-400" />,
  'Patient': <Heart className="w-4 h-4 text-red-400" />,
};

export default function AgentMonitoring() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filteredAgents = useMemo(() => {
    return aiAgentsData.filter((agent) => {
      const matchesSearch =
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = roleFilter === 'All' || agent.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [searchTerm, roleFilter]);

  const getStatusBadge = (status: AIAgent['health']) => {
    switch (status) {
      case 'OK': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Warning': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Error': return 'bg-red-500/20 text-red-300 border-red-500/30';
    }
  };

  return (
    <div className="p-1 space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search agents by name or description..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto">Filter by Role</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Filter by Role</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {roles.map((role) => (
              <DropdownMenuCheckboxItem
                key={role}
                checked={roleFilter === role}
                onCheckedChange={() => setRoleFilter(role)}
              >
                {role}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ScrollArea className="h-[70vh] w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 pr-4">
          <AnimatePresence>
            {filteredAgents.map((agent, index) => (
              <motion.div
                key={agent.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
              >
                <Collapsible className="border rounded-lg bg-secondary/30">
                    <div className='p-4'>
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-background rounded-md">
                                    <Cpu className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h4 className="font-semibold">{agent.name}</h4>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        {roleIcons[agent.role]}
                                        <span>{agent.role}</span>
                                    </div>
                                </div>
                            </div>
                            <Badge variant="outline" className={cn('text-xs', getStatusBadge(agent.health))}>
                              {agent.health === 'OK' ? <CheckCircle className="w-3 h-3 mr-1.5"/> : <AlertTriangle className="w-3 h-3 mr-1.5"/>}
                              {agent.health}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">{agent.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
                          <div className="bg-background/50 p-2 rounded-md">
                            <p className="text-muted-foreground">Last Action</p>
                            <p className="font-semibold truncate">{agent.latestAction}</p>
                          </div>
                           <div className="bg-background/50 p-2 rounded-md">
                            <p className="text-muted-foreground">Status</p>
                            <p className="font-semibold">{agent.status}</p>
                          </div>
                        </div>
                    </div>
                    <CollapsibleTrigger asChild>
                        <div className='px-4 pb-2'>
                        <Button variant="ghost" size="sm" className="w-full h-8 text-xs text-muted-foreground">
                            View Details
                            <ChevronDown className="h-4 w-4 ml-2" />
                        </Button>
                        </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <div className="px-4 pb-4 space-y-3 text-xs">
                            <div className="p-2 bg-background rounded-md">
                                <p className="font-semibold mb-1">Trigger</p>
                                <p className="text-muted-foreground font-mono">{agent.trigger}</p>
                            </div>
                            <div className="p-2 bg-background rounded-md">
                                <p className="font-semibold mb-1">Core Prompt</p>
                                <p className="text-muted-foreground font-mono text-pretty italic">"{agent.prompt}"</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="p-2 bg-background rounded-md"><p className="font-semibold">CPU Time</p><p className="text-muted-foreground">{agent.metrics.cpuTime}ms</p></div>
                                <div className="p-2 bg-background rounded-md"><p className="font-semibold">Data Processed</p><p className="text-muted-foreground">{agent.metrics.dataProcessed}</p></div>
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredAgents.length === 0 && (
            <div className="col-span-full text-center py-10 text-muted-foreground">
              <p>No AI agents match your criteria.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
