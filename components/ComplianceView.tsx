import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, FileText, Search } from 'lucide-react';
import { TestCase } from '../types';

interface ComplianceViewProps {
  testCases: TestCase[];
}

export const ComplianceView: React.FC<ComplianceViewProps> = ({ testCases }) => {
  // Mock requirements for traceability demonstration if no test cases exist yet
  const requirements = [
    { id: 'REQ-101', text: 'System shall enforce strong password policies.', status: 'Covered' },
    { id: 'REQ-102', text: 'Audit logs must record every login attempt.', status: 'Covered' },
    { id: 'REQ-103', text: 'Data must be encrypted at rest (AES-256).', status: 'Gap' },
    { id: 'REQ-104', text: 'Session timeout after 15 minutes of inactivity.', status: 'Gap' },
  ];

  // Merge generated test cases into the view for demonstration
  const activeRequirements = testCases.length > 0 
    ? [...new Set(testCases.map(tc => tc.requirementId))].map(id => ({
        id,
        text: 'User Authentication System Requirement (Dynamic)',
        status: 'Covered'
      }))
    : requirements;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex items-center gap-3 mb-2">
             <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
               <ShieldCheck size={20} />
             </div>
             <h3 className="font-semibold text-slate-700">Coverage Score</h3>
           </div>
           <p className="text-3xl font-bold text-slate-800">82%</p>
           <p className="text-xs text-slate-500 mt-1">FDA 21 CFR Part 11 Compliant</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex items-center gap-3 mb-2">
             <div className="bg-red-100 p-2 rounded-lg text-red-600">
               <AlertTriangle size={20} />
             </div>
             <h3 className="font-semibold text-slate-700">Compliance Gaps</h3>
           </div>
           <p className="text-3xl font-bold text-slate-800">2</p>
           <p className="text-xs text-slate-500 mt-1">Critical risks identified</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex items-center gap-3 mb-2">
             <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
               <FileText size={20} />
             </div>
             <h3 className="font-semibold text-slate-700">Audit Ready</h3>
           </div>
           <p className="text-3xl font-bold text-slate-800">Pending</p>
           <p className="text-xs text-slate-500 mt-1">Requires final sign-off</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Traceability Matrix</h3>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search IDs..." 
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">Requirement ID</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Linked Test Cases</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeRequirements.map((req, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-600">{req.id}</td>
                  <td className="px-6 py-4 text-slate-800 font-medium">{req.text}</td>
                  <td className="px-6 py-4">
                    {req.status === 'Covered' ? (
                      <div className="flex flex-wrap gap-2">
                         {testCases.filter(tc => tc.requirementId === req.id).map(tc => (
                           <span key={tc.id} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-100">
                             {tc.id}
                           </span>
                         ))}
                         {testCases.length === 0 && <span className="text-slate-400 italic">No linked cases</span>}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {req.status === 'Covered' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        <CheckCircle size={12} /> Covered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <AlertTriangle size={12} /> Gap
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {testCases.length === 0 && requirements.slice(2).map((req, idx) => (
                 <tr key={`gap-${idx}`} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-600">{req.id}</td>
                  <td className="px-6 py-4 text-slate-800 font-medium">{req.text}</td>
                  <td className="px-6 py-4"><span className="text-slate-400">-</span></td>
                  <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <AlertTriangle size={12} /> Gap
                      </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};