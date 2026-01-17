import { useState } from 'react';
import { X, Edit2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';

interface Issue {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  count: string;
  affected: string[];
}

interface DuplicatePair {
  winnerCandidateId: string;
  loserCandidateId: string;
  aName: string;
  bName: string;
  confidence: number;
  reasons: string[];
  conflicts: string[];
}

interface IssueResolutionModalProps {
  issue?: Issue;
  isOpen: boolean;
  onClose: () => void;
  onResolve?: () => void;
  duplicatePair?: DuplicatePair;
  onResolved?: () => void;
}

export function IssueResolutionModal({ issue, isOpen, onClose, onResolve, duplicatePair, onResolved }: IssueResolutionModalProps) {
  const [selectedOption, setSelectedOption] = useState<'auto' | 'manual' | 'import'>('auto');
  const [isLoading, setIsLoading] = useState(false);

  const mockEmployees = [
    { id: 'emp_001', name: 'John Doe', email: 'john.doe@techcorp.com', reviewed: false },
    { id: 'emp_002', name: 'Jane Smith', email: 'jane.smith@techcorp.com', reviewed: false },
    { id: 'emp_003', name: 'Mike Johnson', email: 'mike.johnson@techcorp.com', reviewed: false },
    { id: 'emp_004', name: 'Sarah Williams', email: 'sarah.williams@techcorp.com', reviewed: false },
    { id: 'emp_005', name: 'Tom Brown', email: 'tom.brown@techcorp.com', reviewed: false },
  ];

  const handleApproveMerge = async () => {
    if (!duplicatePair) return;

    setIsLoading(true);
    try {
      const response = await fetch('/merge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          winner_id: duplicatePair.winnerCandidateId,
          loser_id: duplicatePair.loserCandidateId,
          mode: 'reviewed',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to approve merge');
      }

      onClose();
      if (onResolved) {
        onResolved();
      }
    } catch (error) {
      console.error('Error approving merge:', error);
      alert('Failed to approve merge. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectMatch = async () => {
    if (!duplicatePair) return;

    setIsLoading(true);
    try {
      const response = await fetch('/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          a_id: duplicatePair.winnerCandidateId,
          b_id: duplicatePair.loserCandidateId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject match');
      }

      onClose();
      if (onResolved) {
        onResolved();
      }
    } catch (error) {
      console.error('Error rejecting match:', error);
      alert('Failed to reject match. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsReviewed = () => {
    if (onResolve) {
      onResolve();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#141414] border border-[#262626] rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[#141414] border-b border-[#262626] p-6 flex items-center justify-between">
          <div>
            <h2 className="text-[#FAFAFA] text-2xl mb-1">
              {duplicatePair ? `Review Duplicate: ${duplicatePair.aName} & ${duplicatePair.bName}` : `Review: ${issue?.title}`}
            </h2>
            <p className="text-[#999999]">
              {duplicatePair ? `Confidence: ${(duplicatePair.confidence * 100).toFixed(0)}%` : issue?.count}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#999999] hover:text-[#FAFAFA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {duplicatePair ? (
            <>
              {/* Duplicate Pair Information */}
              <div className="mb-6">
                <Label className="mb-3 block text-[#FAFAFA]">Candidate Accounts</Label>
                <div className="space-y-3">
                  <div className="p-4 border border-[#262626] rounded-lg">
                    <div className="text-[#FAFAFA] mb-1">Candidate A: {duplicatePair.aName}</div>
                    <div className="text-sm text-[#999999]">ID: {duplicatePair.winnerCandidateId}</div>
                  </div>
                  <div className="p-4 border border-[#262626] rounded-lg">
                    <div className="text-[#FAFAFA] mb-1">Candidate B: {duplicatePair.bName}</div>
                    <div className="text-sm text-[#999999]">ID: {duplicatePair.loserCandidateId}</div>
                  </div>
                </div>
              </div>

              {/* Reasons */}
              {duplicatePair.reasons.length > 0 && (
                <div className="mb-6">
                  <Label className="mb-3 block text-[#FAFAFA]">Match Reasons</Label>
                  <ul className="space-y-2">
                    {duplicatePair.reasons.map((reason, index) => (
                      <li key={index} className="text-sm text-[#999999] flex items-start gap-2">
                        <span className="text-[#F24E45]">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Conflicts */}
              {duplicatePair.conflicts.length > 0 && (
                <div>
                  <Label className="mb-3 block text-[#FAFAFA]">Conflicts</Label>
                  <ul className="space-y-2">
                    {duplicatePair.conflicts.map((conflict, index) => (
                      <li key={index} className="text-sm text-[#FFB800] flex items-start gap-2">
                        <span>⚠</span>
                        <span>{conflict}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Options */}
              <div className="mb-6">
                <Label className="mb-3 block text-[#FAFAFA]">Resolution Options</Label>
                <div className="space-y-3">
                  <label className="flex items-start gap-3 p-4 border-2 border-[#262626] rounded-lg cursor-pointer hover:border-[#F24E45] transition-colors">
                    <input
                      type="radio"
                      name="resolution"
                      value="auto"
                      checked={selectedOption === 'auto'}
                      onChange={() => setSelectedOption('auto')}
                      className="mt-1"
                    />
                    <div>
                      <div className="text-[#FAFAFA] mb-1">Auto-fix: Mark as reviewed (no fix available)</div>
                      <div className="text-sm text-[#999999]">
                        Acknowledge the issue and proceed with merge
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 border-2 border-[#262626] rounded-lg cursor-pointer hover:border-[#F24E45] transition-colors">
                    <input
                      type="radio"
                      name="resolution"
                      value="manual"
                      checked={selectedOption === 'manual'}
                      onChange={() => setSelectedOption('manual')}
                      className="mt-1"
                    />
                    <div>
                      <div className="text-[#FAFAFA] mb-1">Manually edit each record</div>
                      <div className="text-sm text-[#999999]">
                        Review and edit affected employee records one by one
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 border-2 border-[#262626] rounded-lg cursor-pointer hover:border-[#F24E45] transition-colors">
                    <input
                      type="radio"
                      name="resolution"
                      value="import"
                      checked={selectedOption === 'import'}
                      onChange={() => setSelectedOption('import')}
                      className="mt-1"
                    />
                    <div>
                      <div className="text-[#FAFAFA] mb-1">Import from another source</div>
                      <div className="text-sm text-[#999999]">
                        Upload a CSV file with the missing information
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Affected Employees Table */}
              <div>
                <Label className="mb-3 block text-[#FAFAFA]">Affected Employees</Label>
                <div className="border border-[#262626] rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-[#1F1F1F]">
                      <tr>
                        <th className="text-left py-3 px-4 text-xs text-[#999999] uppercase">
                          Employee ID
                        </th>
                        <th className="text-left py-3 px-4 text-xs text-[#999999] uppercase">Name</th>
                        <th className="text-left py-3 px-4 text-xs text-[#999999] uppercase">Email</th>
                        <th className="text-left py-3 px-4 text-xs text-[#999999] uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#262626]">
                      {mockEmployees.map((employee) => (
                        <tr key={employee.id} className="hover:bg-[#1F1F1F]">
                          <td className="py-3 px-4 text-sm text-[#FAFAFA]">{employee.id}</td>
                          <td className="py-3 px-4 text-sm text-[#FAFAFA]">{employee.name}</td>
                          <td className="py-3 px-4 text-sm text-[#999999]">{employee.email}</td>
                          <td className="py-3 px-4">
                            <button className="text-[#F24E45] hover:text-[#FFB800]">
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-sm text-[#999999] mt-2">
                  Showing 5 of {issue?.count.split(' ')[0]} employees
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-[#1F1F1F] border-t border-[#262626] p-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="border-[#262626] text-[#FAFAFA] hover:bg-[#141414]" disabled={isLoading}>
            Cancel
          </Button>
          {duplicatePair ? (
            <>
              <Button
                onClick={handleRejectMatch}
                variant="outline"
                className="border-[#262626] text-[#F24E45] hover:bg-[#141414]"
                disabled={isLoading}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject Match
              </Button>
              <Button
                onClick={handleApproveMerge}
                className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
                disabled={isLoading}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Merge
              </Button>
            </>
          ) : (
            <Button
              onClick={handleMarkAsReviewed}
              className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark as Reviewed
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}