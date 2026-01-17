import { useEffect, useState } from 'react';
import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { CheckCircle, Loader2, Circle, Mail, Shield, CreditCard, CheckSquare } from 'lucide-react';

interface MergeConfirmationProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  acquisitionData: AcquisitionData;
}

interface Step {
  id: number;
  text: string;
  status: 'completed' | 'in-progress' | 'pending';
}

interface PostMergeAction {
  id: string;
  icon: any;
  title: string;
  description: string;
  checked: boolean;
}

export function MergeConfirmation({ onNavigate, onLogout, acquisitionData }: MergeConfirmationProps) {
  const [progress, setProgress] = useState(0);
  const [steps, setSteps] = useState<Step[]>([
    { id: 1, text: 'Validating data', status: 'pending' },
    { id: 2, text: 'Deduplicating records', status: 'pending' },
    { id: 3, text: 'Merging employee records', status: 'pending' },
    { id: 4, text: 'Syncing to Workday', status: 'pending' },
    { id: 5, text: 'Generating post-merge tasks', status: 'pending' },
  ]);

  const [postMergeActions, setPostMergeActions] = useState<PostMergeAction[]>([
    {
      id: '1',
      icon: Mail,
      title: 'Send Onboarding Offers',
      description: 'Generate and send offer letters to new employees',
      checked: true,
    },
    {
      id: '2',
      icon: Shield,
      title: 'IT Provisioning',
      description: 'Create accounts and send setup instructions',
      checked: true,
    },
    {
      id: '3',
      icon: CreditCard,
      title: 'Finance & Payroll',
      description: 'Set up payroll configuration and benefits',
      checked: false,
    },
    {
      id: '4',
      icon: CheckSquare,
      title: 'Compliance Review',
      description: 'Schedule GDPR, SOC2, and HIPAA compliance checks',
      checked: false,
    },
  ]);

  const [mergeComplete, setMergeComplete] = useState(false);

  useEffect(() => {
    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setMergeComplete(true);
          return 100;
        }
        return prev + 1;
      });
    }, 50);

    // Update steps based on progress
    const stepInterval = setInterval(() => {
      setSteps((prevSteps) => {
        const newSteps = [...prevSteps];
        const currentProgress = progress;

        if (currentProgress >= 20 && newSteps[0].status !== 'completed') {
          newSteps[0] = { ...newSteps[0], status: 'completed' };
        }
        if (currentProgress >= 40 && newSteps[1].status !== 'completed') {
          newSteps[1] = { ...newSteps[1], status: 'completed' };
        }
        if (currentProgress >= 60 && newSteps[2].status !== 'completed') {
          newSteps[2] = { ...newSteps[2], status: 'completed' };
        }
        if (currentProgress >= 80 && newSteps[3].status !== 'completed') {
          newSteps[3] = { ...newSteps[3], status: 'completed' };
        }
        if (currentProgress >= 95 && newSteps[4].status !== 'completed') {
          newSteps[4] = { ...newSteps[4], status: 'completed' };
        }

        // Set in-progress status
        if (currentProgress < 20) {
          newSteps[0] = { ...newSteps[0], status: 'in-progress' };
        } else if (currentProgress < 40) {
          newSteps[1] = { ...newSteps[1], status: 'in-progress' };
        } else if (currentProgress < 60) {
          newSteps[2] = { ...newSteps[2], status: 'in-progress' };
        } else if (currentProgress < 80) {
          newSteps[3] = { ...newSteps[3], status: 'in-progress' };
        } else if (currentProgress < 95) {
          newSteps[4] = { ...newSteps[4], status: 'in-progress' };
        }

        return newSteps;
      });
    }, 50);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
  }, [progress]);

  const toggleAction = (id: string) => {
    setPostMergeActions((prev) =>
      prev.map((action) => (action.id === id ? { ...action, checked: !action.checked } : action))
    );
  };

  const hasSelectedActions = postMergeActions.some((action) => action.checked);

  const handleComplete = () => {
    onNavigate('integration-complete');
  };

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-3xl mx-auto">
        {/* Success Icon & Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-900/30 rounded-full mb-4 border border-emerald-500/30">
            <CheckCircle className="w-12 h-12 text-emerald-500" />
          </div>
          <h1 className="text-[#FAFAFA] text-3xl mb-2">Merge in Progress</h1>
          <p className="text-[#999999]">
            Integrating {acquisitionData.companyName || 'TechCorp Inc.'} into TechVision Inc.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8 mb-8">
          <div className="space-y-4">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  {step.status === 'completed' ? (
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                  ) : step.status === 'in-progress' ? (
                    <Loader2 className="w-6 h-6 text-[#F24E45] animate-spin" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#999999]" />
                  )}
                </div>
                <p
                  className={`flex-1 ${
                    step.status === 'pending' ? 'text-[#999999]' : 'text-[#FAFAFA]'
                  }`}
                >
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Post-Merge Actions */}
        {mergeComplete && (
          <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8 mb-8 animate-in fade-in duration-500">
            <div className="mb-6">
              <h2 className="text-[#FAFAFA] text-2xl mb-2">What's next?</h2>
              <p className="text-[#999999]">Select actions to take after merge</p>
            </div>

            <div className="space-y-4">
              {postMergeActions.map((action) => {
                const Icon = action.icon;
                return (
                  <div
                    key={action.id}
                    className={`border-2 rounded-xl p-5 transition-all cursor-pointer ${
                      action.checked
                        ? 'border-[#F24E45] bg-[#1F1F1F]'
                        : 'border-[#262626] hover:border-[#999999]'
                    }`}
                    onClick={() => toggleAction(action.id)}
                  >
                    <div className="flex items-start gap-4">
                      <Checkbox
                        id={action.id}
                        checked={action.checked}
                        onCheckedChange={() => toggleAction(action.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="w-10 h-10 bg-[#141414] border border-[#262626] rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-[#999999]" />
                      </div>
                      <div className="flex-1">
                        <label
                          htmlFor={action.id}
                          className="text-[#FAFAFA] mb-1 cursor-pointer block"
                        >
                          {action.title}
                        </label>
                        <p className="text-sm text-[#999999]">{action.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        {mergeComplete && (
          <div className="flex items-center justify-between">
            <Button variant="outline" className="border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">Skip for now</Button>
            <Button
              onClick={handleComplete}
              disabled={!hasSelectedActions}
              size="lg"
              className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
            >
              Complete Integration
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}