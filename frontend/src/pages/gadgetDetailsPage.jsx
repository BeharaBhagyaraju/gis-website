import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/api/axios";
import { Button} from "@/components/ui/button"; 
import { Input } from "@/components/ui/input";

const GadgetDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [gadget, setGadget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  // Fetch gadget details
  useEffect(() => {
    const fetchGadget = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/store/gadgets/${id}`);
        setGadget(res.data);
        setForm({
          name: res.data.name,
          serialNumber: res.data.serialNumber,
          totalQuantity: res.data.totalQuantity,
          availableQuantity: res.data.availableQuantity,
          category: res.data.category?._id || "",
          subCategory: res.data.subCategory || "",
        });
        setError("");
      } catch (err) {
        console.error(err);
        setError("Failed to load gadget details.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchGadget();
  }, [id]);

  // Handle form changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle save edits
  const handleSave = async () => {
    try {
      const res = await api.put(`/store/gadgets/${id}`, form);
      setGadget(res.data);
      setEditing(false);
    } catch (err) {
      console.error(err);
      alert("Failed to update gadget.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading gadget details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen gap-4">
        <p className="text-red-500">{error}</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  if (!gadget) {
    return (
      <div className="flex flex-col justify-center items-center h-screen gap-4">
        <p>Gadget not found.</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 border rounded-lg shadow-lg">
      {editing ? (
        <>
          <h2 className="text-2xl font-bold mb-4">Edit Gadget</h2>
          <div className="flex flex-col gap-3">
            <Input
              placeholder="Gadget Name"
              name="name"
              value={form.name}
              onChange={handleChange}
            />
            <Input
              placeholder="Serial Number"
              name="serialNumber"
              value={form.serialNumber}
              onChange={handleChange}
            />
            <Input
              type="number"
              placeholder="Total Quantity"
              name="totalQuantity"
              value={form.totalQuantity}
              onChange={handleChange}
            />
            <Input
              type="number"
              placeholder="Available Quantity"
              name="availableQuantity"
              value={form.availableQuantity}
              onChange={handleChange}
            />
            <div className="flex gap-2 mt-3">
              <Button onClick={handleSave}>Save</Button>
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-4">{gadget.name}</h2>
          <img
            src={gadget.imageUrl || "https://via.placeholder.com/200"}
            alt={gadget.name}
            className="w-56 h-56 object-cover rounded-md mb-4 mx-auto"
          />
          <p>
            <strong>Serial Number:</strong> {gadget.serialNumber || "N/A"}
          </p>
          <p>
            <strong>Category:</strong> {gadget.category?.name || "N/A"}
          </p>
          <p>
            <strong>Subcategory:</strong> {gadget.subCategory || "N/A"}
          </p>
          <p>
            <strong>Total Quantity:</strong> {gadget.totalQuantity}
          </p>
          <p>
            <strong>Available Quantity:</strong> {gadget.availableQuantity}
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Back
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default GadgetDetailsPage;
