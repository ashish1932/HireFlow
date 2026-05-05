import React from 'react';
import { TrendingUp, TrendingDown, Trash2, Edit2 } from 'lucide-react';
import { useProductivityPredictions } from '../hooks/useProductivityPredictions';
import DataTable from '../components/DataTable';
import { api } from '../services/api';

const EmployeesView = ({ employees, setEmployees, addToast, onEditEmployee }) => {
  const { predictions } = useProductivityPredictions();

  const handleBulkDelete = async (ids) => {
    if (window.confirm(`Are you sure you want to delete ${ids.length} employees?`)) {
      try {
        await Promise.all(ids.map(id => api.delete(`/employees/${id}`)));
        setEmployees(prev => prev.filter(e => !ids.includes(e._id)));
        addToast(`Successfully deleted ${ids.length} records`);
      } catch (err) {
        addToast('Error performing bulk delete', 'warning');
      }
    }
  };

  const handleDeleteRow = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      setEmployees(prev => prev.filter(e => e._id !== id));
      addToast('Employee removed successfully');
    } catch (err) {
      addToast('Error deleting employee', 'warning');
    }
  };

  const columns = [
    { 
      key: 'name', 
      label: 'Employee',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
          <div className="font-medium text-slate-900">{val}</div>
        </div>
      )
    },
    { key: 'role', label: 'Role' },
    { 
      key: 'dept', 
      label: 'Department',
      render: (val) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{val}</span>
    },
    { 
      key: 'productivity', 
      label: 'Efficiency',
      render: (val) => (
        <div className="flex items-center gap-3 min-w-[120px]">
          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${val}%` }}></div>
          </div>
          <span className="font-medium text-xs">{val}%</span>
        </div>
      )
    },
    {
      key: 'riskLevel',
      label: 'Risk Level',
      render: (_, row) => {
        const pred = predictions.find(p => p.employeeId === row._id);
        if (!pred) return <span className="text-slate-300">—</span>;
        return (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${pred.flightRisk === 'High' ? 'bg-red-50 text-red-700' : pred.flightRisk === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
            {pred.flightRisk}
          </span>
        );
      }
    },
    {
      key: 'forecast',
      label: 'Forecast',
      render: (_, row) => {
        const pred = predictions.find(p => p.employeeId === row._id);
        if (!pred) return <span className="text-slate-300">—</span>;
        return (
          <div className="flex items-center gap-2 font-medium text-slate-700">
            {pred.predictedProductivity}%
            {parseFloat(pred.predictedProductivity) > row.productivity ? <TrendingUp size={14} className="text-emerald-500" /> : <TrendingDown size={14} className="text-red-500" />}
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Workforce Directory</h2>
          <p className="text-sm text-slate-500">Manage, monitor, and analyze employee performance.</p>
        </div>
      </div>
      
      <DataTable 
        title="Workforce Directory"
        data={employees} 
        columns={columns} 
        onBulkDelete={handleBulkDelete}
        onEditRow={onEditEmployee}
        onDeleteRow={handleDeleteRow}
      />
    </div>
  );
};

export default EmployeesView;
