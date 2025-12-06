import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TestCaseCard } from './components/TestCaseCard';
import { ComplianceView } from './components/ComplianceView';
import { SettingsView } from './components/SettingsView';
import { TestCase, GenerationConfig, Requirement, Priority, TestCaseStatus } from './types';
import { generateTestCases } from './services/gemini';
import { Upload, Plus, Wand2, Loader2, FileText, Check, Settings2, Download, Share2, CheckSquare, Settings } from 'lucide-react';

const INITIAL_CONFIG: GenerationConfig = {
  standards: ['FDA 21 CFR Part 11', 'ISO 13485', 'HIPAA'],
  almTarget: 'Jira',
  generateNegativeScenarios: true,
  complianceLevel: 'Strict'
};

const SAMPLE_REQ_TEXT = `User Authentication System:
The system shall enforce strong password policies for all clinical staff accessing patient data.
Passwords must be at least 12 characters long, contain uppercase, lowercase, numbers, and special characters.
The system must lock the account after 3 failed attempts to prevent brute force attacks.
Audit logs must record every login attempt (success and failure) with a timestamp and IP address.`;

export default function App() {
  const [activeTab, setActiveTab] = useState('requirements');
  const [requirementText, setRequirementText] = useState(SAMPLE_REQ_TEXT);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [config, setConfig] = useState<GenerationConfig>(INITIAL_CONFIG);
  const [showConfig, setShowConfig] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000); // Increased duration for errors
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleGenerate = async () => {
    if (!requirementText.trim()) return;
    setIsGenerating(true);
    setActiveTab('test-cases');
    
    try {
      // Simulate ID generation
      const reqId = `REQ-${Math.floor(Math.random() * 1000)}`;
      const generated = await generateTestCases(requirementText, config, reqId);
      
      if (generated.length === 0) {
        throw new Error("No test cases were returned by the AI.");
      }

      setTestCases(prev => [...generated, ...prev]);
      setNotification({ message: `Successfully generated ${generated.length} test cases`, type: 'success' });
    } catch (error: any) {
      console.error("Generation failed:", error);
      let errorMessage = 'Failed to generate test cases.';
      
      if (error.message?.includes('API Key')) {
        errorMessage = 'API Key is missing. Please check your environment variables.';
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }

      setNotification({ message: errorMessage, type: 'error' });
      // Go back to requirements tab so user can retry
      setActiveTab('requirements');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulate file reading for demo
      const reader = new FileReader();
      reader.onload = (e) => {
        // In a real app, parse PDF/Docx here. For now, assume text file or just load dummy content for demo effect if binary
        if (file.type.includes('text') || file.name.endsWith('.txt')) {
             setRequirementText(e.target?.result as string);
        } else {
             setNotification({message: "Binary file parsing simulated. Content loaded.", type: 'success'});
        }
      };
      reader.readAsText(file);
    }
  };

  const syncToJira = async () => {
      setIsSyncing(true);
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 2000));
      setIsSyncing(false);
      
      // Update local state to reflect sync
      setTestCases(prev => prev.map(tc => ({...tc, status: TestCaseStatus.APPROVED})));
      setNotification({ 
        message: `Successfully synced ${testCases.length} test cases to ${config.almTarget} Project [HQ-2024]`, 
        type: 'success' 
      });
  };

  const exportReport = () => {
    try {
      let content = `# HealthQA AI - Compliance Test Report\n\n`;
      content += `Date: ${new Date().toLocaleDateString()}\n`;
      content += `Target ALM: ${config.almTarget}\n`;
      content += `Standards: ${config.standards.join(', ')}\n\n`;
      content += `--- \n\n`;

      testCases.forEach((tc, index) => {
        content += `## ${tc.id}: ${tc.title}\n`;
        content += `**Priority**: ${tc.priority} | **Duration**: ${tc.estimatedDurationMinutes} mins\n`;
        content += `**Description**: ${tc.description}\n\n`;
        content += `### Preconditions\n`;
        tc.preconditions.forEach(p => content += `- ${p}\n`);
        content += `\n### Steps\n`;
        tc.steps.forEach(step => {
          content += `${step.stepNumber}. **Action**: ${step.action}\n`;
          content += `   **Expected**: ${step.expectedResult}\n`;
        });
        content += `\n---\n\n`;
      });

      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HealthQA_Report_${new Date().toISOString().slice(0,10)}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setNotification({ message: 'Report downloaded successfully.', type: 'success' });
    } catch (e) {
      setNotification({ message: 'Failed to export report.', type: 'error' });
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 h-full overflow-y-auto">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-8 py-4 flex justify-between items-center shadow-sm">
           <h2 className="text-xl font-bold text-slate-800 capitalize">
             {activeTab.replace('-', ' ')}
           </h2>
           
           <div className="flex items-center gap-4">
              {activeTab === 'test-cases' && testCases.length > 0 && (
                 <div className="flex gap-2">
                    <button 
                      onClick={syncToJira} 
                      disabled={isSyncing}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                       {isSyncing ? <Loader2 size={16} className="animate-spin" /> : <Share2 size={16} />}
                       {isSyncing ? `Syncing to ${config.almTarget}...` : `Sync to ${config.almTarget}`}
                    </button>
                    <button 
                      onClick={exportReport}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                    >
                       <Download size={16} /> Export Report
                    </button>
                 </div>
              )}
              <div className="h-8 w-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
                JD
              </div>
           </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {notification && (
            <div className={`fixed top-20 right-8 z-50 px-6 py-4 rounded-lg shadow-lg text-white animate-in slide-in-from-right-10 fade-in duration-300 ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`}>
              <div className="flex items-center gap-3">
                {notification.type === 'success' ? <Check size={20} /> : <Settings2 size={20} />}
                <p className="font-medium">{notification.message}</p>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && <Dashboard stats={[]} />}

          {activeTab === 'requirements' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-bold text-slate-800">New Requirement Specification</h3>
                     <button onClick={() => setShowConfig(!showConfig)} className="text-slate-500 hover:text-blue-600">
                        <Settings2 size={20} />
                     </button>
                  </div>
                  
                  {showConfig && (
                    <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                        <div>
                           <label className="block text-xs font-semibold text-slate-500 mb-1">Target ALM</label>
                           <select 
                             value={config.almTarget} 
                             onChange={(e) => setConfig({...config, almTarget: e.target.value as any})}
                             className="w-full text-sm border-slate-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                           >
                             <option>Jira</option>
                             <option>Polarion</option>
                             <option>AzureDevOps</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-semibold text-slate-500 mb-1">Standards</label>
                           <div className="flex flex-wrap gap-2">
                              {['FDA', 'ISO 13485', 'GDPR'].map(s => (
                                <span key={s} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-600">{s}</span>
                              ))}
                           </div>
                        </div>
                    </div>
                  )}

                  <div className="relative">
                     <textarea 
                       className="w-full h-96 p-4 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none font-mono leading-relaxed"
                       placeholder="Paste your requirement text here..."
                       value={requirementText}
                       onChange={(e) => setRequirementText(e.target.value)}
                     />
                     <div className="absolute bottom-4 right-4 flex gap-2">
                       <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg hover:bg-slate-50 text-slate-600 text-sm font-medium transition-all">
                          <Upload size={16} />
                          <span>Upload File</span>
                          <input type="file" className="hidden" onChange={handleFileUpload} accept=".txt,.pdf,.docx" />
                       </label>
                       <button 
                         onClick={handleGenerate}
                         disabled={isGenerating || !requirementText}
                         className={`flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
                       >
                          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                          Generate Test Cases
                       </button>
                     </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                 <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl text-white shadow-xl">
                    <h3 className="font-bold text-lg mb-2">AI Capabilities</h3>
                    <p className="text-blue-100 text-sm mb-6">Using <span className="font-mono bg-white/20 px-1 rounded">gemini-2.5-flash</span> for high-speed regulatory analysis.</p>
                    <ul className="space-y-3 text-sm">
                       <li className="flex items-center gap-2"><Check size={16} className="text-blue-300" /> Negative Scenario Generation</li>
                       <li className="flex items-center gap-2"><Check size={16} className="text-blue-300" /> Traceability Mapping</li>
                       <li className="flex items-center gap-2"><Check size={16} className="text-blue-300" /> FDA/ISO Compliance Check</li>
                    </ul>
                 </div>

                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                       {[1, 2, 3].map(i => (
                         <div key={i} className="flex gap-3 items-start pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                            <div className="p-2 bg-slate-100 rounded text-slate-500">
                               <FileText size={14} />
                            </div>
                            <div>
                               <p className="text-sm font-medium text-slate-700">SRS-Authentication-v2.pdf processed</p>
                               <p className="text-xs text-slate-400">2 hours ago • 14 Test Cases</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'test-cases' && (
            <div className="space-y-6">
              {testCases.length === 0 && !isGenerating && (
                <div className="text-center py-20">
                  <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckSquare size={32} className="text-slate-400" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900">No test cases generated yet</h3>
                  <p className="text-slate-500 mt-2 max-w-sm mx-auto">Go to the Requirements tab and process a document to see results here.</p>
                  <button onClick={() => setActiveTab('requirements')} className="mt-6 text-blue-600 font-medium hover:underline">
                    Go to Requirements
                  </button>
                </div>
              )}
              
              {isGenerating && (
                 <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <Loader2 size={48} className="text-blue-600 animate-spin" />
                    <p className="text-slate-600 font-medium">Analyzing regulatory requirements...</p>
                    <p className="text-slate-400 text-sm">Generating scenarios compliant with {config.standards[0]}...</p>
                 </div>
              )}

              <div className="grid gap-4">
                {testCases.map((tc, idx) => (
                  <TestCaseCard key={tc.id} testCase={tc} index={idx} />
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'compliance' && (
             <ComplianceView testCases={testCases} />
          )}

          {activeTab === 'settings' && (
             <SettingsView config={config} setConfig={setConfig} />
          )}
        </div>
      </main>
    </div>
  );
}