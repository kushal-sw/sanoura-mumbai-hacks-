'use client';
import Link from 'next/link';
import { ArrowLeft, Building, Box, Stethoscope, Heart, Mail, Lock } from 'lucide-react';
import { SanauraLogo } from '@/components/sanaura/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import type { Role } from '@/lib/data';

const roles: {
  name: Role;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    name: 'Government Officer',
    icon: <Building className="w-5 h-5" />,
    description: 'Access policy management and fraud detection',
  },
  {
    name: 'Hospital Admin',
    icon: <Box className="w-5 h-5" />,
    description: 'Manage resources and predictive inventory',
  },
  {
    name: 'Doctor',
    icon: <Stethoscope className="w-5 h-5" />,
    description: 'Patient management with AI diagnosis support',
  },
  {
    name: 'Patient',
    icon: <Heart className="w-5 h-5" />,
    description: 'View records and discover eligible schemes',
  },
];

type LoginPageProps = {
    onLogin: (isAuthenticated: boolean) => void;
    selectedRole: Role;
    setRole: (role: Role) => void;
}

export default function LoginPage({ onLogin, selectedRole, setRole }: LoginPageProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(33,150,243,0.1),rgba(255,255,255,0))]"></div>
      
      <header>
        <Button variant="link" asChild className="text-sm text-slate-300 hover:text-white">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-slate-800/50 border border-slate-700 rounded-2xl shadow-2xl p-8 grid lg:grid-cols-2 gap-8">
          {/* Left Side: Role Selection */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-slate-800 p-2 rounded-lg">
                <SanauraLogo className="h-7 w-7" />
              </div>
              <h1 className="text-xl font-bold text-white">Sanaura</h1>
            </div>
            <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
            <p className="text-slate-400 mt-1 mb-6">Select your role to continue</p>
            <div className="space-y-3">
              {roles.map((role) => (
                <button
                  key={role.name}
                  onClick={() => setRole(role.name)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-colors duration-200 flex items-start gap-4 ${
                    selectedRole === role.name
                      ? 'bg-blue-500/10 border-blue-500'
                      : 'bg-slate-800 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <div className={`mt-1 p-2 rounded-md ${ selectedRole === role.name ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-300'}`}>
                    {role.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{role.name}</h3>
                    <p className="text-sm text-slate-400">{role.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Side: Login Form */}
          <div className="flex flex-col justify-center">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-300" htmlFor="email">
                  Email Address
                </label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input id="email" type="email" placeholder="your@email.com" className="pl-10 bg-slate-700/50 border-slate-600 focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300" htmlFor="password">
                  Password
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input id="password" type="password" placeholder="Enter your password" className="pl-10 bg-slate-700/50 border-slate-600 focus:border-blue-500" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember-me" className="border-slate-600 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500" />
                <label htmlFor="remember-me" className="text-sm text-slate-400">
                  Remember me
                </label>
              </div>
              <Link href="#" className="text-sm text-green-400 hover:text-green-300">
                Forgot password?
              </Link>
            </div>
            <Button
              size="lg"
              className="w-full mt-6 bg-slate-600 hover:bg-slate-500 text-white font-semibold"
              onClick={() => onLogin(true)}
            >
              Sign In <ArrowLeft className="ml-2 h-4 w-4 transform rotate-180" />
            </Button>
            <Button variant="link" className="mt-4 text-slate-400">
              Demo Credentials
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
