import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ManagerDashboard() {
  const [surveyors, setSurveyors] = useState([]);

  useEffect(() => {
    api.get("/users/surveyors")
      .then(res => setSurveyors(res.data.surveyors))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">All Surveyors</h2>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Name</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>
        <tbody>
          {surveyors.map(s => (
            <tr key={s._id} className="border-t">
              <td className="p-2">{s.name}</td>
              <td className="p-2">{s.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
