import { useState } from 'react';
import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { ArrowRight, TrendingUp, Database } from 'lucide-react';
import { Progress } from '../ui/progress';

interface MergePreviewProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  acquisitionData: AcquisitionData;
}

export function MergePreview({ onNavigate, onLogout, acquisitionData }: MergePreviewProps) {
  const [confirmed, setConfirmed] = useState(false);

  // Mock data for current company
  const currentCompany = {
    name: 'TechVision Inc.',
    hrSystem: 'Workday',
    employees: 12450,
    departments: 42,
    locations: 28,
    annualCost: 180,
  };

  // Acquired company data
  const acquiredCompany = {
    name: acquisitionData.companyName || 'TechCorp Inc.',
    hrSystem: acquisitionData.hrSystem || 'ADP',
    employees: acquisitionData.employees || 150,
    departments: 18,
    locations: 12,
    annualCost: 12,
  };

  // Merged result
  const mergedResult = {
    employees: currentCompany.employees + acquiredCompany.employees,
    departments: currentCompany.departments + 16, // Some departments merge
    locations: currentCompany.locations + 10, // Some locations merge
    annualCost: currentCompany.annualCost + acquiredCompany.annualCost,
  };

  const duplicates = 12;
  const uniqueNew = acquiredCompany.employees - duplicates;
  const dataQuality = 87;

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-[#FAFAFA] text-3xl mb-2">Merge Preview</h1>
          <p className="text-[#999999]">Review the integration before finalizing</p>
        </div>

        {/* Side-by-side Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Current Company */}
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#1F1F1F] rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-[#F24E45]" />
              </div>
              <div>
                <h3 className="text-[#FAFAFA]">{currentCompany.name}</h3>
                <p className="text-sm text-[#999999]">Our System</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">HR System</span>
                <span className="text-sm text-[#FAFAFA]">{currentCompany.hrSystem}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Total Employees</span>
                <span className="text-sm text-[#FAFAFA]">{currentCompany.employees.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Departments</span>
                <span className="text-sm text-[#FAFAFA]">{currentCompany.departments}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Locations</span>
                <span className="text-sm text-[#FAFAFA]">{currentCompany.locations}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-[#999999]">Annual Cost</span>
                <span className="text-sm text-[#FAFAFA]">${currentCompany.annualCost}M</span>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex items-center justify-center">
            <ArrowRight className="w-8 h-8 text-[#999999]" />
          </div>

          {/* Acquired Company */}
          <div className="bg-[#1F1F1F] rounded-2xl border border-[#F24E45] p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-[#F24E45] to-[#FFB800] rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-[#FAFAFA]">{acquiredCompany.name}</h3>
                <p className="text-sm text-[#999999]">Acquired</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">HR System</span>
                <span className="text-sm text-[#FAFAFA]">{acquiredCompany.hrSystem}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Total Employees</span>
                <span className="text-sm text-[#FAFAFA]">{acquiredCompany.employees.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Departments</span>
                <span className="text-sm text-[#FAFAFA]">{acquiredCompany.departments}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#262626]">
                <span className="text-sm text-[#999999]">Locations</span>
                <span className="text-sm text-[#FAFAFA]">{acquiredCompany.locations}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-[#999999]">Annual Cost</span>
                <span className="text-sm text-[#FAFAFA]">${acquiredCompany.annualCost}M</span>
              </div>
            </div>
          </div>
        </div>

        {/* Merged Result */}
        <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border-2 border-emerald-500/30 rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-[#FAFAFA] text-xl">Unified Result</h3>
              <p className="text-sm text-[#999999]">After merge</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#141414]/70 backdrop-blur-sm rounded-xl p-4 border border-[#262626]">
              <div className="text-sm text-[#999999] mb-1">Total Employees</div>
              <div className="text-2xl text-[#FAFAFA] mb-1">{mergedResult.employees.toLocaleString()}</div>
              <div className="flex items-center gap-1 text-sm text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                +{acquiredCompany.employees}
              </div>
            </div>

            <div className="bg-[#141414]/70 backdrop-blur-sm rounded-xl p-4 border border-[#262626]">
              <div className="text-sm text-[#999999] mb-1">Departments</div>
              <div className="text-2xl text-[#FAFAFA] mb-1">{mergedResult.departments}</div>
              <div className="flex items-center gap-1 text-sm text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                +16
              </div>
            </div>

            <div className="bg-[#141414]/70 backdrop-blur-sm rounded-xl p-4 border border-[#262626]">
              <div className="text-sm text-[#999999] mb-1">Locations</div>
              <div className="text-2xl text-[#FAFAFA] mb-1">{mergedResult.locations}</div>
              <div className="flex items-center gap-1 text-sm text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                +10
              </div>
            </div>

            <div className="bg-[#141414]/70 backdrop-blur-sm rounded-xl p-4 border border-[#262626]">
              <div className="text-sm text-[#999999] mb-1">Annual Cost</div>
              <div className="text-2xl text-[#FAFAFA] mb-1">${mergedResult.annualCost}M</div>
              <div className="flex items-center gap-1 text-sm text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                +${acquiredCompany.annualCost}M
              </div>
            </div>
          </div>
        </div>

        {/* Deduplication Summary */}
        <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8 mb-8">
          <h3 className="text-[#FAFAFA] text-xl mb-6">Deduplication Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <div className="text-sm text-[#999999] mb-1">Duplicate employees detected</div>
              <div className="text-2xl text-[#FAFAFA]">{duplicates}</div>
            </div>
            <div>
              <div className="text-sm text-[#999999] mb-1">New unique employees</div>
              <div className="text-2xl text-[#FAFAFA]">{uniqueNew}</div>
            </div>
            <div>
              <div className="text-sm text-[#999999] mb-1">Data quality score</div>
              <div className="text-2xl text-[#FAFAFA]">{dataQuality}%</div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-[#999999]">Data Quality</span>
              <span className="text-[#FAFAFA]">{dataQuality}%</span>
            </div>
            <Progress value={dataQuality} className="h-2" />
          </div>
        </div>

        {/* Confirmation */}
        <div className="bg-[#1F1F1F] border border-[#262626] rounded-xl p-6 mb-8">
          <div className="flex items-start gap-3">
            <Checkbox
              id="confirm"
              checked={confirmed}
              onCheckedChange={(checked) => setConfirmed(checked as boolean)}
            />
            <label htmlFor="confirm" className="text-[#FAFAFA] cursor-pointer">
              I confirm this merge is approved and ready to proceed
            </label>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => onNavigate('discrepancies')} className="border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
            Go Back
          </Button>
          <Button
            onClick={() => onNavigate('merge-confirmation')}
            disabled={!confirmed}
            size="lg"
            className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
          >
            Proceed with Merge
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}