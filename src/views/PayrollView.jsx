import React, { useState, useEffect } from 'react';
import { ShieldCheck, Activity, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';

const PayrollView = ({ employeeOnly, user, payrolls, setPayrolls, employees }) => {
  const [generating, setGenerating] = useState(false);
  const [insights, setInsights] = useState(null);
  const [auditing, setAuditing] = useState(false);

  useEffect(() => {
    if (!payrolls || payrolls.length === 0) {
      api.get('/payroll').then(data => {
        if (employeeOnly && user) {
          setPayrolls(data.filter(p => p.employeeId?.name === user.email.split('@')[0] || p.employeeId?._id === user.employeeId));
        } else {
          setPayrolls(data);
        }
      }).catch(console.error);
    }
  }, [employeeOnly, user, payrolls, setPayrolls]);

  const runAudit = async () => {
    setAuditing(true);
    try {
      const data = await api.get('/analytics/payroll-insights');
      setTimeout(() => {
        setInsights(data);
        setAuditing(false);
      }, 1500);
    } catch (err) { 
      console.error(err);
      setAuditing(false);
    }
  };

  const generatePayroll = async () => {
    setGenerating(true);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const year = new Date().getFullYear();
    for (const emp of employees) {
      await api.post('/payroll/calculate', { employeeId: emp._id, month, year, baseSalary: 8000 });
    }
    const data = await api.get('/payroll');
    setPayrolls(data);
    setGenerating(false);
  };

  const safeEmployees = employees || [];
  const totalDisbursement = payrolls.reduce((s, p) => s + (p.netSalary || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      {!employeeOnly && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm border-l-4 border-blue-600">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck size={20} className="text-blue-600" /> Payroll Optimizer
            </h3>
            <button 
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium text-sm hover:bg-blue-100 disabled:opacity-50"
              onClick={runAudit}
              disabled={auditing}
            >
              <Activity size={16} /> {auditing ? 'Scanning...' : 'Run Audit'}
            </button>
          </div>

          {insights ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="text-xs font-medium text-slate-500 uppercase mb-2">Overtime Leakage</div>
                <div className="text-xl font-semibold text-red-600">${insights.predictedOvertime?.toLocaleString() || 0}</div>
                <p className="text-xs text-slate-500 mt-2">Forecasted for next cycle.</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="text-xs font-medium text-slate-500 uppercase mb-2">Anomalies Detected</div>
                <div className="flex flex-col gap-1">
                  {insights.anomalies?.slice(0, 3).map((a, i) => (
                    <div key={i} className="text-xs flex justify-between">
                      <span className="font-medium">{a.employee}</span>
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700">{a.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="text-xs font-medium text-slate-500 uppercase mb-2">Savings Opportunity</div>
                <div className="text-sm font-medium text-emerald-600">Potential: ${insights.savings?.[0]?.amount || 0}</div>
                <p className="text-xs text-slate-500 mt-2">{insights.savings?.[0]?.recommendation}</p>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-8 text-slate-500 border-2 border-dashed border-slate-200 rounded-lg">
              Click "Run Audit" to identify optimizations and anomalies.
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Disbursement', value: `$${totalDisbursement.toLocaleString()}`, color: 'text-blue-600' },
          { label: 'Employees on Payroll', value: safeEmployees.length, color: 'text-emerald-600' },
          { label: 'Payroll Records', value: payrolls.length, color: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
            <div className="text-slate-500 text-sm">{s.label}</div>
            <div className={`text-2xl font-semibold ${s.color} mt-1`}>{s.value}</div>
          </div>
        ))}
      </div>
      
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white">
          <h3 className="text-lg font-semibold text-slate-900">{employeeOnly ? 'My Payslips' : 'Payroll Manager'}</h3>
          {!employeeOnly && (
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50" onClick={generatePayroll} disabled={generating}>
              <Play size={16} /> {generating ? 'Calculating...' : 'Run Payroll'}
            </button>
          )}
        </div>
        <div className="w-full overflow-x-auto bg-white">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Month</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Base Salary</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-505 uppercase">Bonus</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Deductions</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Net Salary</th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payrolls.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-slate-500 py-12">No payroll records. Click "Run Payroll" to generate.</td></tr>
              ) : payrolls.map((p, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3">
                    <span className="text-sm font-medium text-slate-700">{p.employeeId?.name || 'Employee'}</span>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-600">{p.month}/{p.year}</td>
                  <td className="px-6 py-3 text-sm text-slate-600 font-mono">${(p.baseSalary || 0).toLocaleString()}</td>
                  <td className="px-6 py-3 text-sm font-mono text-emerald-600 bg-emerald-50/30">+${p.bonus || 0}</td>
                  <td className="px-6 py-3 text-sm font-mono text-red-600 bg-red-50/30">-${p.deductions || 0}</td>
                  <td className="px-6 py-3 text-sm font-semibold text-blue-700 font-mono bg-blue-50/30">${(p.netSalary || 0).toLocaleString()}</td>
                  <td className="px-6 py-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{p.status || 'Pending'}</span>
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

export default PayrollView;
