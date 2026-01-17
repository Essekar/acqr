import { Plus, Rocket } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';

interface DashboardContentProps {
  activePage: string;
}

export function DashboardContent({ activePage }: DashboardContentProps) {
  const integrations = [
    {
      company: 'DataFlow Systems',
      hrSystem: 'Workday',
      employees: 342,
      status: 'completed',
    },
    {
      company: 'CloudSync Analytics',
      hrSystem: 'ADP',
      employees: 189,
      status: 'in-progress',
    },
    {
      company: 'VentureLabs AI',
      hrSystem: 'BambooHR',
      employees: 67,
      status: 'issues',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">✓ Completed</Badge>;
      case 'in-progress':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">In Progress</Badge>;
      case 'issues':
        return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">⚠ Issues</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="p-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 shadow-lg">
          <div className="text-5xl mb-2 text-white">28</div>
          <div className="text-blue-100">Countries & offices</div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 shadow-lg">
          <div className="text-5xl mb-2 text-white">3</div>
          <div className="text-orange-100">Integrated systems</div>
        </div>
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 shadow-lg">
          <div className="text-5xl mb-2 text-white">598</div>
          <div className="text-purple-100">Total employees</div>
        </div>
      </div>

      {/* Start New Acquisition Card */}
      <div className="bg-gray-900 rounded-2xl p-8 mb-8 border border-gray-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <Plus className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-white text-xl">Start New Acquisition</h2>
        </div>
        
        <p className="text-gray-400 mb-6">
          Select the company you're acquiring and its HR system
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Company Name</label>
            <Input
              placeholder="e.g., TechCorp Inc."
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">HR System</label>
            <Select>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                <SelectValue placeholder="Select HR System..." />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="workday">Workday</SelectItem>
                <SelectItem value="adp">ADP</SelectItem>
                <SelectItem value="bamboohr">BambooHR</SelectItem>
                <SelectItem value="gusto">Gusto</SelectItem>
                <SelectItem value="namely">Namely</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Rocket className="w-4 h-4 mr-2" />
          Start Analysis
        </Button>
      </div>

      {/* Recent Integrations Table */}
      <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-white text-xl">Recent Integrations</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-4 px-4 text-sm text-gray-400 uppercase tracking-wider">
                  Company
                </th>
                <th className="text-left py-4 px-4 text-sm text-gray-400 uppercase tracking-wider">
                  HR System
                </th>
                <th className="text-left py-4 px-4 text-sm text-gray-400 uppercase tracking-wider">
                  Employees
                </th>
                <th className="text-left py-4 px-4 text-sm text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left py-4 px-4 text-sm text-gray-400 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {integrations.map((integration, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
                >
                  <td className="py-4 px-4 text-white">{integration.company}</td>
                  <td className="py-4 px-4 text-gray-300">{integration.hrSystem}</td>
                  <td className="py-4 px-4 text-gray-300">{integration.employees}</td>
                  <td className="py-4 px-4">{getStatusBadge(integration.status)}</td>
                  <td className="py-4 px-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
                    >
                      {integration.status === 'completed' ? 'View' : integration.status === 'issues' ? 'Resolve' : 'Review'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
