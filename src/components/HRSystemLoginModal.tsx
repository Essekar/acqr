import { useState } from 'react';
import { X, Lock, Mail, Database } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';

interface HRSystemLoginModalProps {
  hrSystem: string;
  onClose: () => void;
  onComplete: () => void;
}

export function HRSystemLoginModal({ hrSystem, onClose, onComplete }: HRSystemLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [trustDevice, setTrustDevice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login
    setTimeout(() => {
      onComplete();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-2xl max-w-md w-full relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#999999] hover:text-[#FAFAFA] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          {/* HR System Logo */}
          <div className="w-20 h-20 bg-[#1F1F1F] rounded-2xl mx-auto mb-6 flex items-center justify-center">
            <Database className="w-10 h-10 text-[#F24E45]" />
          </div>

          {/* Header */}
          <h2 className="text-[#FAFAFA] text-2xl text-center mb-2">Sign in to {hrSystem}</h2>
          <p className="text-[#999999] text-center mb-6">
            We need admin access to your HR system
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-[#FAFAFA]">Email / Username</Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@company.com"
                  className="pl-10 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-[#FAFAFA]">Password</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="trust"
                checked={trustDevice}
                onCheckedChange={(checked) => setTrustDevice(checked as boolean)}
              />
              <label htmlFor="trust" className="text-sm text-[#FAFAFA] cursor-pointer">
                Trust this device
              </label>
            </div>

            {/* Info Box */}
            <div className="bg-[#1F1F1F] border border-[#262626] rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Lock className="w-5 h-5 text-[#F24E45] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[#FAFAFA] mb-1">🔒 Your credentials are secure</p>
                  <p className="text-sm text-[#999999]">
                    We use OAuth to safely connect without storing passwords
                  </p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0">
                Sign In
              </Button>
            </div>
          </form>

          {/* Footer */}
          <p className="text-sm text-[#999999] text-center mt-6">
            Don't have {hrSystem} access? Contact your HR admin
          </p>
        </div>
      </div>
    </div>
  );
}