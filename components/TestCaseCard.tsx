import React, { useState } from 'react';
import { TestCase, Priority } from '../types';
import { ChevronDown, ChevronUp, CheckCircle2, Clock, Shield } from 'lucide-react';

interface TestCaseCardProps {
  testCase: TestCase;
  index: number;
}

export const TestCaseCard: React.FC<TestCaseCardProps> = ({ testCase, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const priorityColor = {
    [Priority.HIGH]: 'bg-red-100 text-red-700 border-red-200',
    [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Priority.LOW]: 'bg-blue-100 text-blue-700 border-blue-200',
  }[testCase.priority];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div 
        className="p-4 cursor-pointer bg-white hover:bg-slate-50 transition-colors flex items-start justify-between gap-4"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
              {testCase.id}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${priorityColor}`}>
              {testCase.priority}
            </span>
            <div className="flex gap-1">
               {testCase.complianceTags.map(tag => (
                 <span key={tag} className="flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                   <Shield size={10} /> {tag}
                 </span>
               ))}
            </div>
          </div>
          <h3 className="font-semibold text-slate-800">{testCase.title}</h3>
          <p className="text-sm text-slate-500 mt-1 line-clamp-1">{testCase.description}</p>
        </div>
        <button className="text-slate-400 mt-1">
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/50 p-5 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preconditions</h4>
                <ul className="list-disc list-inside space-y-1">
                  {testCase.preconditions.map((pre, idx) => (
                    <li key={idx} className="text-sm text-slate-700">{pre}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Test Steps</h4>
                <div className="space-y-3">
                  {testCase.steps.map((step) => (
                    <div key={step.stepNumber} className="flex gap-3 text-sm bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                        {step.stepNumber}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                        <div>
                          <span className="text-xs text-slate-400 block mb-0.5">Action</span>
                          <span className="text-slate-700 font-medium">{step.action}</span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-400 block mb-0.5">Expected Result</span>
                          <span className="text-slate-600 italic flex items-center gap-1">
                            <CheckCircle2 size={12} className="text-green-500" />
                            {step.expectedResult}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Metadata</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500 flex items-center gap-2"><Clock size={14} /> Est. Duration</span>
                     <span className="font-medium">{testCase.estimatedDurationMinutes} mins</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500">Requirement ID</span>
                     <span className="font-mono bg-slate-100 px-1 rounded">{testCase.requirementId}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500">Status</span>
                     <span className="font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-xs">Draft</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};