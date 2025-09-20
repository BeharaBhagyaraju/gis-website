import { Link, useLocation } from "react-router-dom";
import { ModeToggle } from "./modeToggler";
import { useState } from "react";
import { Menu, X } from "lucide-react";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation(); // for active link highlight

  const navItems = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/cart", label: "Cart" },
    { path: "/requests", label: "Requests" },
    { path: "/login", label: "Login" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur shadow-md">
      <div className="flex  items-center px-3 py-2">
        <div className="flex items-center p-3 mr-12">
          <Link to="/dashboard">
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              Gadget Store
            </h1>
          </Link>
        </div>
        {/* Branding */}

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-12 text-gray-700 dark:text-gray-300 font-medium">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`transition-colors ${
                location.pathname === item.path
                  ? "text-blue-600 dark:text-blue-400 font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className=" flex-row-reverse items-center gap-3 ml-auto flex">
          <ModeToggle />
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
      <div
        className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-3 px-6 pb-4 text-gray-700 dark:text-gray-300 font-medium bg-white/90 dark:bg-gray-900/90 rounded-md shadow-md">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`transition-colors ${
                location.pathname === item.path
                  ? "text-blue-600 dark:text-blue-400 font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
