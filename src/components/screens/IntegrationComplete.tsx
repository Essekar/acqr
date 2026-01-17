import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Button } from '../ui/button';
import { CheckCircle, FileText, Users, RefreshCw, Clock } from 'lucide-react';

interface IntegrationCompleteProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  acquisitionData: AcquisitionData;
}

export function IntegrationComplete({ onNavigate, onLogout, acquisitionData }: IntegrationCompleteProps) {
  const duplicatesResolved = 12;
  const employeesAdded = (acquisitionData.employees || 150) - duplicatesResolved;
  const totalDepartments = 58;
  const totalWorkforce = 12600;
  const dataQuality = 87;

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-emerald-900/30 border-2 border-emerald-500/30 rounded-full mb-6 animate-in zoom-in duration-500">
            <CheckCircle className="w-16 h-16 text-emerald-500" />
          </div>
          <h1 className="text-[#FAFAFA] text-4xl mb-3">Integration Complete! ✓</h1>
          <p className="text-[#999999] text-lg">
            {acquisitionData.companyName || 'TechCorp Inc.'} successfully merged into TechVision Inc.
          </p>
        </div>

        {/* Summary Stats Card */}
        <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border-2 border-emerald-500/30 rounded-2xl p-8 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="text-3xl text-emerald-400 mb-1">{employeesAdded}</div>
              <div className="text-sm text-emerald-200">Employees added</div>
            </div>
            <div className="text-center">
              <div className="text-3xl text-emerald-400 mb-1">{duplicatesResolved}</div>
              <div className="text-sm text-emerald-200">Duplicates resolved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl text-emerald-400 mb-1">{totalDepartments}</div>
              <div className="text-sm text-emerald-200">Total departments</div>
            </div>
            <div className="text-center">
              <div className="text-3xl text-emerald-400 mb-1">{totalWorkforce.toLocaleString()}</div>
              <div className="text-sm text-emerald-200">Total workforce</div>
            </div>
            <div className="text-center">
              <div className="text-3xl text-emerald-400 mb-1">{dataQuality}%</div>
              <div className="text-sm text-emerald-200">Data quality</div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* View Integration Report */}
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-6 hover:border-[#F24E45] transition-all">
            <div className="w-12 h-12 bg-[#1F1F1F] rounded-xl flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-[#F24E45]" />
            </div>
            <h3 className="text-[#FAFAFA] mb-2">View Integration Report</h3>
            <p className="text-sm text-[#999999] mb-4">
              See detailed analytics and insights from the merge
            </p>
            <Button variant="outline" className="w-full border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
              View Report
            </Button>
          </div>

          {/* Manage New Employees */}
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-6 hover:border-[#F24E45] transition-all">
            <div className="w-12 h-12 bg-[#1F1F1F] rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-[#FFB800]" />
            </div>
            <h3 className="text-[#FAFAFA] mb-2">Manage New Employees</h3>
            <p className="text-sm text-[#999999] mb-4">
              Review and manage the {employeesAdded} new employees
            </p>
            <Button variant="outline" className="w-full border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
              View Employees
            </Button>
          </div>

          {/* Start Another Acquisition */}
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-6 hover:border-[#F24E45] transition-all">
            <div className="w-12 h-12 bg-gradient-to-br from-[#F24E45] to-[#FFB800] rounded-xl flex items-center justify-center mb-4">
              <RefreshCw className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-[#FAFAFA] mb-2">Start Another Acquisition</h3>
            <p className="text-sm text-[#999999] mb-4">
              Ready to integrate another company?
            </p>
            <Button
              variant="outline"
              className="w-full border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]"
              onClick={() => onNavigate('acquisition-setup')}
            >
              New Acquisition
            </Button>
          </div>
        </div>

        {/* Integration Timeline (Collapsible) */}
        <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8 mb-8">
          <h3 className="text-[#FAFAFA] text-xl mb-6">Integration Timeline</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-[#262626]">
              <Clock className="w-5 h-5 text-[#999999] flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">Integration started</span>
                  <span className="text-sm text-[#999999]">Nov 16, 2025 8:00 PM</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 pb-4 border-b border-[#262626]">
              <Clock className="w-5 h-5 text-[#999999] flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">Duration</span>
                  <span className="text-sm text-[#999999]">2 minutes 34 seconds</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">Completed</span>
                  <span className="text-sm text-[#999999]">Nov 16, 2025 8:02 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps Info */}
        <div className="bg-[#1F1F1F] border border-[#262626] rounded-xl p-6 mb-8">
          <h4 className="text-[#FAFAFA] mb-2">Next Steps</h4>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 text-sm text-[#999999]">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-500" />
              <span>Onboarding emails will be sent to {employeesAdded} new employees</span>
            </li>
            <li className="flex items-start gap-2 text-sm text-[#999999]">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-500" />
              <span>IT provisioning tasks have been created for new user accounts</span>
            </li>
            <li className="flex items-start gap-2 text-sm text-[#999999]">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-500" />
              <span>HR team will be notified to review benefits enrollment</span>
            </li>
          </ul>
        </div>

        {/* Bottom Button */}
        <div className="text-center">
          <Button
            onClick={() => onNavigate('dashboard')}
            size="lg"
            className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}