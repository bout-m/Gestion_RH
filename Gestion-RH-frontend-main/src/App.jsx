import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Employees  from './pages/Employees';
import Divisions  from './pages/Divisions';
import Notations  from './pages/Notations';
import Promotions from './pages/Promotions';
import Layout     from './components/Layout';

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={
                    <PrivateRoute><Layout /></PrivateRoute>
                }>
                    <Route index           element={<Dashboard />} />
                    <Route path="employees" element={<Employees />} />
                    <Route path="divisions" element={<Divisions />} />
                    <Route path="notations" element={<Notations />} />
                    <Route path="promotions" element={<Promotions />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;