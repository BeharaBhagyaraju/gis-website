import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ManagerDashboard from "./pages/managerDashboard";
import SurveyorCart from "./pages/surveyorCart";
import Login from "./pages/auth/Login"; 
import { ThemeProvider } from "./components/themeProvider";
import SurveyorDetails from "./pages/surveyorDetailsPage";


export default function App() {
  return (
    <ThemeProvider>
    <Router>
      <Navbar />
      <Routes>
        <Route path="/dashboard" element={<ManagerDashboard />} />
        <Route path="/cart" element={<SurveyorCart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/surveyors/profile/:id" element={<SurveyorDetails />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}
