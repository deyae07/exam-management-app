import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import LoginPage from './pages/LoginPage';
import ExamenPage from './pages/ExamenPage';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardResponsable from './pages/DashboardResponsable';
import LandingPage from './pages/LandingPage';
import DashboardEnseignant from "./pages/DashboardEnseignant.jsx";
import DashboardEtudiant from "./pages/DashboardEtudiant.jsx";


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route 
            path="/examen/:examenId" 
            element={
              <PrivateRoute allowedRoles={['ETUDIANT']}>
                <ExamenPage />
              </PrivateRoute>
            } 
          />
          
          <Route 
            path="/dashboardAdmin"
            element={
              <PrivateRoute allowedRoles={['ADMIN']}>
                <DashboardAdmin />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/dashboardResponsable"
            element={
              <PrivateRoute allowedRoles={['RESPONSABLE']}>
                <DashboardResponsable />
              </PrivateRoute>
            } 
          />
            <Route
                path="/dashboardEnseignant"
                element={
                    <PrivateRoute allowedRoles={['ENSEIGNANT']}>
                        <DashboardEnseignant />
                    </PrivateRoute>
                }
            />

            <Route
                path="/dashboardEtudiant"
                element={
                    <PrivateRoute allowedRoles={['ETUDIANT']}>
                        <DashboardEtudiant />
                    </PrivateRoute>
                }
            />
          
          {/* Default route redirects to /login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
