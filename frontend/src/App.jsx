import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ManagerDashboard from "./pages/managerDashboard";
import Login from "./pages/auth/Login";
import { ThemeProvider } from "./components/themeProvider";
import SurveyorDetails from "./pages/surveyorDetailsPage";
import Store from "./pages/store";
import CartPage from "./pages/cart";

export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/dashboard" element={<ManagerDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/surveyors/profile/:id" element={<SurveyorDetails />} />
          <Route path="/store" element={<Store />} />
          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}
