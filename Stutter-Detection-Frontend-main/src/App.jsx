import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Analyze from "./pages/Analyze";
import Results from "./pages/Results";
import Dashboard from "./pages/Dashboard";
import Documentation from "./pages/Documentation";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Privacy from "./pages/Privacy"
import Terms from "./pages/Terms"
import Contact from "./pages/Contact"
import PrivateRoute from "./components/PrivateRoute";
import PatientInfo from "./pages/PatientInfo";
import SLPPatients from "./pages/SLPPatients";
import AllResults from "./pages/AllResults";
import SharedResult from "./pages/SharedResult";
import SLPProfile from "./pages/SLPProfile";
import SLPDirectory from "./pages/SLPDirectory";


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Layout>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/patient-info" element={<PatientInfo />} />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/patients"
            element={
              <PrivateRoute>
                <SLPPatients />
              </PrivateRoute>
            }
          />
          <Route
            path="/analyze"
            element={
              <PrivateRoute>
                <Analyze />
              </PrivateRoute>
            }
          />
          <Route
            path="/results"
            element={
              <PrivateRoute>
                <Results />
              </PrivateRoute>
            }
          />
          <Route path="/documentation" element={<Documentation />} />
          <Route
            path="/all-results"
            element={
              <PrivateRoute>
                <AllResults />
              </PrivateRoute>
            }
          />
          <Route path="/shared/:token" element={<SharedResult />} />
          <Route
            path="/slp-profile"
            element={
              <PrivateRoute>
                <SLPProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/find-slp"
            element={
              <PrivateRoute>
                <SLPDirectory />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Layout>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
