import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function SurveyorDetails() {
  const { id } = useParams();
  const [surveyor, setSurveyor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSurveyor = async () => {
      try {
        const response = await api.get(`/users/surveyors/profile/${id}`);
        setSurveyor(response.data.user);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch surveyor");
      } finally {
        setLoading(false);
      }
    };
    fetchSurveyor();
  }, [id]);

  if (loading)
    return <p className="text-center mt-20 text-gray-600 dark:text-gray-300">Loading...</p>;
  if (error)
    return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (!surveyor) return null;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Card className="shadow-lg rounded-2xl bg-white dark:bg-gray-800">
        <CardHeader className="flex items-center gap-4">
          <Avatar className="w-20 h-20">
            <AvatarImage
              src={surveyor.avatar || "https://via.placeholder.com/150"}
              alt={surveyor.name}
            />
            <AvatarFallback>{surveyor.name?.[0]?.toUpperCase() || "S"}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-bold text-gray-800 dark:text-white">
              {surveyor.name}
            </CardTitle>
            <p className="text-sm text-gray-500 dark:text-gray-400">{surveyor.email}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Username: {surveyor.username}
            </p>
          </div>
        </CardHeader>

        <CardContent className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Role
            </h3>
            <p className="text-gray-800 dark:text-gray-200">{surveyor.role}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Status
            </h3>
            <p
              className={`font-medium ${
                surveyor.status === "active" ? "text-green-500" : "text-red-500"
              }`}
            >
              {surveyor.status || "Active"}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Joined
            </h3>
            <p className="text-gray-800 dark:text-gray-200">
              {new Date(surveyor.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Assigned Projects
            </h3>
            <p className="text-gray-800 dark:text-gray-200">
              {surveyor.projects?.length || 0}
            </p>
          </div>
        </CardContent>

        <CardContent className="mt-4">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Additional Info
          </h3>
          <p className="text-gray-800 dark:text-gray-200">
            {surveyor.description || "No additional details available."}
          </p>
        </CardContent>

        <CardContent className="flex justify-end">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

export default SurveyorDetails;
