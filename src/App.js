import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

import JanuaryDashboard from "./pages/JanuaryDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./components/PageSegment/NotFound";
import DecemberDashboard from "./pages/Dashboard";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Router>
      <Routes>
        {/* Login */}
        <Route path="/" element={<Login />} />
        {/* Normal dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        ✅ January dashboard
        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
