import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Parcels from './pages/Parcels';
import ParcelDetail from './pages/ParcelDetail';
import Transfers from './pages/Transfers';
import Encumbrances from './pages/Encumbrances';
import Reports from './pages/Reports';
import Staff from './pages/Staff';
import Partner from './pages/Partner';
import PublicSearch from './pages/PublicSearch';
import Layout from './components/Layout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return localStorage.getItem('lr_token') ? <>{children}</> : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<PublicSearch />} />
        <Route path="/login" element={<Login />} />
        <Route path="/partner" element={<Partner />} />
        <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/parcels" element={<PrivateRoute><Layout><Parcels /></Layout></PrivateRoute>} />
        <Route path="/parcels/:id" element={<PrivateRoute><Layout><ParcelDetail /></Layout></PrivateRoute>} />
        <Route path="/transfers" element={<PrivateRoute><Layout><Transfers /></Layout></PrivateRoute>} />
        <Route path="/encumbrances" element={<PrivateRoute><Layout><Encumbrances /></Layout></PrivateRoute>} />
        <Route path="/reports" element={<PrivateRoute><Layout><Reports /></Layout></PrivateRoute>} />
        <Route path="/staff" element={<PrivateRoute><Layout><Staff /></Layout></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
