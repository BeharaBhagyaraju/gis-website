import { useEffect, useState } from "react";
import api from "../api/axios";
import { Plus, Minus } from "lucide-react";
import DeleteButton from "../components/DeleteButton";
import { toast } from "sonner"; // ✅ Import sonner

function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingItemId, setProcessingItemId] = useState(null);
  const [clearingCart, setClearingCart] = useState(false);
  const [sendingRequest, setSendingRequest] = useState(false);

  const fetchCart = async () => {
    try {
      const res = await api.get("/cart");
      if (res.data.success) {
        setCartItems(res.data.cart.items || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleIncrement = async (gadgetId) => {
    try {
      setProcessingItemId(gadgetId);
      const res = await api.post("/cart/add", { gadgetId, quantity: 1 });
      if (res.data.success) setCartItems(res.data.cart.items);
    } finally {
      setProcessingItemId(null);
    }
  };

  const handleDecrement = async (gadgetId) => {
    try {
      setProcessingItemId(gadgetId);
      const res = await api.delete(`/cart/remove/${gadgetId}`);
      if (res.data.success) setCartItems(res.data.cart.items);
    } finally {
      setProcessingItemId(null);
    }
  };

  const handleRemove = async (gadgetId) => {
    try {
      setProcessingItemId(gadgetId);
      const res = await api.delete(`/cart/delete/${gadgetId}`);
      if (res.data.success) {
        setCartItems(res.data.cart.items);
        toast.success("Item removed from cart ✅");
      }
    } finally {
      setProcessingItemId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      setClearingCart(true);
      const res = await api.delete("/cart/clear");
      if (res.data.success) {
        setCartItems([]);
        toast.success("Cart cleared successfully 🛒");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to clear cart ❌");
    } finally {
      setClearingCart(false);
    }
  };

  const handleSendRequest = async () => {
    try {
      setSendingRequest(true);
      const res = await api.post("/users/requests/submit");
      if (res.data.success) {
        await fetchCart();  
        toast.success("Request sent to manager 🚀");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send request ❌");
    } finally {
      setSendingRequest(false);
    }
  };

  if (loading) return <p className="text-center mt-20">Loading cart...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (cartItems.length === 0)
    return <p className="text-center mt-20">Cart is empty</p>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4 relative">
      <h1 className="text-2xl font-bold mb-4">My Cart</h1>

      {cartItems.map((item) => (
        <div
          key={item._id}
          className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md"
        >
          <img
            src={item.gadget.image || "https://via.placeholder.com/150"}
            alt={item.gadget.name}
            className="w-24 h-24 object-cover rounded-lg border"
          />

          <div className="flex-1 px-4">
            <h3 className="text-lg font-semibold">{item.gadget.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Status:{" "}
              <span
                className={
                  item.gadget.status === "available"
                    ? "text-green-600 font-medium"
                    : "text-red-500 font-medium"
                }
              >
                {item.gadget.status}
              </span>
            </p>

            {/* Quantity Controls */}
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={() => handleDecrement(item.gadget._id)}
                disabled={
                  processingItemId === item.gadget._id || item.quantity <= 0
                }
                className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
              >
                <Minus size={18} />
              </button>
              <span className="text-sm font-medium min-w-[20px] text-center">
                {item.quantity}
              </span>
              <button
                onClick={() => handleIncrement(item.gadget._id)}
                disabled={processingItemId === item.gadget._id}
                className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Delete Button */}
          <div onClick={() => handleRemove(item.gadget._id)}>
            <DeleteButton />
          </div>
        </div>
      ))}

      {/* Sticky Buttons */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-4 left-0 w-full flex justify-center gap-4 z-50">
          <button
            onClick={handleClearCart}
            disabled={clearingCart}
            className="bg-red-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-red-700 disabled:opacity-50 transition"
          >
            {clearingCart ? "Clearing..." : "Clear Cart"}
          </button>

          <button
            onClick={handleSendRequest}
            disabled={sendingRequest}
            className="bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {sendingRequest ? "Sending..." : "Request"}
          </button>
        </div>
      )}
    </div>
  );
}

export default CartPage;
