import { useState, useEffect } from "react";
import api from "@/api/axios"; // your axios instance
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import AddGadgetModal from "@/components/AddGadgetModal";
import GadgetCard from "@/components/GadgetCard";
import { useNavigate } from "react-router-dom";

const GadgetsPage = () => {
  const [gadgets, setGadgets] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  // ✅ Fetch gadgets
  const fetchGadgets = async () => {
    try {
      const res = await api.get("/store/gadgets/all"); // or your specific endpoint
      setGadgets(res.data);
    } catch (err) {
      console.error("Error fetching gadgets:", err);
    }
  };

  useEffect(() => {
    fetchGadgets();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this gadget?")) return;
    try {

      await api.delete(`/store/${id}/remove`); // Adjust endpoint as needed
      setGadgets((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      console.error("Error deleting gadget:", err);
    }
  };
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">All Gadgets</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* ✅ List all gadgets */}
        {gadgets.map((gadget) => (
          <GadgetCard
            key={gadget._id}
            gadget={gadget}
            onDelete={() => handleDelete(gadget._id)}
          />
        ))}

        {/* ✅ Add new gadget card */}
        <Card
          onClick={() => setOpenModal(true)}
          className="flex flex-col items-center justify-center border-dashed border-2 border-gray-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          <CardContent className="flex flex-col items-center py-10">
            <PlusCircle className="w-10 h-10 text-blue-500" />
            <p className="mt-2 text-gray-500 font-medium">Add Gadget</p>
          </CardContent>
        </Card>
      </div>

      {/* ✅ Add Gadget Modal */}
      {openModal && (
        <AddGadgetModal
          onClose={() => setOpenModal(false)}
          onAdded={() => {
  fetchGadgets(); // instead of setGadgets([...prev, newGadget])
  setOpenModal(false);
}}

        />
      )}
    </div>
  );
};

export default GadgetsPage;
