import { Link } from "react-router-dom";
import { ModeToggle } from "./modeToggler";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur shadow-md px-6 py-3">
      <div className="flex justify-between items-center">
        {/* Branding */}
        <div className="flex items-center gap-3 mr-10">
          <Link to="/dashboard">
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              GEOKNO <span className="text-red-400">STORE</span> 
            </h1>
          </Link>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex flex-auto gap-6 text-gray-700 dark:text-gray-300 font-medium">
          <Link
            to="/dashboard"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Dashboard
          </Link>
          <Link
            to="/cart"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors relative"
          >
            Cart
            {cart.totalQuantity > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {cart.totalQuantity}
              </span>
            )}
          </Link>
          <Link
            to="/store"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Store
          </Link>
          <Link
            to="/notifications"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Notifications
          </Link>
        </div>

        {/* Right Side: Dark Mode + Avatar/Login */}
        <div className="flex items-center gap-3">
          <ModeToggle />

          {!user ? (
            <Link
              to="/login"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
            >
              Login
            </Link>
          ) : (
            <Popover>
              <PopoverTrigger asChild>
                <div className="cursor-pointer">
                  <Avatar>
                    <AvatarImage
                      src={user.avatar || "https://via.placeholder.com/150"}
                      alt="User Avatar"
                    />
                    <AvatarFallback>
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-4">
                <p className="font-semibold text-gray-800 dark:text-gray-100">
                  {user.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user.email}
                </p>
                <hr className="my-2 border-gray-300 dark:border-gray-700" />
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-2 py-1 text-red-500 hover:bg-red-50 dark:hover:bg-gray-700 rounded"
                >
                  Logout
                </button>
              </PopoverContent>
            </Popover>
          )}

          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-gray-700 dark:text-gray-300"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden mt-3 flex flex-col gap-3 text-gray-700 dark:text-gray-300 font-medium">
          <Link
            to="/dashboard"
            onClick={() => setIsOpen(false)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Dashboard
          </Link>
          <Link
            to="/cart"
            onClick={() => setIsOpen(false)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Cart
          </Link>
          <Link
            to="/store"
            onClick={() => setIsOpen(false)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Store
          </Link>
          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Notifications
          </Link>

          {!user ? (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Login
            </Link>
          ) : (
            <div className="flex flex-col gap-2 p-2">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:underline mt-1"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
