'use client';

import { useState, useRef } from 'react';
import { Camera, Loader2, Upload, AlertTriangle, Microscope } from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getMedicalImageAnalysis } from '@/lib/actions';
import type { MedicalImageAnalysisOutput } from '@/ai/flows/medical-image-analyzer';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function MedicalImageAnalyzer() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [result, setResult] = useState<MedicalImageAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for Gemini
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please select an image smaller than 4MB.",
        });
        return;
      }

      setResult(null);
      setError(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imageDataUri) {
      toast({
        variant: "destructive",
        title: "No image selected",
        description: "Please upload an image to analyze.",
      });
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysisResult = await getMedicalImageAnalysis({ imageDataUri });
      setResult(analysisResult);
    } catch (e) {
      setError('Failed to analyze image. The model may not be available or the image format is unsupported. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.85) return 'text-green-400 bg-green-500/10';
    if (confidence > 0.6) return 'text-amber-400 bg-amber-500/10';
    return 'text-red-400 bg-red-500/10';
  }

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          AI Medical Image Analyzer
        </h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4">Powered by the <span className="font-semibold text-foreground">Imaging Pre-Analysis Agent</span>.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-[500px]">
        {/* Image Upload & Preview */}
        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-lg bg-secondary/30 text-center">
          <AnimatePresence mode="wait">
            {imagePreview ? (
              <motion.div key="preview" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full h-full flex flex-col items-center justify-center">
                <Image
                  src={imagePreview}
                  alt="Medical image preview"
                  width={400}
                  height={400}
                  className="max-w-full max-h-[350px] object-contain rounded-md"
                />
                <div className="flex gap-2 mt-4">
                    <Button onClick={handleUploadClick}>
                        <Upload className="mr-2 h-4 w-4" /> Change Image
                    </Button>
                    <Button onClick={handleAnalyze} disabled={isLoading} className="bg-accent hover:bg-accent/90">
                        {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Microscope className="mr-2 h-4 w-4" />
                        )}
                        Analyze
                    </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                <Camera className="w-16 h-16 text-muted-foreground mb-4" />
                <h4 className="font-semibold">Upload an Image</h4>
                <p className="text-sm text-muted-foreground mb-4">X-rays, MRIs, CT scans, etc.</p>
                <Button onClick={handleUploadClick}>
                  <Upload className="mr-2 h-4 w-4" /> Select from Device
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp, image/dicom"
          />
        </div>

        {/* Analysis Results */}
        <div className="border rounded-lg p-4 bg-secondary/30 relative">
          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 backdrop-blur-sm z-10 rounded-lg">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                <p className="font-semibold">AI is analyzing the image...</p>
                <p className="text-sm text-muted-foreground">This may take a moment.</p>
              </motion.div>
            )}
            {!isLoading && error && (
                <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-destructive text-center">
                    <AlertTriangle className="w-12 h-12 mb-4" />
                    <h4 className="font-semibold">Analysis Failed</h4>
                    <p className="text-sm">{error}</p>
              </motion.div>
            )}
            {!isLoading && !result && !error && (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                <Microscope className="w-12 h-12 mb-4" />
                <h4 className="font-semibold">Analysis will appear here</h4>
                <p className="text-sm">Upload an image and click "Analyze".</p>
              </motion.div>
            )}
            {result && (
              <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h4 className="font-headline text-lg font-semibold mb-2">AI Analysis Report</h4>
                <ScrollArea className="h-[450px] pr-3">
                   <div className="space-y-4">
                     <div>
                        <h5 className="font-semibold text-primary mb-1">Summary</h5>
                        <p className="text-sm text-muted-foreground bg-background/50 p-3 rounded-md">{result.analysisSummary}</p>
                     </div>
                     <Separator />
                     <div>
                        <h5 className="font-semibold text-primary mb-2">Detailed Findings</h5>
                        <div className="space-y-3">
                            {result.findings.length > 0 ? (
                                result.findings.map((item, index) => (
                                    <div key={index} className="p-3 bg-background/50 rounded-md">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="font-semibold">{item.finding}</p>
                                            <Badge className={getConfidenceColor(item.confidence)}>
                                                {(item.confidence * 100).toFixed(0)}% Conf.
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Location: {item.location}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">No specific anomalies were detected by the AI.</p>
                            )}
                        </div>
                     </div>
                   </div>
                </ScrollArea>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}