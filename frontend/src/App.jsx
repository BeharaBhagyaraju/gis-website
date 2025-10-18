import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ManagerDashboard from "./pages/managerDashboard";
import Login from "./pages/auth/Login";
import { ThemeProvider } from "./components/themeProvider";
import SurveyorDetails from "./pages/surveyorDetailsPage";
import Store from "./pages/store";
import CartPage from "./pages/cart";
import { Toaster } from "sonner";
import ManagerProjects from "./pages/managerProjects";
import NotificationsPage from "./pages/NotificationsPage";
import CreateProject from "./pages/createProject";
import Error403 from "./components/error403";
import AddCategory from "./pages/addCategories";

import ProjectDetails from "./pages/projectDetails";
export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <Toaster richColors position="top-right" />
        <Navbar />
        <Routes>
          <Route path="/dashboard" element={<ManagerDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/surveyors/profile/:id" element={<SurveyorDetails />} />
          <Route path="/store" element={<Store />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path = "/projects" element = {<ManagerProjects />} />
          <Route path = "/projects/create" element = {<CreateProject />} />
          <Route path="/projects/details/:projectId" element={<ProjectDetails />} />
          <Route path = "/error403" element = {<Error403 />} />
          <Route path = "/categories/add" element = {<AddCategory />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}



