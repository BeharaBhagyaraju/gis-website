import { useEffect, useState } from "react";
import api from "../api/axios";
import { ChevronDown, ChevronRight, PanelLeft, X } from "lucide-react";

function Store() {
  const [stores, setStores] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openCategory, setOpenCategory] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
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
    fetchStores();
  }, []);

  if (loading) return <p className="text-center mt-20">Loading store...</p>;

  return (
    <div className="flex h-screen">
      {/* Sidebar (collapsible on mobile) */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-gray-100 dark:bg-gray-900 border-r border-gray-300 dark:border-gray-700 p-4 overflow-y-auto transform transition-transform duration-300 z-50
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }`}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-600 dark:text-blue-400">
             Categories
          </h2>
          {/* Close button on mobile */}
          <button
            className="md:hidden text-gray-600 dark:text-gray-300"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-2">
          {stores.map((store) => (
            <div key={store._id} className="border-b dark:border-gray-700 pb-2">
              {/* Category Header */}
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

              {/* Subcategories */}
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
                        setIsSidebarOpen(false); // close sidebar on mobile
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
      </aside>

      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {/* Mobile menu button */}
        <button
          className="md:hidden mb-4 text-gray-700 dark:text-gray-300"
          onClick={() => setIsSidebarOpen(true)}
        >
          <PanelLeft size={24} />
        </button>

        <h1 className="text-3xl font-bold mb-6 text-center"> Store</h1>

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

        {/* Gadgets */}
        {selectedSubCategory && selectedSubCategory.gadgets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {selectedSubCategory.gadgets.map((gadget) => (
              <div
                key={gadget._id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition"
              >
                {/* Image placeholder */}
                <div className="h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <img
                    src="https://via.placeholder.com/150"
                    alt={gadget.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Details */}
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
                  <button className="mt-4 w-full py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Store;
