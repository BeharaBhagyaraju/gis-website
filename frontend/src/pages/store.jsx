import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  ChevronDown,
  ChevronRight,
  PanelLeft,
  X,
  CheckCircle2,
} from "lucide-react";
import { useSelector } from "react-redux";

function Store() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth); // ✅ Using Redux
  const userRole = user?.role;

  const [stores, setStores] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openCategory, setOpenCategory] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal states
  const [showDialog, setShowDialog] = useState(false);
  const [selectedGadget, setSelectedGadget] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Category modal
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const fetchStores = async () => {
    try {
      const res = await api.get("/store/all");
      setStores(res.data.store);
    } catch (err) {
      console.error("Error fetching stores:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // ➕ Add new Category
  const handleAddCategory = async () => {
    if (!categoryName.trim()) return alert("Please enter a category name");

    try {
      setCreatingCategory(true);
      const res = await api.post("/store/category/add", { name: categoryName });
      console.log("Category added:", res.data);
      await fetchStores(); // refresh list
      setShowAddCategoryModal(false);
      setCategoryName("");
    } catch (err) {
      console.error("Error adding category:", err.response?.data || err.message);
    } finally {
      setCreatingCategory(false);
    }
  };

  // 🛒 Add to Cart function
  const handleAddToCart = async () => {
    try {
      const res = await api.post("/cart/add", {
        gadgetId: selectedGadget._id,
        quantity: Number(quantity),
      });
      console.log("Added to cart:", res.data);

      setAddedSuccess(true);
      setTimeout(() => {
        setShowDialog(false);
        setAddedSuccess(false);
        setQuantity(1);
      }, 1500);
    } catch (err) {
      console.error("Error adding to cart:", err.response?.data || err.message);
    }
  };

  if (loading) return <p className="text-center mt-20">Loading store...</p>;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-gray-100 dark:bg-gray-900 border-r border-gray-300 dark:border-gray-700 p-4 overflow-y-auto transform transition-transform duration-300 z-50
    ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-600 dark:text-blue-400">
            Categories
          </h2>
          <button
            className="md:hidden text-gray-600 dark:text-gray-300"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        {/* Category List */}
        <div className="space-y-2 pb-16">
          {stores.map((store) => (
            <div key={store._id} className="border-b dark:border-gray-700 pb-2">
              <button
                className="flex justify-between items-center w-full px-2 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition"
                onClick={() =>
                  setOpenCategory(openCategory === store._id ? null : store._id)
                }
              >
                <span className="font-medium">{store.name}</span>
                {openCategory === store._id ? (
                  <ChevronDown size={18} />
                ) : (
                  <ChevronRight size={18} />
                )}
              </button>

              {openCategory === store._id && store.subCategories.length > 0 && (
                <div className="ml-4 mt-2 space-y-1">
                  {store.subCategories.map((sub) => (
                    <button
                      key={sub._id}
                      className={`block w-full text-left px-2 py-1 rounded text-sm ${
                        selectedSubCategory?._id === sub._id
                          ? "bg-blue-600 text-white"
                          : "hover:bg-gray-200 dark:hover:bg-gray-800"
                      }`}
                      onClick={() => {
                        setSelectedSubCategory(sub);
                        setIsSidebarOpen(false);
                      }}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add Category Button */}
        <div className="absolute bottom-4 left-4 right-4">
          <button
            className="w-full bg-blue-600 text-white text-sm py-2 rounded-lg shadow hover:bg-blue-700 transition"
            onClick={() => navigate("/categories/add")}
          >
            + Add Category
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <button
          className="md:hidden mb-4 text-gray-700 dark:text-gray-300"
          onClick={() => setIsSidebarOpen(true)}
        >
          <PanelLeft size={24} />
        </button>

        <h1 className="text-3xl font-bold mb-6 text-center">Store</h1>

        {!selectedSubCategory && (
          <p className="text-gray-500 dark:text-gray-400">
            Please select a subcategory from the left to view gadgets.
          </p>
        )}

        {selectedSubCategory && selectedSubCategory.gadgets.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400">
            No gadgets available in this subcategory.
          </p>
        )}

        {selectedSubCategory && selectedSubCategory.gadgets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {selectedSubCategory.gadgets.map((gadget) => (
              <div
                key={gadget._id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition"
              >
                <div className="h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <img
                    src="https://via.placeholder.com/150"
                    alt={gadget.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold truncate">{gadget.name}</h3>
                  <p
                    className={`mt-2 text-sm font-medium ${
                      gadget.status === "available"
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {gadget.status}
                  </p>

                  {/* ✅ Role-based Button with Disable Logic */}
                  {userRole === "surveyor" ? (
                    <button
                      onClick={() => {
                        if (gadget.status !== "available") return;
                        setSelectedGadget(gadget);
                        setShowDialog(true);
                      }}
                      disabled={gadget.status !== "available"}
                      className={`mt-4 w-full py-2 text-sm rounded-lg transition
                        ${
                          gadget.status === "available"
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "bg-gray-400 text-gray-700 cursor-not-allowed"
                        }`}
                    >
                      {gadget.status === "available"
                        ? "Add to Cart"
                        : "Unavailable"}
                    </button>
                  ) : userRole === "manager" ? (
                    <button
                      onClick={() => navigate(`/gadgets/${gadget._id}`)}
                      className="mt-4 w-full py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      View Details
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal for Add Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-80 text-center">
            <h2 className="text-xl font-semibold mb-4">Add Category</h2>
            <input
              type="text"
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-4 dark:bg-gray-700"
            />
            <div className="flex justify-between">
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                disabled={creatingCategory}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {creatingCategory ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for Quantity (Cart) */}
      {showDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg w-80 text-center relative">
            {!addedSuccess ? (
              <>
                <h2 className="text-xl font-bold mb-4">
                  Add {selectedGadget?.name}
                </h2>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full border rounded px-3 py-2 mb-4 dark:bg-gray-700"
                />
                <div className="flex justify-between">
                  <button
                    onClick={() => setShowDialog(false)}
                    className="px-4 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddToCart}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Done
                  </button>
                  
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center">
                <CheckCircle2
                  size={60}
                  className="text-green-500 animate-bounce mb-2"
                />
                <p className="text-green-600 font-semibold">
                  Successfully added!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Store;
