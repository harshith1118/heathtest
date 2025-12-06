import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ArrowUpRight, CheckCircle, AlertCircle, FileStack, ShieldAlert } from 'lucide-react';
import { StatMetric } from '../types';

interface DashboardProps {
  stats: StatMetric[];
}

const dataCompliance = [
  { name: 'Compliant', value: 85, color: '#10b981' }, // Emerald 500
  { name: 'Pending Review', value: 10, color: '#f59e0b' }, // Amber 500
  { name: 'Non-Compliant', value: 5, color: '#ef4444' }, // Red 500
];

const dataTrends = [
  { name: 'Mon', Generated: 12, Approved: 8 },
  { name: 'Tue', Generated: 19, Approved: 12 },
  { name: 'Wed', Generated: 15, Approved: 10 },
  { name: 'Thu', Generated: 25, Approved: 18 },
  { name: 'Fri', Generated: 32, Approved: 24 },
];

export const Dashboard: React.FC<DashboardProps> = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Test Cases', value: '1,248', icon: FileStack, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Automated Coverage', value: '94%', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Critical Bugs Prevented', value: '12', icon: ShieldAlert, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Compliance Gaps', value: '3', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className={`${stat.bg} p-3 rounded-lg`}>
                  <Icon className={`${stat.color}`} size={24} />
                </div>
                <span className="flex items-center text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  +12% <ArrowUpRight size={12} className="ml-1" />
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Compliance Status (ISO 13485)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataCompliance}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataCompliance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Generation Velocity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataTrends}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="Generated" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};