import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Progress } from './ui/progress';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const API_BASE = 'http://localhost:8000';

interface DatasetStatus {
  exists: boolean;
  counts: {
    accounts: number;
    contacts: number;
    opportunities: number;
    users: number;
  } | null;
}

interface Status {
  companyA: DatasetStatus;
  companyB: DatasetStatus;
}

interface Duplicate {
  id: string;
  pair_id: string;
  accountA_id: string;
  accountB_id: string;
  winner_id: string;
  loser_id: string;
  bucket: 'AUTO_MERGE' | 'NEEDS_HUMAN' | 'REJECT';
  confidence: number;
  reasons: string[];
  conflicts: any[];
  recommended_action: string;
  winner_data?: any;
  loser_data?: any;
}

interface AnalysisResults {
  run_id: string | null;
  timestamp: string | null;
  duplicates: Duplicate[];
  summary: {
    total_pairs: number;
    auto_merge: number;
    needs_human: number;
    reject: number;
  } | null;
}

interface MainCoAccount {
  id: string;
  name: string;
  domain?: string;
  industry: string;
  merged_from?: string[];
  merged_children_count?: number;
}

interface MergePreview {
  winner: any;
  loser: any;
  winnerContacts: any[];
  loserContacts: any[];
  winnerOpps: any[];
  loserOpps: any[];
  opportunityAnalysis: {
    same: Array<{
      winnerOpp: any;
      loserOpp: any;
      similarity: number;
      reason: string;
    }>;
    different: {
      winnerOnly: any[];
      loserOnly: any[];
    };
    missingInfo: Array<{
      opportunity: any;
      missingFields: string[];
    }>;
    summary: {
      winnerTotal: number;
      loserTotal: number;
      combinedTotal: number;
      winnerCount: number;
      loserCount: number;
      sameCount: number;
      differentCount: number;
      missingInfoCount: number;
    };
  };
}

interface ErrorState {
  type: 'network' | 'validation' | 'upload' | 'analysis' | 'merge' | null;
  message: string;
  details?: string;
}

interface DataSummary {
  company: string;
  accounts: any[];
  contacts: any[];
  opportunities: any[];
  users: any[];
}

interface Warning {
  id: string;
  type: 'amount_mismatch' | 'missing_name' | 'owner_conflict';
  message: string;
  data: any;
  resolved?: boolean;
  resolution?: any;
}

interface WarningResolution {
  warningId: string;
  resolution: any;
}

