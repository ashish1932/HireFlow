import React, { useMemo } from 'react';
import { Contact2, BarChart3, BriefcaseBusiness, Banknote, TrendingUp } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, LineChart, Line
} from 'recharts';
import { motion } from 'framer-motion';
import { useProductivityPredictions } from '../hooks/useProductivityPredictions.js';
import { productivityDataWeek, productivityDataMonth, departmentData } from '../constants/data.js';
import { api } from '../services/api.js';

const SentimentTrends = () => {
  const [trends, setTrends] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get('/analytics/sentiment-trends')
      .then(data => {
        setTrends(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching sentiment trends:', err);
        setTrends([]);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="h-48 flex items-center justify-center text-slate-500">Loading trends...</div>;

  if (trends.length === 0) return <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No sentiment data available for this period.</div>;

  return (
    <div className="w-full h-full min-h-[180px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={trends}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="day" stroke="#64748b" fontSize={12} axisLine={false} tickLine={false} tickMargin={10} />
          <YAxis hide domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
          />
          <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} dot={{ r: 3, fill: '#2563eb', strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const DashboardView = ({ timeframe, setTimeframe, employees = [], tasks = [], payrolls = [], candidates = [] }) => {
  const chartData = timeframe === 'week' ? productivityDataWeek : productivityDataMonth;
  const { predictions, loading: predLoading } = useProductivityPredictions();

  const highRiskEmployees = predictions.filter(p => p.flightRisk === 'High');

  const totalWorkforce = employees.length;
  const avgProductivity = employees.length > 0 
    ? (employees.reduce((acc, emp) => acc + (emp.productivity || 0), 0) / employees.length).toFixed(1) 
    : 0;
  
  const activeProjectsCount = new Set(tasks.map(t => t.projectName).filter(Boolean)).size || tasks.length;
  
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const currentYear = new Date().getFullYear();
  const payrollStatus = payrolls.some(p => String(p.month).padStart(2, '0') === currentMonth && p.year === currentYear) ? 'Paid' : 'Pending';

  const dynamicDepartmentData = useMemo(() => {
    if (employees.length === 0) return departmentData;
    const deptCounts = employees.reduce((acc, emp) => {
      acc[emp.dept] = (acc[emp.dept] || 0) + 1;
      return acc;
    }, {});
    
    const colors = ['#00a8a8', '#343a40', '#6c757d', '#adb5bd', '#007bff', '#28a745'];
    return Object.entries(deptCounts).map(([name, count], i) => ({
      name,
      value: Math.round((count / employees.length) * 100),
      color: colors[i % colors.length]
    }));
  }, [employees]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Workforce', value: totalWorkforce.toLocaleString(), trend: '+12%', icon: Contact2, color: '#00a8a8' },
          { label: 'Efficiency Index', value: `${avgProductivity}%`, trend: '+2%', icon: BarChart3, color: '#28a745' },
          { label: 'Active Projects', value: activeProjectsCount, trend: 'Stable', icon: BriefcaseBusiness, color: '#007bff' },
          { label: 'Payroll Cycle', value: payrollStatus, trend: 'Monthly', icon: Banknote, color: '#343a40' },
        ].map((stat, i) => (
          <div key={i} className="hireflow-card p-5">
            <div className="flex justify-between items-center mb-3">
              <div className="p-2 bg-[#f8f9fa] rounded">
                <stat.icon size={20} style={{ color: stat.color }} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: stat.trend.includes('+') ? '#28a745' : '#6c757d' }}>{stat.trend}</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#343a40]">{stat.value}</div>
              <div className="text-[12px] font-medium text-slate-500 uppercase tracking-wide">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="hireflow-card col-span-2">
          <div className="hireflow-card-header flex justify-between items-center">
            <span>Workforce Performance Overview</span>
            <div className="flex gap-1">
              <button 
                className={`px-3 py-1 text-[11px] font-bold uppercase rounded border transition-all ${timeframe === 'week' ? 'bg-[#00a8a8] text-white border-[#00a8a8]' : 'bg-white text-slate-500 border-slate-200'}`}
                onClick={() => setTimeframe('week')}
              >Week</button>
              <button 
                className={`px-3 py-1 text-[11px] font-bold uppercase rounded border transition-all ${timeframe === 'month' ? 'bg-[#00a8a8] text-white border-[#00a8a8]' : 'bg-white text-slate-500 border-slate-200'}`}
                onClick={() => setTimeframe('month')}
              >Month</button>
            </div>
          </div>
          <div className="p-6" style={{ height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00a8a8" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00a8a8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f3f5" />
                <XAxis dataKey="name" stroke="#6c757d" fontSize={11} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis stroke="#6c757d" fontSize={11} axisLine={false} tickLine={false} tickMargin={10} />
                <Tooltip 
                  contentStyle={{ background: 'white', border: '1px solid #dee2e6', borderRadius: '4px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#00a8a8" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hireflow-card">
          <div className="hireflow-card-header">Department Allocation</div>
          <div className="p-4">
            <div style={{ height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie data={dynamicDepartmentData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                    {dynamicDepartmentData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 mt-4">
              {dynamicDepartmentData.map(dept => (
                <div key={dept.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[12px]">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: dept.color }}></div>
                    <span className="font-bold text-[#495057] uppercase tracking-wide">{dept.name}</span>
                  </div>
                  <span className="text-[12px] text-slate-500 font-bold">{dept.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="hireflow-card mb-4">
        <div className="hireflow-card-header flex justify-between items-center">
          <span>Employee Morale Index</span>
          <span className="hireflow-badge bg-[#e0f7f7] text-[#00a8a8]">Current: High (88%)</span>
        </div>
        <div className="p-6" style={{ height: '180px' }}>
          <SentimentTrends />
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
