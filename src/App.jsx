import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';

// Components
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Modal from './components/Modal.jsx';
import Toast from './components/Toast.jsx';
import HRBot from './components/HRBot.jsx';
import CandidateProfileModal from './components/CandidateProfileModal.jsx';
import RecruitmentModalContent from './components/RecruitmentModalContent.jsx';
import EmployeeModalContent from './components/EmployeeModalContent.jsx';
import CandidateModalContent from './components/CandidateModalContent.jsx';
import AdminProfileModal from './components/AdminProfileModal.jsx';
import QuickActionModalContent from './components/QuickActionModalContent.jsx';

// Views
import LoginView from './views/LoginView.jsx';
import DashboardView from './views/DashboardView.jsx';
import RecruitmentView from './views/RecruitmentView.jsx';
import CandidatesView from './views/CandidatesView.jsx';
import EmployeesView from './views/EmployeesView.jsx';
import AttendanceView from './views/AttendanceView.jsx';
import PayrollView from './views/PayrollView.jsx';
import ProjectsView from './views/ProjectsView.jsx';
import SettingsView from './views/SettingsView.jsx';
import EmployeePortalView from './views/EmployeePortalView.jsx';
import LeaveView from './views/LeaveView.jsx';
import AnalyticsView from './views/AnalyticsView.jsx';
import EEOReportsView from './views/EEOReportsView.jsx';
import ComplianceView from './views/ComplianceView.jsx';
import OfferManagementView from './views/OfferManagementView.jsx';
import DocumentsView from './views/DocumentsView.jsx';

// Context & Services
import { useAuth } from './context/AuthContext.jsx';
import { useApp } from './context/AppContext.jsx';
import { api } from './services/api.js';
import { initSocket, disconnectSocket } from './services/socket.js';

