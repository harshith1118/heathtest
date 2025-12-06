import React from 'react';
import { Save, Globe, Lock, Bell } from 'lucide-react';
import { GenerationConfig } from '../types';

interface SettingsViewProps {
  config: GenerationConfig;
  setConfig: (config: GenerationConfig) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ config, setConfig }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Globe size={20} className="text-blue-600" />
            ALM Integration
          </h3>
          <p className="text-sm text-slate-500 mt-1">Configure your connection to Jira, Polarion, or Azure DevOps.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Target Platform</label>
              <select 
                value={config.almTarget}
                onChange={(e) => setConfig({...config, almTarget: e.target.value as any})}
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2.5 border"
              >
                <option value="Jira">Atlassian Jira</option>
                <option value="Polarion">Siemens Polarion</option>
                <option value="AzureDevOps">Azure DevOps</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Instance URL</label>
              <input 
                type="text" 
                placeholder="https://company.atlassian.net" 
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2.5 border"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">API Token / Auth Key</label>
              <input 
                type="password" 
                placeholder="••••••••••••••••••••••••" 
                className="w-full rounded-lg border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2.5 border"
              />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button className="text-sm text-blue-600 font-medium hover:underline">Test Connection</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Lock size={20} className="text-emerald-600" />
            Compliance Standards
          </h3>
          <p className="text-sm text-slate-500 mt-1">Select the regulatory frameworks applicable to your project.</p>
        </div>
        <div className="p-6">
          <div className="space-y-3">
             {['FDA 21 CFR Part 11', 'ISO 13485 (Medical Devices)', 'IEC 62304 (Software Lifecycle)', 'HIPAA', 'GDPR', 'ISO 14971 (Risk Management)'].map((std) => (
               <label key={std} className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                 <input 
                    type="checkbox" 
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    checked={config.standards.some(s => std.includes(s.split(' ')[0]))}
                    onChange={() => {}} // Dummy handler
                 />
                 <span className="ml-3 text-sm font-medium text-slate-700">{std}</span>
               </label>
             ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium shadow-md hover:bg-blue-700 transition-all">
          <Save size={18} />
          Save Changes
        </button>
      </div>

    </div>
  );
};