import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Colleges from './pages/Colleges';
import Cutoffs from './pages/Cutoffs';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CollegeDetails from './pages/CollegeDetails';
import Admin from './pages/Admin';
import AICounselor from './pages/AICounselor';
import ChoiceFilling from './pages/ChoiceFilling';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public Route */}
          <Route path="login" element={<Login />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route index element={<Home />} />
            <Route path="colleges" element={<Colleges />} />
            <Route path="colleges/:id" element={<CollegeDetails />} />
            <Route path="cutoffs" element={<Cutoffs />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="admin" element={<Admin />} />
            <Route path="ai-counselor" element={<AICounselor />} />
            <Route path="choice-filling" element={<ChoiceFilling />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
