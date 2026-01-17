import { useState } from 'react';
import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { ArrowRight, Building2, Database } from 'lucide-react';
import { HRSystemLoginModal } from '../HRSystemLoginModal';

interface AcquisitionSetupProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  updateAcquisitionData: (data: Partial<AcquisitionData>) => void;
}

export function AcquisitionSetup({ onNavigate, onLogout, updateAcquisitionData }: AcquisitionSetupProps) {
  const [companyName, setCompanyName] = useState('');
  const [employees, setEmployees] = useState('');
  const [hrSystem, setHrSystem] = useState('');
  const [hasAdminAccess, setHasAdminAccess] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const hrSystems = [
    { value: 'workday', label: 'Workday', icon: '🏢' },
    { value: 'adp', label: 'ADP Workforce Now', icon: '📊' },
    { value: 'sap', label: 'SAP SuccessFactors', icon: '💼' },
    { value: 'bamboohr', label: 'BambooHR', icon: '🌿' },
    { value: 'gusto', label: 'Gusto', icon: '💰' },
    { value: 'oracle', label: 'Oracle HCM', icon: '🗄️' },
  ];

  const handleRequestAccess = () => {
    if (companyName && employees && hrSystem && hasAdminAccess) {
      updateAcquisitionData({
        companyName,
        employees: parseInt(employees),
        hrSystem: hrSystems.find(h => h.value === hrSystem)?.label || hrSystem,
        issues: 23,
        criticalIssues: 3,
      });
      setShowLoginModal(true);
    }
  };

  const handleLoginComplete = () => {
    setShowLoginModal(false);
    onNavigate('data-sync');
  };

  const isFormValid = companyName && employees && hrSystem && hasAdminAccess;

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-[#FAFAFA] text-3xl mb-2">New Acquisition</h1>
          <p className="text-[#999999]">Tell us about the company you're acquiring</p>
        </div>

        <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8">
          <div className="space-y-6">
            {/* Company Name */}
            <div>
              <Label htmlFor="company-name" className="text-[#FAFAFA]">Target Company Name</Label>
              <div className="relative mt-2">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#999999]" />
                <Input
                  id="company-name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., TechCorp Inc."
                  className="pl-10 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
                />
              </div>
            </div>

            {/* Employees */}
            <div>
              <Label htmlFor="employees" className="text-[#FAFAFA]">Approximate Employees</Label>
              <Input
                id="employees"
                type="number"
                value={employees}
                onChange={(e) => setEmployees(e.target.value)}
                placeholder="500"
                className="mt-2 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA] placeholder:text-[#999999]"
              />
              <p className="text-sm text-[#999999] mt-1">This helps us estimate data volume</p>
            </div>

            {/* HR System */}
            <div>
              <Label htmlFor="hr-system" className="text-[#FAFAFA]">HR System</Label>
              <Select value={hrSystem} onValueChange={setHrSystem}>
                <SelectTrigger className="mt-2 bg-[#1F1F1F] border-[#262626] text-[#FAFAFA]">
                  <SelectValue placeholder="Select HR System..." />
                </SelectTrigger>
                <SelectContent className="bg-[#141414] border-[#262626]">
                  {hrSystems.map((system) => (
                    <SelectItem key={system.value} value={system.value} className="text-[#FAFAFA] focus:bg-[#1F1F1F]">
                      <span className="flex items-center gap-2">
                        <span>{system.icon}</span>
                        <span>{system.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-[#999999] mt-1">We'll connect to this system</p>
            </div>

            {/* Authorization */}
            <div className="bg-[#1F1F1F] border border-[#262626] rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="admin-access"
                  checked={hasAdminAccess}
                  onCheckedChange={(checked) => setHasAdminAccess(checked as boolean)}
                />
                <div>
                  <label
                    htmlFor="admin-access"
                    className="text-sm text-[#FAFAFA] cursor-pointer"
                  >
                    I have admin access to the target HR system
                  </label>
                  <p className="text-sm text-[#999999] mt-1">
                    You'll need to authorize our connection
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#262626]">
            <Button variant="outline" onClick={() => onNavigate('dashboard')} className="border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
              Cancel
            </Button>
            <div className="flex items-center gap-3">
              <Button variant="ghost" className="text-[#999999] hover:text-[#FAFAFA] hover:bg-[#1F1F1F]">Save as draft</Button>
              <Button
                onClick={handleRequestAccess}
                disabled={!isFormValid}
                className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
              >
                Request Admin Access
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* HR System Login Modal */}
      {showLoginModal && (
        <HRSystemLoginModal
          hrSystem={hrSystems.find(h => h.value === hrSystem)?.label || hrSystem}
          onClose={() => setShowLoginModal(false)}
          onComplete={handleLoginComplete}
        />
      )}
    </DashboardLayout>
  );
}