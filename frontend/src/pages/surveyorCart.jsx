import { useEffect, useState } from "react";
 import api from "../api/axios";

 export default function SurveyorCart() {
//   const [cart, setCart] = useState(null);

//   useEffect(() => {
//     api.get("/cart")
//       .then(res => setCart(res.data.cart))
//       .catch(err => console.error(err));
//   }, []);

//   if (!cart) return <p>Loading cart...</p>;

   return (
    <h1>My Cart</h1>
//     <div className="p-6">
//       <h2 className="text-2xl font-bold mb-4">My Cart</h2>
//       {cart.items.length === 0 ? (
//         <p>No items in cart</p>
//       ) : (
//         <ul className="space-y-2">
//           {cart.items.map(item => (
//             <li key={item.gadget._id} className="border p-2 rounded">
//               {item.gadget.name} (x{item.quantity})
//             </li>
//           ))}
//         </ul>
//       )}
//       <button
//         className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
//         onClick={() => {
//           api.post("/requests/submit")
//             .then(() => alert("Request submitted!"))
//             .catch(err => console.error(err));
//         }}
//       >
//         Submit Request
//       </button>
//     </div>
   );
}
