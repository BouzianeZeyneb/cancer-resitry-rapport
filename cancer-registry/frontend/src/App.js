import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

import Chat from './pages/Chat';
import EditeurRapport from './pages/EditeurRapport';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientForm from './pages/PatientForm';
import PatientDetail from './pages/PatientDetail';
import CasCancer from './pages/CasCancer';
import CasForm from './pages/CasForm';
import CasDetail from './pages/CasDetail';
import Statistiques from './pages/Statistiques';
import CarteSIG from './pages/CarteSIG';
import Utilisateurs from './pages/Utilisateurs';
import { AuditLogs } from './pages/AuditLogs';
import RendezVous from './pages/RendezVous';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/patients" element={<ProtectedRoute><Patients /></ProtectedRoute>} />
      <Route path="/patients/nouveau" element={<ProtectedRoute><PatientForm /></ProtectedRoute>} />
      <Route path="/patients/:id" element={<ProtectedRoute><PatientDetail /></ProtectedRoute>} />
      <Route path="/patients/:id/modifier" element={<ProtectedRoute><PatientForm /></ProtectedRoute>} />
      <Route path="/cas-cancer" element={<ProtectedRoute><CasCancer /></ProtectedRoute>} />
      <Route path="/cas-cancer/nouveau" element={<ProtectedRoute><CasForm /></ProtectedRoute>} />
      <Route path="/cas-cancer/:id" element={<ProtectedRoute><CasDetail /></ProtectedRoute>} />
      <Route path="/statistiques" element={<ProtectedRoute><Statistiques /></ProtectedRoute>} />
      <Route path="/carte" element={<ProtectedRoute><CarteSIG /></ProtectedRoute>} />
      <Route path="/rendez-vous" element={<ProtectedRoute><RendezVous /></ProtectedRoute>} />
      <Route path="/editeur-rapport" element={<ProtectedRoute><EditeurRapport /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="/utilisateurs" element={<ProtectedRoute adminOnly><Utilisateurs /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute adminOnly><AuditLogs /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { fontFamily: 'Sora, sans-serif', fontSize: 13.5 } }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
