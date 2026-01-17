import { useState, useEffect } from 'react';
import { Screen, AcquisitionData } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AlertTriangle, Zap, Info, ArrowRight, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { IssueResolutionModal } from '../IssueResolutionModal';
import { apiFetch, ApiError } from '../../api';
import { Duplicate, DuplicatesListResponse, MergeResponse, MergeRequest } from '../../types';

interface DiscrepanciesIssuesProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  acquisitionData: AcquisitionData;
}

interface Issue {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  count: string;
  affected: string[];
  helper?: string;
  resolved: boolean;
  expandable?: boolean;
  details?: string[];
}

export function DiscrepanciesIssues({ onNavigate, onLogout, acquisitionData }: DiscrepanciesIssuesProps) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedDuplicate, setSelectedDuplicate] = useState<Duplicate | null>(null);
  const [duplicates, setDuplicates] = useState<Duplicate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mergingId, setMergingId] = useState<string | null>(null);

  // Fetch duplicates on mount
  useEffect(() => {
    fetchDuplicates();
  }, []);

  const fetchDuplicates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<DuplicatesListResponse>('/duplicates');
      setDuplicates(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to load duplicates');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoMerge = async (duplicate: Duplicate) => {
    setMergingId(duplicate.id);
    try {
      const mergeRequest: MergeRequest = {
        winner_id: duplicate.winner_id,
        loser_id: duplicate.loser_id,
        mode: 'auto',
      };
      await apiFetch<MergeResponse>('/merge', {
        method: 'POST',
        body: JSON.stringify(mergeRequest),
      });
      // Refresh the list
      await fetchDuplicates();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to merge duplicates');
    } finally {
      setMergingId(null);
    }
  };

  const handleResolveIssue = async (issueId: string) => {
    const duplicate = getDuplicateById(issueId);
    if (duplicate) {
      await handleAutoMerge(duplicate);
    }
  };

  // Convert duplicates to issues format for display
  const duplicatesToIssues = (dups: Duplicate[]): Issue[] => {
    return dups.map((dup) => {
      const severity: 'critical' | 'warning' | 'info' =
        dup.bucket === 'AUTO_MERGE' ? 'info' : dup.bucket === 'NEEDS_HUMAN' ? 'warning' : 'critical';

      const title = `Duplicate: ${dup.winner_id} & ${dup.loser_id}`;
      const count = dup.conflicts ? `${dup.conflicts.length} conflict(s)` : 'Potential duplicate';
      const affected = dup.reasons || [];

      return {
        id: dup.id,
        severity,
        title,
        count,
        affected,
        helper: dup.reasons?.join(', '),
        resolved: false,
        expandable: !!dup.conflicts && dup.conflicts.length > 0,
        details: dup.conflicts?.map((c) => `${c.field}: "${c.winner_value}" vs "${c.loser_value}"`),
      };
    });
  };

  const issues = duplicatesToIssues(duplicates);
  const criticalIssues = issues.filter((i) => i.severity === 'critical' && !i.resolved);
  const canProceed = criticalIssues.length === 0;

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <Zap className="w-5 h-5 text-amber-600" />;
      case 'info':
        return <Info className="w-5 h-5 text-cyan-600" />;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-600';
      case 'warning':
        return 'border-amber-600';
      case 'info':
        return 'border-cyan-600';
      default:
        return 'border-gray-300';
    }
  };

  const filteredIssues = issues.filter((issue) => {
    if (filter === 'all') return true;
    return issue.severity === filter;
  });

  const groupedIssues = {
    critical: filteredIssues.filter((i) => i.severity === 'critical'),
    warning: filteredIssues.filter((i) => i.severity === 'warning'),
    info: filteredIssues.filter((i) => i.severity === 'info'),
  };

  const getDuplicateById = (issueId: string): Duplicate | undefined => {
    return duplicates.find((dup) => dup.id === issueId);
  };

  return (
    <DashboardLayout activePage="acquisitions" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-[#FAFAFA] text-3xl mb-2">Data Review Required</h1>
          <p className="text-[#999999]">
            {duplicates.length} duplicate{duplicates.length !== 1 ? 's' : ''} found in {acquisitionData.companyName || 'TechCorp Inc.'} data
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-[#F24E45] animate-spin" />
            <span className="ml-3 text-[#999999]">Loading duplicates...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-red-500 font-medium mb-1">Error Loading Duplicates</h3>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchDuplicates}
                className="border-red-500/30 text-red-500 hover:bg-red-500/10"
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && (
          <>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'bg-gradient-to-br from-[#F24E45] to-[#FFB800] text-white border-0' : 'border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]'}
          >
            All
          </Button>
          <Button
            variant={filter === 'critical' ? 'default' : 'outline'}
            onClick={() => setFilter('critical')}
            className={filter === 'critical' ? 'bg-red-600 text-white border-0' : 'border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]'}
          >
            Critical
          </Button>
          <Button
            variant={filter === 'warning' ? 'default' : 'outline'}
            onClick={() => setFilter('warning')}
            className={filter === 'warning' ? 'bg-amber-600 text-white border-0' : 'border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]'}
          >
            Warning
          </Button>
          <Button
            variant={filter === 'info' ? 'default' : 'outline'}
            onClick={() => setFilter('info')}
            className={filter === 'info' ? 'bg-cyan-600 text-white border-0' : 'border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]'}
          >
            Info
          </Button>
        </div>

        {/* Issues List */}
        <div className="space-y-8">
          {/* Critical Issues (REJECT bucket) */}
          {groupedIssues.critical.length > 0 && (
            <div>
              <h2 className="text-red-500 text-xl mb-4">Critical Issues (Rejected Duplicates)</h2>
              <div className="space-y-4">
                {groupedIssues.critical.map((issue) => (
                  <div
                    key={issue.id}
                    className={`bg-[#141414] border border-[#262626] rounded-xl p-6 border-l-4 ${getSeverityColor(issue.severity)} ${
                      issue.resolved ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {getSeverityIcon(issue.severity)}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-[#FAFAFA] text-lg">{issue.title}</h3>
                            {issue.resolved && (
                              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <p className="text-[#999999] mb-2">{issue.count}</p>
                          {issue.affected.length > 0 && (
                            <p className="text-sm text-[#999999]">{issue.affected.join(', ')}</p>
                          )}
                          {issue.helper && <p className="text-sm text-[#999999] mt-2">{issue.helper}</p>}
                        </div>
                      </div>
                      {!issue.resolved && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
                            onClick={() => {
                              const dup = getDuplicateById(issue.id);
                              if (dup) setSelectedDuplicate(dup);
                            }}
                          >
                            Review
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning Issues (NEEDS_HUMAN bucket) */}
          {groupedIssues.warning.length > 0 && (
            <div>
              <h2 className="text-amber-500 text-xl mb-4">Warnings (Needs Human Review)</h2>
              <div className="space-y-4">
                {groupedIssues.warning.map((issue) => (
                  <div
                    key={issue.id}
                    className={`bg-[#141414] border border-[#262626] rounded-xl p-6 border-l-4 ${getSeverityColor(issue.severity)} ${
                      issue.resolved ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {getSeverityIcon(issue.severity)}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-[#FAFAFA] text-lg">{issue.title}</h3>
                            {issue.resolved && (
                              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <p className="text-[#999999] mb-2">{issue.count}</p>
                          {issue.helper && <p className="text-sm text-[#999999]">{issue.helper}</p>}
                          
                          {/* Expandable details */}
                          {issue.expandable && (
                            <div className="mt-3">
                              <button
                                onClick={() =>
                                  setExpandedIssue(expandedIssue === issue.id ? null : issue.id)
                                }
                                className="flex items-center gap-2 text-sm text-[#F24E45] hover:text-[#FFB800]"
                              >
                                {expandedIssue === issue.id ? (
                                  <>
                                    <ChevronUp className="w-4 h-4" />
                                    Hide details
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-4 h-4" />
                                    Show details
                                  </>
                                )}
                              </button>
                              {expandedIssue === issue.id && issue.details && (
                                <div className="mt-3 bg-[#1F1F1F] rounded-lg p-3">
                                  <ul className="space-y-1">
                                    {issue.details.map((detail, idx) => (
                                      <li key={idx} className="text-sm text-[#FAFAFA]">
                                        • {detail}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {!issue.resolved && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
                            onClick={() => {
                              const dup = getDuplicateById(issue.id);
                              if (dup) setSelectedDuplicate(dup);
                            }}
                          >
                            Review
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info Issues (AUTO_MERGE bucket) */}
          {groupedIssues.info.length > 0 && (
            <div>
              <h2 className="text-cyan-500 text-xl mb-4">Information (Auto-Mergeable)</h2>
              <div className="space-y-4">
                {groupedIssues.info.map((issue) => (
                  <div
                    key={issue.id}
                    className={`bg-[#141414] border border-[#262626] rounded-xl p-6 border-l-4 ${getSeverityColor(issue.severity)} ${
                      issue.resolved ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {getSeverityIcon(issue.severity)}
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-[#FAFAFA] text-lg">{issue.title}</h3>
                            {issue.resolved && (
                              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <p className="text-[#999999] mb-2">{issue.count}</p>
                          {issue.helper && <p className="text-sm text-[#999999]">{issue.helper}</p>}
                        </div>
                      </div>
                      {!issue.resolved && (
                        <Button
                          size="sm"
                          onClick={() => {
                            const dup = getDuplicateById(issue.id);
                            if (dup) handleAutoMerge(dup);
                          }}
                          disabled={mergingId === issue.id}
                          className="bg-gradient-to-br from-[#10B981] to-[#059669] hover:opacity-90 text-white border-0 disabled:opacity-50"
                        >
                          {mergingId === issue.id ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Merging...
                            </>
                          ) : (
                            'Auto merge'
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        </>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#262626]">
          <Button variant="outline" onClick={() => onNavigate('acquisition-setup')} className="border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
            Go Back
          </Button>
          <div className="flex items-center gap-4">
            {!canProceed && (
              <span className="text-sm text-red-500">
                {criticalIssues.length} critical issue{criticalIssues.length !== 1 ? 's' : ''} remaining
              </span>
            )}
            <Button
              onClick={() => onNavigate('merge-preview')}
              disabled={!canProceed}
              className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] hover:opacity-90 text-white border-0"
            >
              Next: Review & Merge
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>

      {/* Issue Resolution Modal */}
      {selectedDuplicate && (
        <IssueResolutionModal
          issue={{
            id: selectedDuplicate.id,
            severity: selectedDuplicate.bucket === 'AUTO_MERGE' ? 'info' : selectedDuplicate.bucket === 'NEEDS_HUMAN' ? 'warning' : 'critical',
            title: `Duplicate: ${selectedDuplicate.winner_id} & ${selectedDuplicate.loser_id}`,
            count: selectedDuplicate.conflicts ? `${selectedDuplicate.conflicts.length} conflict(s)` : 'Potential duplicate',
            affected: selectedDuplicate.reasons || [],
            resolved: false,
          }}
          onClose={() => setSelectedDuplicate(null)}
          onResolve={() => {
            // Refresh the list after resolving
            fetchDuplicates();
            setSelectedDuplicate(null);
          }}
        />
      )}
    </DashboardLayout>
  );
}