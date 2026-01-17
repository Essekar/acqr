import { useState, useEffect } from 'react';
import { Screen } from '../../App';
import { DashboardLayout } from '../DashboardLayout';
import { Users, Building, MapPin, Database, ArrowRight, CheckCircle, Clock, XCircle, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { apiFetch } from '../../utils/api';
import { ChatResponse, OverviewResponse } from '../../types';

interface CompanyDashboardProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

interface ChatMessage {
  id: string;
  message: string;
  answer: string;
  data?: any;
  timestamp: Date;
}

export function CompanyDashboard({ onNavigate, onLogout }: CompanyDashboardProps) {
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    try {
      const data = await apiFetch<OverviewResponse>('/api/overview');
      setOverview(data);
    } catch (error) {
      console.error('Error loading overview:', error);
    }
  };

  const totalAccounts = overview
    ? overview.companyA.accounts + overview.companyB.accounts + overview.mainCo.accounts
    : 0;
  const totalContacts = overview
    ? overview.companyA.contacts + overview.companyB.contacts + overview.mainCo.contacts
    : 0;
  const totalOpps = overview
    ? overview.companyA.opportunities +
      overview.companyB.opportunities +
      overview.mainCo.opportunities
    : 0;
  const totalUsers = overview ? overview.companyA.users + overview.companyB.users : 0;

  const stats = [
    { icon: Users, value: totalUsers.toString(), label: 'Users', color: 'blue' },
    { icon: Building, value: totalAccounts.toString(), label: 'Accounts', color: 'purple' },
    { icon: MapPin, value: totalContacts.toString(), label: 'Contacts', color: 'teal' },
    { icon: Database, value: totalOpps.toString(), label: 'Opportunities', color: 'orange' },
  ];

  const recentIntegrations = [
    {
      company: 'DataFlow Systems',
      hrSystem: 'Workday',
      employees: 342,
      status: 'completed',
      date: 'Nov 10, 2025',
    },
    {
      company: 'CloudSync Analytics',
      hrSystem: 'ADP',
      employees: 189,
      status: 'in-progress',
      date: 'Nov 14, 2025',
    },
    {
      company: 'VentureLabs AI',
      hrSystem: 'BambooHR',
      employees: 67,
      status: 'failed',
      date: 'Nov 15, 2025',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Badge className="bg-emerald-500/20 text-emerald-700 border-emerald-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case 'in-progress':
        return (
          <Badge className="bg-amber-500/20 text-amber-700 border-amber-500/30">
            <Clock className="w-3 h-3 mr-1" />
            In Progress
          </Badge>
        );
      case 'failed':
        return (
          <Badge className="bg-red-500/20 text-red-700 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return null;
    }
  };

  const getColorClass = (color: string) => {
    switch (color) {
      case 'blue':
        return 'border-[#F24E45]';
      case 'purple':
        return 'border-[#FF8142]';
      case 'teal':
        return 'border-[#FFB800]';
      case 'orange':
        return 'border-[#F24E45]';
      default:
        return 'border-[#F24E45]';
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const response = await apiFetch<ChatResponse>('/chat', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });

      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        message,
        answer: response.answer,
        data: response.data,
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, newMessage]);
      setChatInput('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const toggleExpanded = (messageId: string) => {
    setExpandedMessageId(expandedMessageId === messageId ? null : messageId);
  };

  return (
    <DashboardLayout activePage="dashboard" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-8">
        {/* Company Overview Section */}
        <div className="mb-8">
          <h2 className="text-[#FAFAFA] text-2xl mb-6">My Company</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className={`bg-[#141414] border border-[#262626] rounded-xl p-6 shadow-sm border-l-4 ${getColorClass(stat.color)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <Icon className="w-8 h-8 text-[#999999]" />
                  </div>
                  <div className="text-3xl text-[#FAFAFA] mb-1">{stat.value}</div>
                  <div className="text-sm text-[#999999]">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* HR System Section */}
        <div className="mb-8">
          <h2 className="text-[#FAFAFA] text-2xl mb-6">HR System</h2>
          <div className="bg-[#141414] border border-[#262626] rounded-xl p-8 shadow-sm text-center max-w-md">
            <div className="w-20 h-20 bg-[#1F1F1F] rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Database className="w-10 h-10 text-[#F24E45]" />
            </div>
            <h3 className="text-xl text-[#FAFAFA] mb-2">Workday</h3>
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 mb-3">
              Connected
            </Badge>
            <p className="text-sm text-[#999999] mb-4">Last sync: 2 hours ago</p>
            <Button variant="outline" className="border-[#262626] text-[#FAFAFA] hover:bg-[#1F1F1F]">
              View Details
            </Button>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mb-8">
          <div className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-white">
                <h2 className="text-2xl mb-2">Ready to acquire?</h2>
                <p className="text-white/90">Add a new company to your integration</p>
              </div>
              <Button
                onClick={() => onNavigate('acquisition-setup')}
                size="lg"
                className="bg-white text-[#F24E45] hover:bg-white/90 border-0"
              >
                Start New Acquisition
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Integrations Table */}
        <div className="mb-8 bg-[#141414] border border-[#262626] rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#262626]">
            <h2 className="text-[#FAFAFA] text-xl">Recent Integrations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1F1F1F]">
                <tr>
                  <th className="text-left py-3 px-6 text-xs text-[#999999] uppercase tracking-wider">
                    Company Name
                  </th>
                  <th className="text-left py-3 px-6 text-xs text-[#999999] uppercase tracking-wider">
                    HR System
                  </th>
                  <th className="text-left py-3 px-6 text-xs text-[#999999] uppercase tracking-wider">
                    Employees
                  </th>
                  <th className="text-left py-3 px-6 text-xs text-[#999999] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 text-xs text-[#999999] uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {recentIntegrations.map((integration, index) => (
                  <tr
                    key={index}
                    className="hover:bg-[#1F1F1F] transition-colors"
                  >
                    <td className="py-4 px-6 text-[#FAFAFA]">{integration.company}</td>
                    <td className="py-4 px-6 text-[#999999]">{integration.hrSystem}</td>
                    <td className="py-4 px-6 text-[#999999]">{integration.employees}</td>
                    <td className="py-4 px-6">{getStatusBadge(integration.status)}</td>
                    <td className="py-4 px-6 text-[#999999]">{integration.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Copilot Chat Panel */}
        <div className="bg-[#141414] border border-[#262626] rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#262626]">
            <h2 className="text-[#FAFAFA] text-xl">Copilot Chat</h2>
          </div>
          <div className="p-6">
            {/* Quick Suggestions */}
            <div className="mb-4 flex flex-wrap gap-2">
              <Button
                onClick={() => handleSuggestionClick('duplicates for acme.com')}
                variant="outline"
                size="sm"
                className="border-[#262626] text-[#999999] hover:bg-[#1F1F1F] hover:text-[#FAFAFA]"
                disabled={isLoading}
              >
                duplicates for acme.com
              </Button>
              <Button
                onClick={() => handleSuggestionClick('who owns Acme now and what opportunities are open?')}
                variant="outline"
                size="sm"
                className="border-[#262626] text-[#999999] hover:bg-[#1F1F1F] hover:text-[#FAFAFA]"
                disabled={isLoading}
              >
                who owns Acme now and what opportunities are open?
              </Button>
              <Button
                onClick={() => handleSuggestionClick('what got merged into Acme and why?')}
                variant="outline"
                size="sm"
                className="border-[#262626] text-[#999999] hover:bg-[#1F1F1F] hover:text-[#FAFAFA]"
                disabled={isLoading}
              >
                what got merged into Acme and why?
              </Button>
            </div>

            {/* Chat Messages */}
            {chatMessages.length > 0 && (
              <div className="mb-4 space-y-4 max-h-96 overflow-y-auto">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="bg-[#1F1F1F] rounded-lg p-4">
                    <div className="text-[#999999] text-sm mb-2">You: {msg.message}</div>
                    <div className="text-[#FAFAFA] mb-2">{msg.answer}</div>
                    {msg.data && (
                      <div className="mt-2">
                        <button
                          onClick={() => toggleExpanded(msg.id)}
                          className="flex items-center gap-2 text-sm text-[#999999] hover:text-[#FAFAFA] transition-colors"
                        >
                          {expandedMessageId === msg.id ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Hide Data
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Show Data
                            </>
                          )}
                        </button>
                        {expandedMessageId === msg.id && (
                          <pre className="mt-2 bg-[#0D0D0D] border border-[#262626] rounded p-3 text-xs text-[#999999] overflow-x-auto">
                            {JSON.stringify(msg.data, null, 2)}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(chatInput);
                  }
                }}
                placeholder="Ask about your company data..."
                className="flex-1 bg-[#1F1F1F] border border-[#262626] rounded-lg px-4 py-2 text-[#FAFAFA] placeholder-[#999999] focus:outline-none focus:ring-2 focus:ring-[#F24E45] focus:border-transparent"
                disabled={isLoading}
              />
              <Button
                onClick={() => handleSendMessage(chatInput)}
                className="bg-[#F24E45] hover:bg-[#E03D34] text-white border-0"
                disabled={isLoading || !chatInput.trim()}
              >
                {isLoading ? (
                  'Sending...'
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}