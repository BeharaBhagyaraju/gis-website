import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Users, Plus } from "lucide-react";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button"; // ✅ Import ShadCN Button

function ManagerProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get(`/projects/${user._id}/projects`); // GET all projects of the manager
        console.log("Fetched Projects:", res.data.projects);
        setProjects(res.data.projects || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch projects");
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading)
    return (
      <p className="text-center mt-20 text-gray-600 dark:text-gray-300">
        Loading projects...
      </p>
    );

  if (error)
    return <p className="text-center mt-20 text-red-500">{error}</p>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header + Create Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4 ">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white text-center sm:text-left ">
          Projects
        </h1>

        {/* ✅ Create Project Button */}
        <Button
          onClick={() => navigate("/projects/create")}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          Create Project
        </Button>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? (
          projects.map((project) => (
            <Card
              key={project._id}
              onClick={() => navigate(`/projects/details/${project._id}`)}
              className="cursor-pointer hover:shadow-lg transition-all border border-gray-200 dark:border-gray-700 dark:bg-gray-800"
            >
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 dark:text-white truncate">
                  {project.name}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
                  {project.description || "No description available"}
                </p>

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                    <CalendarDays className="w-4 h-4" />
                    <span>
                      {new Date(project.startDate).toLocaleDateString()} →{" "}
                      {new Date(project.deadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <Badge
                    className={
                      project.status === "completed"
                        ? "bg-green-600"
                        : project.status === "in_progress"
                        ? "bg-blue-600"
                        : project.status === "on_hold"
                        ? "bg-yellow-600"
                        : "bg-gray-500"
                    }
                  >
                    {project.status.replace("_", " ")}
                  </Badge>

                  <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-300">
                    <Users className="w-4 h-4" />
                    <span>{project.assignedSurveyors?.length || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-600 dark:text-gray-300">
            No projects found
          </p>
        )}
      </div>
    </div>
  );
}

export default ManagerProjects;
