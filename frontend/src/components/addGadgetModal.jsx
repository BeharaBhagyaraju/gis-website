import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/api/axios";

const AddGadgetModal = ({ onClose, onAdded }) => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [subCategories, setSubCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    serialNumber: "",
    totalQuantity: 1,
    availableQuantity: 1,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      const res = await api.get("/store/categories/all");
      setCategories(res.data);
    };
    fetchCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const subCategoryName = subCategories.find((sub) => sub._id === selectedSubCategory)?.name;
      console.log("Adding gadget to:", selectedCategory, subCategoryName);
      const res = await api.post(`/store/${selectedCategory}/${subCategoryName}/add`, {
        ...form,
        
      });
      onAdded(res.data);
      onClose();
    } catch (err) {
      console.error("Error adding gadget:", err);
    }
  };

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setSelectedCategory(categoryId);
    const selected = categories.find((c) => c._id === categoryId);
    setSubCategories(selected?.subCategories || []);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Add New Gadget</h2>
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <Input
            placeholder="Gadget Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="Serial Number"
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
            required
          />

          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="border rounded-lg p-2"
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={selectedSubCategory}
            onChange={(e) => setSelectedSubCategory(e.target.value)}
            className="border rounded-lg p-2"
            required
          >
            <option value="">Select Subcategory</option>
            {subCategories.map((sub) => (
              <option key={sub._id} value={sub._id}>
                {sub.name}
              </option>
            ))}
          </select>

          <Input
            type="number"
            placeholder="Total Quantity"
            value={form.totalQuantity}
            onChange={(e) => setForm({ ...form, totalQuantity: e.target.value })}
            required
          />
          

          <div className="flex justify-end gap-2 mt-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Gadget</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGadgetModal;
