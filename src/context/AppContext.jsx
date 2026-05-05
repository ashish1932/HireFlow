import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const fetchData = useCallback(async (isAdmin = false) => {
    setIsLoading(true);
    try {
      if (isAdmin) {
        // Admin/manager: fetch all data including protected endpoints
        const [empData, jobData, canData, taskData, payrollData, attendanceData, leaveData] = await Promise.all([
          api.get('/employees'),
          api.get('/jobs'),
          api.get('/candidates'),
          api.get('/tasks'),
          api.get('/payroll'),
          api.get('/attendance'),
          api.get('/leaves')
        ]);
        setEmployees(empData);
        setJobs(jobData);
        setCandidates(canData);
        setTasks(taskData);
        setPayrolls(payrollData);
        setAttendance(attendanceData);
        setLeaves(leaveData);
      } else {
        // Employee: only fetch non-restricted endpoints
        const [taskData, payrollData] = await Promise.all([
          api.get('/tasks'),
          api.get('/payroll')
        ]);
        setTasks(taskData);
        setPayrolls(payrollData);
      }
    } catch (err) {
      addToast('Error fetching data from server', 'warning');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  const value = {
    employees, setEmployees,
    jobs, setJobs,
    candidates, setCandidates,
    tasks, setTasks,
    payrolls, setPayrolls,
    attendance, setAttendance,
    leaves, setLeaves,
    isLoading, fetchData,
    toasts, addToast
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