function App() {
  const { user, token, login, logout, isAdmin } = useAuth();
  const { 
    employees, setEmployees, 
    jobs, setJobs, 
    candidates, setCandidates, 
    tasks, setTasks, 
    payrolls, setPayrolls, 
    attendance, setAttendance,
    leaves, setLeaves,
    isLoading, fetchData, 
    toasts, addToast 
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || (isAdmin ? 'dashboard' : 'my-dashboard');
  
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [timeframe, setTimeframe] = useState('week');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [overrideModalTab, setOverrideModalTab] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target));
    const result = await login(formData);
    if (result.success) {
      addToast('Welcome back, ' + result.user.email);
      setActiveTab(result.user.role === 'admin' ? 'dashboard' : 'my-dashboard');
    } else {
      addToast(result.error, 'warning');
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchData(isAdmin);
      const socket = initSocket(user.employeeId || user.email);
      
      socket.on('presence_update', (users) => {
        setOnlineUsers(users);
      });

      socket.on('notification', (notif) => {
        addToast(notif.message, notif.type || 'info');
      });

      return () => disconnectSocket();
    }
  }, [token, user, fetchData, addToast]);

  const handleNewEntry = () => {
    setEditingJob(null);
    setOverrideModalTab(null);
    setIsModalOpen(true);
  };

  const deleteEmployee = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      setEmployees(employees.filter(e => e._id !== id));
      addToast('Removed from records');
    } catch (err) { addToast('Error deleting employee', 'warning'); }
  };

  const addNewEmployee = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newEmp = {
      name: fd.get('name'), role: fd.get('role'), dept: fd.get('dept'),
      status: 'Active', productivity: 100, avatar: `https://i.pravatar.cc/150?u=${Date.now()}`
    };
    try {
      const data = await api.post('/employees', newEmp);
      setEmployees([...employees, data]);
      setIsModalOpen(false);
      addToast(`Successfully added ${data.name}`);
    } catch (err) { addToast('Error adding employee', 'warning'); }
  };

  const addNewJob = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    
    // Auto-posting logic for external boards
    let currentTags = editingJob?.tags || [];
    if (fd.status === 'Active') {
      const boards = ['HireFlowCareer', 'LinkedIn', 'Indeed'];
      boards.forEach(board => {
        if (!currentTags.includes(board)) {
          currentTags = [...currentTags, board];
        }
      });
    } else {
      currentTags = currentTags.filter(t => !['HireFlowCareer', 'LinkedIn', 'Indeed'].includes(t));
    }

    const jobPayload = {
      ...fd,
      tags: currentTags,
      indeedStatus: fd.status === 'Active' ? 'Live' : (editingJob?.indeedStatus || 'Not Published')
    };

    try {
      if (editingJob) {
        const data = await api.put(`/jobs/${editingJob._id}`, jobPayload);
        setJobs(prev => prev.map(j => j._id === editingJob._id ? data : j));
        addToast(`Updated job: ${data.title}`);
        if (jobPayload.status === 'Active') {
          addToast('Syncing with LinkedIn & Indeed...', 'info');
        }
      } else {
        const data = await api.post('/jobs', { ...jobPayload, dept: 'New Dept' });
        setJobs([...jobs, data]);
        addToast(`Job posting created for ${data.title}`);
      }
      setIsModalOpen(false);
      setEditingJob(null);
    } catch (err) { addToast('Error saving job', 'warning'); }
  };

  const handleExport = () => {
    let dataToExport = [];
    let fileName = `HireFlow_${activeTab}_${new Date().toISOString().split('T')[0]}.xlsx`;

    switch(activeTab) {
      case 'employees':
        dataToExport = employees.map(({ name, role, dept, status, productivity }) => ({ Name: name, Role: role, Department: dept, Status: status, 'Productivity %': productivity }));
        break;
      case 'candidates':
        dataToExport = candidates.map(({ name, role, stage, score, match, email }) => ({ Name: name, Role: role, Stage: stage, Score: score, Match: match, Email: email }));
        break;
      case 'recruitment':
        dataToExport = jobs.map(({ title, company, dept, status, type, count }) => ({ Title: title, Company: company, Department: dept, Status: status, Type: type, Applicants: count }));
        break;
      case 'payroll':
      case 'my-payroll':
        dataToExport = payrolls.map(({ employeeId, month, year, netSalary, status }) => {
          const emp = employees.find(e => e._id === employeeId);
          return { Employee: emp?.name || 'N/A', Month: month, Year: year, 'Net Salary': netSalary, Status: status };
        });
        break;
      case 'tasks':
      case 'my-tasks':
        dataToExport = tasks.map(({ title, projectName, status, priority, dueDate }) => ({ Title: title, Project: projectName, Status: status, Priority: priority, 'Due Date': dueDate ? new Date(dueDate).toLocaleDateString() : 'N/A' }));
        break;
      case 'attendance':
      case 'my-attendance':
        dataToExport = attendance.map(({ employeeId, date, clockIn, clockOut, status }) => {
          const emp = employees.find(e => e._id === employeeId);
          return { Employee: emp?.name || 'N/A', Date: date, 'Clock In': clockIn, 'Clock Out': clockOut, Status: status };
        });
        break;
      case 'leaves':
      case 'my-leaves':
        dataToExport = leaves.map(({ employeeId, type, startDate, endDate, status, reason }) => {
          const emp = employees.find(e => e._id === employeeId);
          return { Employee: emp?.name || 'N/A', Type: type, Start: new Date(startDate).toLocaleDateString(), End: new Date(endDate).toLocaleDateString(), Status: status, Reason: reason };
        });
        break;
      case 'dashboard':
      case 'my-dashboard':
        dataToExport = [
          { Metric: 'Total Employees', Value: employees.length },
          { Metric: 'Active Jobs', Value: jobs.length },
          { Metric: 'Total Candidates', Value: candidates.length },
          { Metric: 'Pending Payroll', Value: payrolls.filter(p => p.status === 'Pending').length }
        ];
        break;
      case 'compliance':
      case 'eeo-reports':
      case 'offers':
      case 'analytics':
      case 'documents':
        // Generic export for other tabs using available counts
        dataToExport = [
          { Tab: activeTab, 'Generated At': new Date().toLocaleString() },
          { 'Total Employees': employees.length },
          { 'Total Candidates': candidates.length }
        ];
        break;
      default:
        addToast('Export started for ' + activeTab);
        dataToExport = [{ Message: 'Detailed report for ' + activeTab + ' is being generated.' }];
    }

    if (dataToExport.length === 0) {
      addToast('No data to export', 'warning');
      return;
    }

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, fileName);
    addToast(`Exported ${activeTab} data to Excel`);
  };

  const addNewCandidate = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    addToast('Parsing resume with AI...');
    try {
      const data = await api.upload('/candidates', fd);
      setCandidates([...candidates, data]);
      setIsModalOpen(false);
      addToast(`Added & Parsed: ${data.name}`);
    } catch (err) { addToast('Error adding candidate', 'warning'); }
  };

  const updateCandidate = async (id, updates) => {
    try {
      const data = await api.put(`/candidates/${id}`, updates);
      setCandidates(prev => prev.map(c => c._id === id ? data : c));
      setSelectedCandidate(null);
      addToast('Candidate profile updated');
    } catch (err) { addToast('Error updating candidate', 'warning'); }
  };

  const convertToEmployee = async (can) => {
    const newEmp = {
      name: can.name, role: can.role, dept: 'Engineering',
      status: 'Active', productivity: can.score, avatar: can.avatar,
      email: can.email
    };
    try {
      const data = await api.post('/employees', newEmp);
      await api.delete(`/candidates/${can._id}`);
      setEmployees([...employees, data]);
      setCandidates(prev => prev.filter(c => c._id !== can._id));
      setSelectedCandidate(null);
      addToast(`${can.name} is now a member of the team!`);
    } catch (err) { addToast('Error converting candidate', 'warning'); }
  };

  const renderContent = () => {
    if (!isAdmin) {
      switch(activeTab) {
        case 'my-dashboard': return <EmployeePortalView user={user} setActiveTab={setActiveTab} />;
        case 'my-attendance': return <AttendanceView user={user} />;
        case 'my-payroll': return <PayrollView employeeOnly user={user} payrolls={payrolls} setPayrolls={setPayrolls} employees={employees} />;
        case 'my-leaves': return <LeaveView user={user} addToast={addToast} />;
        case 'my-tasks': return <ProjectsView user={user} tasks={tasks} setTasks={setTasks} employees={employees} />;
        case 'settings': return <SettingsView />;
        default: return <EmployeePortalView user={user} setActiveTab={setActiveTab} />;
      }
    }
    switch(activeTab) {
      case 'dashboard': return <DashboardView timeframe={timeframe} setTimeframe={setTimeframe} employees={employees} tasks={tasks} payrolls={payrolls} candidates={candidates} />;
      case 'analytics': return <AnalyticsView />;
      case 'recruitment': return <RecruitmentView jobs={jobs} searchQuery={searchQuery} addToast={addToast} setJobs={setJobs} onEditJob={(j) => { setEditingJob(j); setIsModalOpen(true); }} />;
      case 'candidates': return <CandidatesView candidates={candidates} setCandidates={setCandidates} searchQuery={searchQuery} addToast={addToast} onSelectCandidate={setSelectedCandidate} />;
      case 'employees': return <EmployeesView employees={employees} setEmployees={setEmployees} addToast={addToast} onEditEmployee={(emp) => { setEditingJob(emp); setIsModalOpen(true); }} />;
      case 'attendance': return <AttendanceView user={user} />;
      case 'payroll': return <PayrollView payrolls={payrolls} setPayrolls={setPayrolls} employees={employees} />;
      case 'tasks': return <ProjectsView user={user} tasks={tasks} setTasks={setTasks} employees={employees} />;
      case 'offers': return <OfferManagementView candidates={candidates} jobs={jobs} />;
      case 'compliance': return <ComplianceView employees={employees} candidates={candidates} addToast={addToast} />;
      case 'eeo-reports': return <EEOReportsView employees={employees} candidates={candidates} />;
      case 'documents': return <DocumentsView addToast={addToast} />;
      case 'settings': return <SettingsView />;
      default: return (
        <div className="h-[400px] flex flex-col items-center justify-center gap-4">
          <Settings size={48} className="text-slate-300" />
          <div className="text-center">
            <h2 className="text-xl font-bold">Section Under Construction</h2>
            <p className="text-sm text-text-muted">We're polishing this feature for the next release.</p>
          </div>
        </div>
      );
    }
  };

  const getModalTitle = () => {
    const tab = overrideModalTab || activeTab;
    if (tab === 'employees') return 'Add New Employee';
    if (tab === 'recruitment') return editingJob ? 'Edit Job Posting' : 'Post New Job';
    if (tab === 'candidates') return 'Add New Candidate';
    if (tab === 'dashboard') return 'Quick Actions';
    return 'New Entry';
  };

  if (!token) return <LoginView onLogin={handleLogin} />;

  return (
    <div className="flex min-h-screen bg-bg-main">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={logout} 
        onProfileClick={() => setIsProfileOpen(true)}
        onlineUsers={onlineUsers} 
      />
      
      <main className="flex-1 px-10 py-8 overflow-y-auto">
         <div className="max-w-7xl mx-auto">
           <Header 
             title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1).replace('my-', 'My ')} 
             searchQuery={searchQuery} 
             setSearchQuery={setSearchQuery} 
             onNewEntry={handleNewEntry} 
             onExport={handleExport}
             addToast={addToast}
           />

           {isLoading && activeTab === 'dashboard' ? (
             <div className="h-[400px] flex items-center justify-center">
               <div className="animate-spin h-8 w-8 border-2 border-[#00a8a8] border-t-transparent rounded-full"></div>
             </div>
           ) : renderContent()}
         </div>
       </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={getModalTitle()} maxWidth={(overrideModalTab || activeTab) === 'recruitment' ? '800px' : '500px'}>
        {(overrideModalTab || activeTab) === 'dashboard' && <QuickActionModalContent onSelect={setOverrideModalTab} />}
        {(overrideModalTab || activeTab) === 'employees' && <EmployeeModalContent addNewEmployee={addNewEmployee} />}
        {(overrideModalTab || activeTab) === 'recruitment' && <RecruitmentModalContent editingJob={editingJob} addNewJob={addNewJob} enhanceJobDescription={(d) => api.post('/ai/enhance-job-description', d)} addToast={addToast} />}
        {(overrideModalTab || activeTab) === 'candidates' && <CandidateModalContent addNewCandidate={addNewCandidate} jobs={jobs} />}
      </Modal>

      <CandidateProfileModal 
        candidate={selectedCandidate} 
        onClose={() => setSelectedCandidate(null)} 
        onUpdate={updateCandidate}
        onConvert={convertToEmployee}
        addToast={addToast}
      />

      <AdminProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onLogout={logout}
        addToast={addToast}
      />

      <HRBot user={user} />
      <Toast toasts={toasts} />
    </div>
  );
}

export default App;
