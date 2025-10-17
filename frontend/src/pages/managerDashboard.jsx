import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

function ManagerDashboard() {
  const [surveyors, setSurveyors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSurveyors = async () => {
      try {
        const response = await api.get("/users/surveyors");
        setSurveyors(response.data.surveyors);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch surveyors");
      } finally {
        setLoading(false);
      }
    };
    fetchSurveyors();``
  }, []);

  if (loading) return <p className="text-center mt-20 text-gray-600 dark:text-gray-300">Loading...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-white text-center ">
        Engineers Dashboard ``
      </h1>

      {/* Surveyor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {surveyors.length > 0 ? (
          surveyors.map((surveyor) => (
            <div
              key={surveyor._id}
              className="bg-white dark:bg-gray-800 shadow hover:shadow-lg rounded-xl p-5 cursor-pointer transition-all"
              onClick={() => navigate(`/surveyors/profile/${surveyor._id}`)}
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
              <div className="flex justify-between items-center mt-2">
                <span
                  className={`text-sm font-medium px-2 py-1 rounded-full ${
                    surveyor.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100"
                      : "bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100"
                  }`}
                >
                  {surveyor.status || "Active"}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">Username: {surveyor.username}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-600 dark:text-gray-300">
            No surveyors found
          </p>
        )}
      </div>
    </div>
  );
}

export default ManagerDashboard;
