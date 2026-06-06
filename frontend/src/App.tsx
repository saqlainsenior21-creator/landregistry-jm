import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Parcels from './pages/Parcels';
import ParcelDetail from './pages/ParcelDetail';
import Transfers from './pages/Transfers';
import Encumbrances from './pages/Encumbrances';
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
        <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/parcels" element={<PrivateRoute><Layout><Parcels /></Layout></PrivateRoute>} />
        <Route path="/parcels/:id" element={<PrivateRoute><Layout><ParcelDetail /></Layout></PrivateRoute>} />
        <Route path="/transfers" element={<PrivateRoute><Layout><Transfers /></Layout></PrivateRoute>} />
        <Route path="/encumbrances" element={<PrivateRoute><Layout><Encumbrances /></Layout></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
