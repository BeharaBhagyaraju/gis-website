import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ManagerDashboard from "./pages/managerDashboard";
import SurveyorCart from "./pages/surveyorCart";
import CardDemo from "./pages/auth/Login";
import { ThemeProvider } from "./components/themeProvider";


export default function App() {
  return (
    <ThemeProvider>
    <Router>
      <Navbar />
      <Routes>
        <Route path="/dashboard" element={<ManagerDashboard />} />
        <Route path="/cart" element={<SurveyorCart />} />
        <Route path="/login" element={<CardDemo />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}
