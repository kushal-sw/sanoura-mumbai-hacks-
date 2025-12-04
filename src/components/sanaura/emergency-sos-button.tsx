
'use client';

import { useState } from 'react';
import { Siren } from 'lucide-react';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

export default function EmergencySOSButton() {
  const { toast } = useToast();
  const [isPressed, setIsPressed] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  let pressTimer: NodeJS.Timeout;

  const handlePress = () => {
    setIsPressed(true);
    pressTimer = setTimeout(() => {
      if (!isActivated) {
        setIsActivated(true);
        toast({
          variant: "destructive",
          title: "🚨 SOS ACTIVATED",
          description: "Ambulance dispatched. Your location, medical history, and records have been shared with emergency services and your registered family members.",
          duration: 10000,
        });
      }
      setIsDialogOpen(false); // Close dialog once activated
    }, 3000);
  };

  const handleRelease = () => {
    setIsPressed(false);
    clearTimeout(pressTimer);
    if (!isActivated) {
      toast({
        title: "SOS Canceled",
        description: "Emergency signal was not sent.",
      });
    }
  };
  
  const resetSOS = () => {
    setIsActivated(false);
    setIsPressed(false);
    setIsDialogOpen(false);
  };

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="gap-2">
          <Siren className="h-4 w-4" />
          <span className="hidden sm:inline">SOS</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Emergency SOS</AlertDialogTitle>
          <AlertDialogDescription>
            Press and hold the button for 3 seconds to send an emergency alert. This will dispatch an ambulance to your location.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex items-center justify-center p-8">
            <motion.button
              className="relative w-32 h-32 rounded-full bg-red-600 text-white shadow-lg flex flex-col items-center justify-center focus:outline-none ring-red-300 focus:ring-4"
              onMouseDown={handlePress}
              onMouseUp={handleRelease}
              onTouchStart={handlePress}
              onTouchEnd={handleRelease}
              whileTap={{ scale: 0.95 }}
            >
              <Siren className="w-10 h-10" />
              <span className="font-bold text-xl mt-1">SOS</span>
              {isPressed && (
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-red-300"
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
              )}
            </motion.button>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={resetSOS}>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
