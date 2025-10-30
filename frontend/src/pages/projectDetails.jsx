import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function ProjectDetailsPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddSurveyor, setShowAddSurveyor] = useState(false);
  const [availableSurveyors, setAvailableSurveyors] = useState([]);
  const [selectedSurveyors, setSelectedSurveyors] = useState([]);
  const [processing, setProcessing] = useState(false);

  // Fetch project details
  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${projectId}`);
      setProject(res.data.project);
    } catch (err) {
      console.error("Error fetching project:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  // Fetch available surveyors
  const fetchAvailableSurveyors = async () => {
    try {
      const res = await api.get("/users/surveyors");
      const allSurveyors = res.data.surveyors || [];
      const assignedIds = project.assignedSurveyors?.map((s) => s._id) || [];
      const unassigned = allSurveyors.filter((s) => !assignedIds.includes(s._id));
      setAvailableSurveyors(unassigned);
    } catch (err) {
      console.error("Failed to fetch surveyors", err);
    }
  };

  const handleToggleAddSurveyor = () => {
    if (!showAddSurveyor) fetchAvailableSurveyors();
    setShowAddSurveyor((prev) => !prev);
  };

  const handleCheckboxChange = (id) => {
    setSelectedSurveyors((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleAddSurveyors = async () => {
    if (selectedSurveyors.length === 0) {
      toast.error("Please select at least one surveyor.");
      return;
    }
    try {
      await api.post(`/projects/${projectId}/surveyors`, {
        surveyorIds: selectedSurveyors,
      });
      toast.success("Surveyors added successfully!");
      setSelectedSurveyors([]);
      setShowAddSurveyor(false);
      await fetchProject();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add surveyors.");
    }
  };

  // 🔹 Approve Project
  const handleApproveProject = async () => {
    try {
 
    if (!project.assignedGadgets || project.assignedGadgets.length === 0) {
      toast.error("Assign gadgets to surveyors before approving the project.");
      return;
    }
      setProcessing(true);
      const res = await api.put(`/projects/${projectId}/approve`);
      toast.success(res.data.message);
      await fetchProject();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Approval failed");
    } finally {
      setProcessing(false);
    }
  };

  // 🔹 Resume Project
  const handleResumeProject = async () => {
    try {
      setProcessing(true);
      const res = await api.put(`/projects/${projectId}/resume`);
      toast.success(res.data.message);
      await fetchProject();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to resume project");
    } finally {
      setProcessing(false);
    }
  };

  if (loading)
    return <p className="text-center mt-20 text-gray-600 dark:text-gray-300">Loading...</p>;

  if (!project)
    return <p className="text-center mt-20 text-gray-600 dark:text-gray-300">Project not found</p>;

  const surveyors = project.assignedSurveyors || [];

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-8">
      {/* Project Details */}
      <Card className="shadow-lg border-gray-200 dark:border-gray-700">
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <CardTitle className="text-3xl font-bold text-gray-800 dark:text-white">
              {project.name}
            </CardTitle>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {project.description || "No description provided."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 mt-4 sm:mt-0">
            <Badge
              className={
                project.status === "completed"
                  ? "bg-green-600"
                  : project.status === "approved"
                  ? "bg-blue-600"
                  : project.status === "stopped"
                  ? "bg-yellow-600"
                  : "bg-gray-500"
              }
            >
              {project.status?.replace("_", " ") || "Pending"}
            </Badge>
            <Badge
              className={
                project.approvalStatus === "approved"
                  ? "bg-green-500"
                  : project.approvalStatus === "rejected"
                  ? "bg-red-500"
                  : "bg-yellow-500"
              }
            >
              {project.approvalStatus?.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-gray-500 dark:text-gray-400">
            <span className="font-semibold">Start Date:</span>{" "}
            {new Date(project.startDate).toLocaleDateString()}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            <span className="font-semibold">Deadline:</span>{" "}
            {new Date(project.deadline).toLocaleDateString()}
          </p>
          <p className="text-gray-600 dark:text-gray-300">
            <span className="font-semibold">Remarks:</span>{" "}
            {project.remarks || "No remarks yet."}
          </p>

          {/* Approve or Resume Buttons */}
            
          {project.approvalStatus === "pending" ? (
            <Button
              onClick={handleApproveProject}
              disabled={processing}
              className="mt-4 bg-green-600 hover:bg-green-700"
            >
              {processing ? "Approving..." : "Approve Project"}
            </Button>
          ) : project.status === "stopped" ? (
            <Button
              onClick={handleResumeProject}
              disabled={processing}
              className="mt-4 bg-blue-600 hover:bg-blue-700"
            >
              {processing ? "Resuming..." : "Resume Project"}
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {/* Assigned Engineers */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6 text-center">
          Assigned Engineers
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {surveyors.length > 0 ? (
            surveyors.map((surveyor) => (
              <div
                key={surveyor._id}
                className="bg-white dark:bg-gray-800 shadow hover:shadow-lg rounded-xl p-5 transition-all"
              >
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="w-14 h-14">
                    <AvatarImage src={surveyor.avatar || "https://via.placeholder.com/150"} />
                    <AvatarFallback>{surveyor.name?.[0]?.toUpperCase() || "S"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white truncate">
                      {surveyor.name}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {surveyor.email}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center col-span-full text-gray-600 dark:text-gray-300">
              No engineers assigned yet
            </p>
          )}
        </div>

        {/* Add Surveyor Section */}
        <div className="flex justify-center mt-10">
          <Button
            onClick={handleToggleAddSurveyor}
            className="rounded-full px-6 py-3 text-lg bg-blue-600 hover:bg-blue-700"
          >
            {showAddSurveyor ? "Cancel" : "+ Add Surveyor"}
          </Button>
        </div>

        <AnimatePresence>
          {showAddSurveyor && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-8"
            >
              <Card className="shadow-lg border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">
                    Select Surveyors to Add
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {availableSurveyors.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {availableSurveyors.map((s) => (
                        <div
                          key={s._id}
                          className="flex items-center gap-4 p-4 rounded-lg border dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                          <Checkbox
                            checked={selectedSurveyors.includes(s._id)}
                            onCheckedChange={() => handleCheckboxChange(s._id)}
                          />
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={s.avatar || "https://via.placeholder.com/100"} />
                              <AvatarFallback>{s.name?.[0] || "S"}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-semibold text-gray-800 dark:text-white">
                                {s.name}
                              </h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{s.email}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-300 text-center py-4">
                      No unassigned surveyors available.
                    </p>
                  )}

                  <div className="flex justify-center mt-6">
                    <Button
                      onClick={handleAddSurveyors}
                      disabled={selectedSurveyors.length === 0}
                      className="rounded-full px-6 py-3 text-lg bg-green-600 hover:bg-green-700"
                    >
                      Add Selected
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Assigned Gadgets Section */}
      {project.assignedGadgets?.length > 0 && (
        <Card className="mt-10 shadow-lg border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-white">
              Assigned Gadgets
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {project.assignedGadgets.map((g, idx) => (
              <div
                key={idx}
                className="flex justify-between border-b pb-2 text-gray-700 dark:text-gray-300"
              >
                <span>{g.gadget?.name || "Unknown Gadget"}</span>
                <span>Qty: {g.quantity}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
