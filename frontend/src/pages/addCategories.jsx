import { useEffect, useState } from "react";
import api from "../api/axios";
import { ArrowLeftCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {toast} from "sonner";

function AddCategory() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/store/all");
        setCategories(res.data.store || []);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    setIsNewCategory(value === "new");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isNewCategory) {
        // Add new category
        await api.post("/store/add-category", { name: newCategoryName });
        toast.success("✅ New category added successfully!");
      } else {
        // Add subcategory under existing category
        await api.post(`/store/${selectedCategory}/add-subcategory`, {
          name : subCategoryName,
        });
        toast.success("✅ Subcategory added successfully!");
      }

      navigate("/store");
    } catch (err) {
      console.error("Error:", err);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-8 w-full max-w-md relative">
        <button
          onClick={() => navigate("/store")}
          className="absolute top-4 left-4 text-gray-600 dark:text-gray-300 hover:text-blue-600 transition"
        >
          <ArrowLeftCircle size={26} />
        </button>

        <h1 className="text-2xl font-bold text-center mb-6 text-blue-600 dark:text-blue-400">
          Add Category / Subcategory
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category Select */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Select Category
            </label>
            <select
              className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700"
              value={selectedCategory}
              onChange={handleCategoryChange}
              required
            >
              <option value="">-- Select Category --</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
              <option value="new">➕ New Category</option>
            </select>
          </div>

          {/* If new category selected */}
          {isNewCategory && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Enter New Category Name
              </label>
              <input
                type="text"
                placeholder="Category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700"
                required
              />
            </div>
          )}

          {/* Subcategory name field */}
          {!isNewCategory && selectedCategory && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Enter Subcategory Name
              </label>
              <input
                type="text"
                placeholder="Subcategory name"
                value={subCategoryName}
                onChange={(e) => setSubCategoryName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700"
                required
              />
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddCategory;
