import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import EmployeeProfile from './pages/EmployeeProfile';
import LeaveList from './pages/LeaveList';
import AttendanceList from './pages/AttendanceList';
import VacancyList from './pages/VacancyList';
import VacancyDetail from './pages/VacancyDetail';
import TaskList from './pages/TaskList';
import ShiftList from './pages/ShiftList';
import DepartmentList from './pages/DepartmentList';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';

const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes inside MainLayout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/new" element={<EmployeeForm />} />
          <Route path="/employees/:id" element={<EmployeeProfile />} />
          <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          <Route path="/leaves" element={<LeaveList />} />
          <Route path="/attendance" element={<AttendanceList />} />
          <Route path="/recruiting" element={<VacancyList />} />
          <Route path="/recruiting/vacancies/:id" element={<VacancyDetail />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/shifts" element={<ShiftList />} />
          <Route path="/departments" element={<DepartmentList />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
