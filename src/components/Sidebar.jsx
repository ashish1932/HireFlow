import { useNavigate } from 'react-router-dom';

const Sidebar = ({ activeTab, setActiveTab, user, onLogout, onProfileClick, onlineUsers = [] }) => {
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin' || user?.role === 'manager';

  const adminMenu = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'recruitment', label: 'Openings' },
    { id: 'candidates', label: 'Candidates' },
    { id: 'employees', label: 'Employees' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'payroll', label: 'Payroll' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'offers', label: 'Offers' },
    { id: 'compliance', label: 'Compliance' },
    { id: 'eeo-reports', label: 'EEO Reports' },
    { id: 'documents', label: 'Documents' },
  ];

  const employeeMenu = [
    { id: 'my-dashboard', label: 'Dashboard' },
    { id: 'my-attendance', label: 'Attendance' },
    { id: 'my-payroll', label: 'Payslips' },
    { id: 'my-leaves', label: 'Leaves' },
    { id: 'my-tasks', label: 'Tasks' },
  ];

  const menuItems = isAdmin ? adminMenu : employeeMenu;

  return (
    <aside className="w-64 bg-white border-r border-border-subtle flex flex-col h-screen sticky top-0 shadow-sm">
      <div className="p-5 flex flex-col border-b border-border-subtle">
        <h1 className="text-xl font-bold text-slate-800 leading-tight">HireFlow</h1>
        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Workforce OS</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 hireflow-scrollbar">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const isLink = item.type === 'link';
          
          const handleClick = () => {
            if (isLink) navigate(item.path);
            else setActiveTab(item.id);
          };
          
          return (
            <button
              key={item.id}
              onClick={handleClick}
              className={`hireflow-sidebar-item w-full ${isActive ? 'active' : ''}`}
            >
              <span className="text-[14px]">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#00a8a8]"></div>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border-subtle bg-slate-50/50">
        <button 
          onClick={onProfileClick}
          className="w-full flex items-center gap-3 mb-3 p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all text-left"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-800 to-slate-600 border-2 border-white flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">{user?.email?.split('@')[0]}</p>
            <p className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">{user?.role}</p>
          </div>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md text-sm font-semibold transition-all"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
