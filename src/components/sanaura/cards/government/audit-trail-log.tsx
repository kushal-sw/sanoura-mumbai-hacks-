
'use client';

import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, ChevronsUpDown, Bot, User, FileText, BotMessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { detailedAuditTrailData, type AuditLogEntry } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const categoryFilters = ['All', 'Financial', 'Policy', 'Compliance', 'System'];
const actorFilters = ['All', 'Human', 'AI'];

export default function AuditTrailLog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [actorFilter, setActorFilter] = useState('All');

  const filteredData = useMemo(() => {
    return detailedAuditTrailData.filter((log) => {
      const matchesSearch =
        log.actor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.summary.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'All' || log.action.category === categoryFilter;
      const matchesActor = actorFilter === 'All' || log.actor.type === actorFilter;

      return matchesSearch && matchesCategory && matchesActor;
    });
  }, [searchTerm, categoryFilter, actorFilter]);

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Financial': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Policy': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Compliance': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'System': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default: return 'bg-secondary';
    }
  };

  const getActorIcon = (type: 'AI' | 'Human') => {
    return type === 'AI' 
      ? <Bot className="w-5 h-5 text-accent" /> 
      : <User className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="p-1 space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <div className="flex flex-1 gap-1 p-1 bg-secondary rounded-md">
            {actorFilters.map(f => (
                <Button key={f} variant={actorFilter === f ? 'soft' : 'ghost'} size="sm" onClick={() => setActorFilter(f)} className="h-8 text-xs flex-1">{f === 'Human' ? 'Manual' : f}</Button>
            ))}
          </div>
          <div className="hidden sm:flex gap-1 p-1 bg-secondary rounded-md">
            {categoryFilters.map(f => (
                <Button key={f} variant={categoryFilter === f ? 'soft' : 'ghost'} size="sm" onClick={() => setCategoryFilter(f)} className="h-8 text-xs">{f}</Button>
            ))}
          </div>
        </div>
      </div>
      <ScrollArea className="h-[70vh] w-full">
        <div className="space-y-3 pr-4">
          <AnimatePresence>
            {filteredData.map((log) => (
              <motion.div
                key={log.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                className="border rounded-lg bg-secondary/50"
              >
                <Collapsible>
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="mt-1">{getActorIcon(log.actor.type)}</div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                          <p className="font-semibold text-white">
                            {log.actor.name}
                            <span className="text-muted-foreground font-normal"> performed action </span> 
                            {log.action.type}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono mt-1 sm:mt-0">{log.timestamp}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          on {log.target.type} <span className="font-medium text-foreground">{log.target.name}</span> ({log.target.id})
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <Badge variant="outline" className={cn(getCategoryBadge(log.action.category))}>
                            {log.action.category}
                          </Badge>
                          <Badge variant="secondary">{log.actor.role}</Badge>
                        </div>
                      </div>
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="shrink-0 h-8 text-xs">
                          Details
                          <ChevronsUpDown className="h-4 w-4 ml-2" />
                        </Button>
                      </CollapsibleTrigger>
                    </div>
                  </div>
                  <CollapsibleContent>
                    <div className="px-4 pb-4">
                      <div className="p-4 bg-background rounded-md border space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Summary</h4>
                          <p className="text-sm text-muted-foreground">{log.details.summary}</p>
                        </div>
                        {log.details.reason && (
                          <div>
                            <h4 className="font-semibold text-sm mb-1 flex items-center gap-2"><BotMessageSquare className="w-4 h-4 text-accent"/>AI/User Reason</h4>
                            <p className="text-sm text-muted-foreground italic">"{log.details.reason}"</p>
                          </div>
                        )}
                        {(log.details.oldValue || log.details.newValue) && (
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Value Change</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                              <div className="p-2 bg-red-900/20 rounded-md">
                                <p className="font-bold text-red-300">OLD</p>
                                <p className="text-red-400/80 break-words">{log.details.oldValue || 'N/A'}</p>
                              </div>
                              <div className="p-2 bg-green-900/20 rounded-md">
                                <p className="font-bold text-green-300">NEW</p>
                                <p className="text-green-400/80 break-words">{log.details.newValue || 'N/A'}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        {log.details.documents && log.details.documents.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Associated Documents</h4>
                            <div className="flex flex-col gap-1">
                              {log.details.documents.map(doc => (
                                <div key={doc.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <FileText className="w-4 h-4" />
                                  <span>{doc.name}</span>
                                  <span className="text-xs font-mono">({doc.id})</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredData.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <p>No audit logs match your criteria.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
