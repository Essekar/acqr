import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Zap, Database, RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  const fillDemoCredentials = () => {
    setEmail('demo@acqr.ai');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-3/5 bg-gradient-to-br from-[#F24E45] via-[#FF8142] to-[#FFB800] p-12 flex-col justify-center relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-12">
            <h1 className="text-white text-5xl mb-4">acqr</h1>
            <p className="text-white/90 text-2xl">Acquisitions on Autopilot</p>
          </div>

          <div className="space-y-6">
            {/* Benefit Card 1 */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-xl mb-2">Smart Deduplication</h3>
                  <p className="text-white/80">Automatically detect and merge duplicate employee records across systems</p>
                </div>
              </div>
            </div>

            {/* Benefit Card 2 */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-xl mb-2">Data Analysis</h3>
                  <p className="text-white/80">AI-powered insights to identify data quality issues before they become problems</p>
                </div>
              </div>
            </div>

            {/* Benefit Card 3 */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-xl mb-2">Seamless Integration</h3>
                  <p className="text-white/80">Connect to any HR system and unify your workforce data in minutes</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#0D0D0D]">
        <div className="w-full max-w-md">
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-lg p-8">
            <h2 className="text-[#FAFAFA] text-2xl mb-2">Welcome Back</h2>
            <p className="text-[#999999] mb-8">Sign in to your account to continue</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm text-[#FAFAFA] mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#999999]" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="pl-10 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm text-[#FAFAFA] mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#999999]" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#999999] hover:text-[#FAFAFA]"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <label htmlFor="remember" className="text-sm text-[#FAFAFA] cursor-pointer">
                    Remember me
                  </label>
                </div>
                <a href="#" className="text-sm text-[#F24E45] hover:text-[#FFB800]">
                  Forgot password?
                </a>
              </div>

              {/* Sign In Button */}
              <Button type="submit" className="w-full bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0">
                Sign In
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#262626]"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-[#141414] text-[#999999]">Demo Account</span>
              </div>
            </div>

            {/* Demo Info Box */}
            <div className="bg-[#1F1F1F] border-l-4 border-[#F24E45] p-4 rounded-r-lg">
              <p className="text-sm text-[#FAFAFA] mb-2">Demo Account Credentials:</p>
              <p className="text-sm text-[#999999]">Email: demo@acqr.ai</p>
              <p className="text-sm text-[#999999] mb-3">Password: password123</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemoCredentials}
                className="w-full border-[#262626] text-[#F24E45] hover:bg-[#1F1F1F]"
              >
                Use Demo Credentials
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}