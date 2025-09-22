import { useEffect, useState } from "react";
import api from "../api/axios";

function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await api.get("/cart");
        if (res.data.success) {
          setCartItems(res.data.cart.items || []);
        } else {
          setError("Failed to fetch cart items");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  if (loading) return <p className="text-center mt-20">Loading cart...</p>;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;
  if (cartItems.length === 0) return <p className="text-center mt-20">Cart is empty</p>;

  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {cartItems.map((item) => (
        <div key={item._id} className="w-48 h-48 bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col justify-between p-3">
          <img
            src={item.gadget.image || "https://via.placeholder.com/150"}
            alt={item.gadget.name}
            className="h-24 w-full object-cover rounded"
          />
          <h3 className="text-sm font-semibold mt-2">{item.gadget.name}</h3>
          <p className="text-xs text-gray-500">Status: {item.gadget.status}</p>
          <p className="text-xs text-gray-500">Quantity: {item.quantity}</p>
        </div>
      ))}
    </div>
  );
}

export default CartPage;
