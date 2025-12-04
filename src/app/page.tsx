import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SanauraLogo } from '@/components/sanaura/icons';
import { ArrowRight, Sparkles, Building, Box, Stethoscope, Heart, BrainCircuit, AlertTriangle, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

const roles = [
  {
    icon: <Building className="h-6 w-6 text-white" />,
    bgColor: 'bg-blue-500',
    title: 'Government Officer',
    feature: 'Agentic Audit',
    description: 'AI-powered fraud detection and policy management with real-time transaction monitoring',
  },
  {
    icon: <Box className="h-6 w-6 text-white" />,
    bgColor: 'bg-green-500',
    title: 'Hospital Admin',
    feature: 'Predictive Supply',
    description: 'Automated inventory management with AI forecasting to prevent stock-outs',
  },
  {
    icon: <Stethoscope className="h-6 w-6 text-white" />,
    bgColor: 'bg-purple-500',
    title: 'Doctor',
    feature: 'AI Diagnosis Support',
    description: 'Intelligent patient insights and diagnosis recommendations based on medical data',
  },
  {
    icon: <Heart className="h-6 w-6 text-white" />,
    bgColor: 'bg-pink-500',
    title: 'Patient',
    feature: 'Scheme Matcher',
    description: 'Smart healthcare scheme recommendations based on eligibility and medical history',
  },
];

const agentFeatures = [
  {
    icon: <BrainCircuit className="h-8 w-8 text-teal-400" />,
    title: 'Real-Time Scanning',
    description: 'Continuous data analysis to detect patterns, anomalies, and opportunities instantly',
  },
  {
    icon: <AlertTriangle className="h-8 w-8 text-teal-400" />,
    title: 'Smart Alerts',
    description: 'Prioritized notifications with AI confidence scores and actionable insights',
  },
  {
    icon: <Zap className="h-8 w-8 text-teal-400" />,
    title: 'One-Click Actions',
    description: 'Authorize AI decisions with a single click - from blocking fraud to ordering supplies',
  },
];

const stats = [
  { value: '99.2%', label: 'Fraud Detection Accuracy' },
  { value: '45%', label: 'Cost Reduction' },
  { value: '24/7', label: 'AI Monitoring' },
  { value: '10M+', label: 'Records Analyzed' },
];


export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(33,150,243,0.3),rgba(255,255,255,0))]"></div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full">
        <div className="container flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-slate-800 p-2 rounded-lg">
              <SanauraLogo className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-white">
              Sanaura
            </h1>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="bg-gradient-to-r from-teal-400 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
            >
              <Link href="/dashboard">Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 lg:py-32">
          <div className="container px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-4xl mx-auto">
              <div className="inline-flex items-center rounded-full bg-slate-800/70 px-4 py-2 mb-6 border border-slate-700">
                <Sparkles className="w-4 h-4 mr-2 text-teal-400" />
                <span className="text-sm font-medium text-slate-300">
                  AI-Powered Healthcare Intelligence Platform
                </span>
              </div>
              <h1 className="text-5xl font-extrabold font-headline tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
                Healthcare Intelligence,
                <br />
                <span className="bg-gradient-to-r from-teal-400 to-blue-500 text-transparent bg-clip-text">
                  Powered by AI
                </span>
              </h1>
              <p className="mt-6 max-w-3xl mx-auto text-lg text-slate-400 sm:text-xl">
                Revolutionizing healthcare management with real-time fraud detection,
                predictive analytics, AI diagnosis support, and intelligent scheme matching.
              </p>
              <div className="mt-10 flex justify-center gap-4">
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-teal-400 to-blue-500 text-white rounded-lg px-8 py-6 text-base font-semibold hover:opacity-90 transition-opacity"
                >
                  <Link href="/dashboard">
                    Get Started <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="bg-slate-800/70 border-slate-700 text-white rounded-lg px-8 py-6 text-base font-semibold hover:bg-slate-800"
                >
                  <Link href="#">
                    Watch Demo
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Role-Based Intelligence Section */}
        <section className="w-full py-20 lg:py-24">
          <div className="container px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-4xl font-extrabold font-headline text-white sm:text-5xl">
                Role-Based Intelligence
              </h2>
              <p className="mt-4 text-lg text-slate-400">
                Tailored dashboards for every stakeholder in healthcare
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {roles.map((role) => (
                <Card
                  key={role.title}
                  className="bg-slate-800/50 border-slate-700 p-6 flex flex-col items-start text-left hover:border-slate-600 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className={`p-3 rounded-lg ${role.bgColor} mb-4`}>
                    {role.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{role.title}</h3>
                  <p className="text-sm font-semibold text-teal-400 mb-3">{role.feature}</p>
                  <p className="text-sm text-slate-400">{role.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Intelligent AI Agent Section */}
        <section className="w-full py-20 lg:py-24 bg-background">
          <div className="container px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-4xl font-extrabold font-headline text-white sm:text-5xl">
                Intelligent AI Agent
              </h2>
              <p className="mt-4 text-lg text-slate-400">
                Autonomous decision-making at your fingertips
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {agentFeatures.map((feature) => (
                <Card
                  key={feature.title}
                  className="bg-slate-800/50 border-slate-700 p-8 text-center"
                >
                  <div className="flex justify-center mb-4">
                    <div className="p-4 rounded-lg bg-slate-700/50">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-400">{feature.description}</p>
                </Card>
              ))}
            </div>
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-teal-400 to-blue-500 text-transparent bg-clip-text mb-2">
                    {stat.value}
                  </p>
                  <p className="text-sm text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-20 lg:py-24">
          <div className="container px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-slate-800/50 rounded-2xl p-10 lg:p-16 text-center border border-slate-700">
              <h2 className="text-4xl font-extrabold font-headline text-white sm:text-5xl">
                Ready to Transform Healthcare?
              </h2>
              <p className="mt-4 text-lg text-slate-400">
                Join thousands of healthcare professionals using Sanaura's AI-powered platform
              </p>
              <div className="mt-8">
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-teal-400 to-blue-500 text-white rounded-lg px-8 text-base font-semibold hover:opacity-90 transition-opacity"
                >
                  <Link href="/dashboard">
                    Get Started Today <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        {/* About Us Section */}
        <section className="w-full py-20 lg:py-24 bg-background">
          <div className="container px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-4xl font-extrabold font-headline text-white sm:text-5xl">
                About Us
              </h2>
              <p className="mt-4 text-lg text-slate-400">
                Meet the team behind Sanaura
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="bg-slate-800/50 border-slate-700 p-6 text-center hover:border-teal-400/50 transition-colors">
                <h3 className="text-xl font-bold text-white mb-2">Kushal Swargam</h3>
                <Link
                  href="https://github.com/kushal-sw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-teal-400 hover:text-teal-300 transition-colors block mb-2"
                >
                  @kushal-sw
                </Link>
                <p className="text-xs font-medium text-slate-400 bg-slate-700/50 rounded-full px-3 py-1 inline-block">
                  Front End & API Integration
                </p>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 p-6 text-center hover:border-teal-400/50 transition-colors">
                <h3 className="text-xl font-bold text-white mb-2">Aaren</h3>
                <p className="text-xs font-medium text-slate-400 bg-slate-700/50 rounded-full px-3 py-1 inline-block">
                  Database
                </p>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 p-6 text-center hover:border-teal-400/50 transition-colors">
                <h3 className="text-xl font-bold text-white mb-2">Prathemsh</h3>
                <p className="text-xs font-medium text-slate-400 bg-slate-700/50 rounded-full px-3 py-1 inline-block">
                  Backend
                </p>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 p-6 text-center hover:border-teal-400/50 transition-colors">
                <h3 className="text-xl font-bold text-white mb-2">Manaswini</h3>
                <p className="text-xs font-medium text-slate-400 bg-slate-700/50 rounded-full px-3 py-1 inline-block">
                  UI & UX
                </p>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-8">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <SanauraLogo className="h-8 w-8" />
            <span className="text-md font-semibold text-white">
              Sanaura
            </span>
          </Link>
          <p className="text-sm text-slate-400">
            © 2025 Sanaura. AI-Powered Healthcare Intelligence Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
