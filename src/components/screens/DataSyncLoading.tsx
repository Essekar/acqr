import { useEffect, useState } from 'react';
import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { CheckCircle, Loader2, Circle } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { SimulateResponse } from '../../types';

interface DataSyncLoadingProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  acquisitionData: AcquisitionData;
}

interface Step {
  id: number;
  text: string;
  status: 'completed' | 'in-progress' | 'pending';
  time?: string;
  detail?: string;
}

export function DataSyncLoading({ onNavigate, onLogout, acquisitionData }: DataSyncLoadingProps) {
  const [progress, setProgress] = useState(0);
  const [steps, setSteps] = useState<Step[]>([
    { id: 1, text: 'Connecting to ADP API', status: 'pending' },
    { id: 2, text: 'Extracting employee records', status: 'pending' },
    { id: 3, text: 'Analyzing organizational structure', status: 'pending' },
    { id: 4, text: 'Running deduplication', status: 'pending' },
    { id: 5, text: 'Generating recommendations', status: 'pending' },
  ]);

  useEffect(() => {
    // Run simulation in the background
    runSimulation();

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          // Navigate to next screen after completion
          setTimeout(() => {
            onNavigate('discrepancies');
          }, 1000);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    async function runSimulation() {
      try {
        // First load the data
        await apiFetch('/api/load', { method: 'POST' });
        // Then run simulation
        await apiFetch<SimulateResponse>('/api/simulate', { method: 'POST' });
      } catch (error) {
        console.error('Simulation failed:', error);
      }
    }

    // Update steps based on progress
    const stepInterval = setInterval(() => {
      setSteps((prevSteps) => {
        const newSteps = [...prevSteps];
        const currentProgress = progress;

        if (currentProgress >= 20 && newSteps[0].status !== 'completed') {
          newSteps[0] = { ...newSteps[0], status: 'completed', time: '2 seconds ago' };
        }
        if (currentProgress >= 40 && newSteps[1].status !== 'completed') {
          newSteps[1] = {
            ...newSteps[1],
            status: 'completed',
            time: 'Just now',
            detail: `(${acquisitionData.employees || 150} found)`,
          };
        }
        if (currentProgress >= 60 && newSteps[2].status !== 'completed') {
          newSteps[2] = { ...newSteps[2], status: 'completed', time: 'Just now' };
        }
        if (currentProgress >= 80 && newSteps[3].status !== 'completed') {
          newSteps[3] = { ...newSteps[3], status: 'completed', time: 'Just now' };
        }
        if (currentProgress >= 95 && newSteps[4].status !== 'completed') {
          newSteps[4] = { ...newSteps[4], status: 'completed', time: 'Just now' };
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
    }, 100);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    };
  }, [progress, onNavigate, acquisitionData.employees]);

  const radius = 75;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-[#FAFAFA] text-3xl mb-2">
            Analyzing {acquisitionData.companyName || 'TechCorp Inc.'}
          </h1>
          <p className="text-[#999999]">
            Connecting to {acquisitionData.hrSystem || 'ADP'} and syncing employee data...
          </p>
        </div>

        {/* Progress Circle */}
        <div className="flex justify-center mb-12">
          <div className="relative">
            <svg className="transform -rotate-90" width="200" height="200">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#e5e7eb"
                strokeWidth="12"
                fill="none"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="url(#gradient)"
                strokeWidth="12"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F24E45" />
                  <stop offset="100%" stopColor="#FFB800" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl text-[#FAFAFA]">{Math.round(progress)}%</span>
            </div>
          </div>
        </div>

        {/* Steps Timeline */}
        <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-sm p-8">
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-start gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 mt-1">
                  {step.status === 'completed' ? (
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                  ) : step.status === 'in-progress' ? (
                    <Loader2 className="w-6 h-6 text-[#F24E45] animate-spin" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#999999]" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p
                      className={`${
                        step.status === 'pending' ? 'text-[#999999]' : 'text-[#FAFAFA]'
                      }`}
                    >
                      {step.text} {step.detail && <span className="text-[#999999]">{step.detail}</span>}
                    </p>
                    {step.time && <span className="text-sm text-[#999999]">{step.time}</span>}
                  </div>

                  {/* Progress bar for in-progress step */}
                  {step.status === 'in-progress' && (
                    <div className="mt-2 w-full bg-[#1F1F1F] rounded-full h-1.5">
                      <div
                        className="bg-gradient-to-r from-[#F24E45] to-[#FFB800] h-1.5 rounded-full transition-all duration-300"
                        style={{ width: '60%' }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Info Card */}
        <div className="mt-8 bg-[#1F1F1F] border border-[#262626] rounded-xl p-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl text-[#FAFAFA] mb-1">
                {acquisitionData.employees || 150}
              </div>
              <div className="text-sm text-[#999999]">Data synced</div>
            </div>
            <div>
              <div className="text-2xl text-[#FAFAFA] mb-1">
                {progress < 100 ? 'In Progress' : 'Complete'}
              </div>
              <div className="text-sm text-[#999999]">Status</div>
            </div>
            <div>
              <div className="text-2xl text-[#FAFAFA] mb-1">
                {Math.max(0, Math.round((100 - progress) * 0.3))}s
              </div>
              <div className="text-sm text-[#999999]">Estimated time</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}