export function MergeWorkflow() {
  const [status, setStatus] = useState<Status | null>(null);
  const [uploadingA, setUploadingA] = useState(false);
  const [uploadingB, setUploadingB] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [mainCoAccounts, setMainCoAccounts] = useState<MainCoAccount[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState<ErrorState>({ type: null, message: '' });
  const [uploadErrorA, setUploadErrorA] = useState<string>('');
  const [uploadErrorB, setUploadErrorB] = useState<string>('');
  const fileInputARef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);
  const [hasRunAnalysis, setHasRunAnalysis] = useState(false);
  const [selectedMergePreview, setSelectedMergePreview] = useState<MergePreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [currentStep, setCurrentStep] = useState<'upload-a' | 'upload-b' | 'analyze' | 'resolve-warnings' | 'merge-complete'>('upload-a');
  const [companyAData, setCompanyAData] = useState<DataSummary | null>(null);
  const [companyBData, setCompanyBData] = useState<DataSummary | null>(null);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [resolvingWarnings, setResolvingWarnings] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/status`);
      const data = await res.json();
      setStatus(data);
    } catch (error) {
      console.error('Failed to fetch status:', error);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleFileUpload = async (company: 'CompanyA' | 'CompanyB', file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    if (company === 'CompanyA') {
      setUploadingA(true);
    } else {
      setUploadingB(true);
    }

    try {
      const res = await fetch(`${API_BASE}/api/upload?company=${company}`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        await fetchStatus();
        
        // Fetch and show data summary
        const accountsRes = await fetch(`${API_BASE}/api/accounts?company=${company}`);
        const accounts = await accountsRes.json();
        
        const contactsRes = await fetch(`${API_BASE}/api/contacts?company=${company}`);
        const contacts = await contactsRes.json();
        
        const oppsRes = await fetch(`${API_BASE}/api/opportunities?company=${company}`);
        const opportunities = await oppsRes.json();
        
        const usersRes = await fetch(`${API_BASE}/api/users?company=${company}`);
        const users = await usersRes.json();

        const summary: DataSummary = {
          company,
          accounts: accounts || [],
          contacts: contacts || [],
          opportunities: opportunities || [],
          users: users || []
        };

        if (company === 'CompanyA') {
          setCompanyAData(summary);
          setCurrentStep('upload-b');
        } else {
          setCompanyBData(summary);
          setCurrentStep('analyze');
        }
      } else {
        alert(`Upload failed: ${data.message}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed');
    } finally {
      if (company === 'CompanyA') {
        setUploadingA(false);
      } else {
        setUploadingB(false);
      }
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
      });

      const data = await res.json();

      if (data.success) {
        await fetchResults();
        
        // Generate warnings from analysis results
        const warningsRes = await fetch(`${API_BASE}/api/warnings`);
        const warningsData = await warningsRes.json();
        
        if (warningsData.warnings && warningsData.warnings.length > 0) {
          setWarnings(warningsData.warnings);
          setCurrentStep('resolve-warnings');
        } else {
          // No warnings, proceed to merge
          setCurrentStep('merge-complete');
        }
      } else {
        alert(`Analysis failed: ${data.message}`);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const fetchResults = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/results/latest`);
      const data = await res.json();
      setResults(data);
    } catch (error) {
      console.error('Failed to fetch results:', error);
    }
  };

  const fetchMainCo = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/mainco/accounts`);
      const data = await res.json();
      setMainCoAccounts(data);
    } catch (error) {
      console.error('Failed to fetch MainCo accounts:', error);
    }
  };

  const fetchMergePreview = async (winnerId: string, loserId: string) => {
    setLoadingPreview(true);
    try {
      const res = await fetch(`${API_BASE}/api/merge/preview/${winnerId}/${loserId}`);
      const data = await res.json();
      setSelectedMergePreview(data);
    } catch (error) {
      console.error('Failed to fetch merge preview:', error);
      alert('Failed to load merge preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleWarningResolution = async (warningId: string, resolution: any) => {
    try {
      const res = await fetch(`${API_BASE}/api/resolve-warning`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warningId, resolution }),
      });

      const data = await res.json();

      if (data.success) {
        // Mark warning as resolved
        setWarnings(prev => prev.map(w => 
          w.id === warningId ? { ...w, resolved: true, resolution } : w
        ));
      } else {
        alert(`Failed to resolve warning: ${data.message}`);
      }
    } catch (error) {
      console.error('Warning resolution error:', error);
      alert('Failed to resolve warning');
    }
  };

  const handleCompleteWarningResolution = async () => {
    const unresolvedWarnings = warnings.filter(w => !w.resolved);
    if (unresolvedWarnings.length > 0) {
      alert(`Please resolve all ${unresolvedWarnings.length} warnings before proceeding.`);
      return;
    }

    setResolvingWarnings(true);
    try {
      // Apply all resolutions and merge companies
      const res = await fetch(`${API_BASE}/api/merge-companies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resolutions: warnings.map(w => ({ warningId: w.id, resolution: w.resolution }))
        }),
      });

      const data = await res.json();

      if (data.success) {
        setCurrentStep('merge-complete');
        await fetchMainCo();
      } else {
        alert(`Merge failed: ${data.message}`);
      }
    } catch (error) {
      console.error('Merge error:', error);
      alert('Merge failed');
    } finally {
      setResolvingWarnings(false);
    }
  };

  const handleMerge = async (winnerId: string, loserId: string, mode: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/merge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner_id: winnerId, loser_id: loserId, mode }),
      });

      const data = await res.json();

      if (data.success) {
        await fetchResults();
        await fetchMainCo();
      } else {
        alert(`Merge failed: ${data.message}`);
      }
    } catch (error) {
      console.error('Merge error:', error);
      alert('Merge failed');
    }
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;

    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatMessage }),
      });

      const data = await res.json();
      setChatResponse(data.answer || 'No answer received');
    } catch (error) {
      console.error('Chat error:', error);
      setChatResponse('Chat query failed');
    } finally {
      setChatLoading(false);
    }
  };

  const getBucketColor = (bucket: string) => {
    switch (bucket) {
      case 'AUTO_MERGE':
        return 'bg-green-500';
      case 'NEEDS_HUMAN':
        return 'bg-yellow-500';
      case 'REJECT':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Company Merge Workflow</h1>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${currentStep === 'upload-a' ? 'text-blue-600' : companyAData ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'upload-a' ? 'bg-blue-100' : companyAData ? 'bg-green-100' : 'bg-gray-100'}`}>
                1
              </div>
              <span className="ml-2">Upload Company A</span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`flex items-center ${currentStep === 'upload-b' ? 'text-blue-600' : companyBData ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'upload-b' ? 'bg-blue-100' : companyBData ? 'bg-green-100' : 'bg-gray-100'}`}>
                2
              </div>
              <span className="ml-2">Upload Company B</span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`flex items-center ${currentStep === 'analyze' ? 'text-blue-600' : results ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'analyze' ? 'bg-blue-100' : results ? 'bg-green-100' : 'bg-gray-100'}`}>
                3
              </div>
              <span className="ml-2">Analyze</span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`flex items-center ${currentStep === 'resolve-warnings' ? 'text-blue-600' : currentStep === 'merge-complete' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'resolve-warnings' ? 'bg-blue-100' : currentStep === 'merge-complete' ? 'bg-green-100' : 'bg-gray-100'}`}>
                4
              </div>
              <span className="ml-2">Resolve Warnings</span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`flex items-center ${currentStep === 'merge-complete' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'merge-complete' ? 'bg-green-100' : 'bg-gray-100'}`}>
                5
              </div>
              <span className="ml-2">Complete</span>
            </div>
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 'upload-a' && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Upload Company A Dataset</CardTitle>
              <CardDescription>Upload the first company's Salesforce data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputARef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload('CompanyA', file);
                }}
              />
              <Button
                onClick={() => fileInputARef.current?.click()}
                disabled={uploadingA}
                className="w-full"
                size="lg"
              >
                {uploadingA ? 'Uploading...' : 'Upload Company A Dataset'}
              </Button>
            </CardContent>
          </Card>
        )}

        {currentStep === 'upload-b' && companyAData && (
          <>
            {/* Company A Summary */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Company A Data Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyAData.accounts.length}</div>
                    <div className="text-sm text-gray-600">Accounts</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyAData.contacts.length}</div>
                    <div className="text-sm text-gray-600">Contacts</div>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyAData.opportunities.length}</div>
                    <div className="text-sm text-gray-600">Opportunities</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyAData.users.length}</div>
                    <div className="text-sm text-gray-600">Users</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Company B */}
            <Card>
              <CardHeader>
                <CardTitle>Step 2: Upload Company B Dataset</CardTitle>
                <CardDescription>Upload the second company's Salesforce data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={fileInputBRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload('CompanyB', file);
                  }}
                />
                <Button
                  onClick={() => fileInputBRef.current?.click()}
                  disabled={uploadingB}
                  className="w-full"
                  size="lg"
                >
                  {uploadingB ? 'Uploading...' : 'Upload Company B Dataset'}
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {currentStep === 'analyze' && companyAData && companyBData && (
          <>
            {/* Company B Summary */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Company B Data Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyBData.accounts.length}</div>
                    <div className="text-sm text-gray-600">Accounts</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyBData.contacts.length}</div>
                    <div className="text-sm text-gray-600">Contacts</div>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyBData.opportunities.length}</div>
                    <div className="text-sm text-gray-600">Opportunities</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold">{companyBData.users.length}</div>
                    <div className="text-sm text-gray-600">Users</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Run Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Step 3: Run Analysis</CardTitle>
                <CardDescription>Analyze both datasets for conflicts and warnings</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full"
                  size="lg"
                >
                  {analyzing ? 'Analyzing...' : 'Run Analysis'}
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {currentStep === 'resolve-warnings' && (
          <Card>
            <CardHeader>
              <CardTitle>Step 4: Resolve Warnings</CardTitle>
              <CardDescription>
                {warnings.length} warnings found. Please resolve all warnings before proceeding.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {warnings.map((warning) => (
                <WarningCard 
                  key={warning.id} 
                  warning={warning} 
                  onResolve={handleWarningResolution}
                />
              ))}
              
              <div className="pt-4 border-t">
                <Button
                  onClick={handleCompleteWarningResolution}
                  disabled={resolvingWarnings || warnings.some(w => !w.resolved)}
                  className="w-full"
                  size="lg"
                >
                  {resolvingWarnings ? 'Merging Companies...' : 'Complete Merge'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 'merge-complete' && (
          <Card>
            <CardHeader>
              <CardTitle>✅ Merge Complete</CardTitle>
              <CardDescription>Companies have been successfully merged</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={fetchMainCo} className="mb-4">
                View Merged Dataset
              </Button>

              {mainCoAccounts.length > 0 && (
                <div className="max-h-96 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Domain</TableHead>
                        <TableHead>Industry</TableHead>
                        <TableHead>Source</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mainCoAccounts.map((acc) => (
                        <TableRow key={acc.id}>
                          <TableCell className="font-medium">{acc.name}</TableCell>
                          <TableCell>{acc.domain || 'N/A'}</TableCell>
                          <TableCell>{acc.industry}</TableCell>
                          <TableCell>
                            <Badge variant="outline">MainCo</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Warning Card Component
function WarningCard({ warning, onResolve }: { warning: Warning; onResolve: (id: string, resolution: any) => void }) {
  const [resolution, setResolution] = useState<any>(null);

  const handleResolve = () => {
    if (resolution) {
      onResolve(warning.id, resolution);
    }
  };

  if (warning.resolved) {
    return (
      <div className="p-4 border rounded-lg bg-green-50 border-green-200">
        <div className="flex items-center gap-2">
          <Badge className="bg-green-500">Resolved</Badge>
          <span className="text-sm text-gray-600">{warning.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
      <div className="mb-3">
        <Badge className="bg-yellow-500 mb-2">{warning.type.replace('_', ' ').toUpperCase()}</Badge>
        <p className="text-sm text-gray-700">{warning.message}</p>
      </div>

      {warning.type === 'amount_mismatch' && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Select the correct amount:</p>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={`amount_${warning.id}`}
                onChange={() => setResolution({ selectedAmount: warning.data.oppA.amount })}
              />
              <span>${warning.data.oppA.amount.toLocaleString()} (Company A)</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={`amount_${warning.id}`}
                onChange={() => setResolution({ selectedAmount: warning.data.oppB.amount })}
              />
              <span>${warning.data.oppB.amount.toLocaleString()} (Company B)</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={`amount_${warning.id}`}
                onChange={() => setResolution({ selectedAmount: warning.data.suggestedAmount })}
              />
              <span>${warning.data.suggestedAmount.toLocaleString()} (Suggested - Higher Value)</span>
            </label>
          </div>
        </div>
      )}

      {warning.type === 'missing_name' && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Enter the account name:</p>
          <Input
            placeholder="Enter account name"
            defaultValue={warning.data.suggestedName}
            onChange={(e) => setResolution({ selectedName: e.target.value })}
          />
        </div>
      )}

      {warning.type === 'owner_conflict' && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Select the owner to keep:</p>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={`owner_${warning.id}`}
                onChange={() => setResolution({ selectedOwner: warning.data.winnerOwner })}
              />
              <span>{warning.data.winnerOwner} (Winner)</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={`owner_${warning.id}`}
                onChange={() => setResolution({ selectedOwner: warning.data.loserOwner })}
              />
              <span>{warning.data.loserOwner} (Loser)</span>
            </label>
          </div>
        </div>
      )}

      <Button
        onClick={handleResolve}
        disabled={!resolution}
        size="sm"
        className="mt-3"
      >
        Resolve Warning
      </Button>
    </div>
  );
}