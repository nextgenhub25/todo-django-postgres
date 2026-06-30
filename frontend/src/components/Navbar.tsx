import { Link, useNavigate } from "@tanstack/react-router";
import { useCartStore, useUserStore } from "../../lib/store";

const publicNavItems = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
];

const authNavItems = [
  { name: "Login", href: "/login" },
  { name: "Register", href: "/register" },
];

export default function Navbar() {
  const { user, logout } = useUserStore();

  const navigate = useNavigate();

  const cartCount=useCartStore((state)=>
  state.cart.reduce(
    (total,item)=>total +item.quantity,
    0
  ))

  const isLoggedIn = !!user;

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");

      logout();

      navigate({ to: "/" });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <nav className="bg-gray-300 shadow">
      <div className="px-10 md:px-20 py-4 flex justify-between items-center">

        <h2 className="text-3xl font-bold">
          Django Postgres
        </h2>

        <div className="flex items-center gap-5">

          {/* Public Links */}
          {publicNavItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="hover:text-blue-600 transition"
            >
              {item.name}
            </Link>
          ))}

          {/* Auth Links */}
          {!isLoggedIn &&
            authNavItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="hover:text-blue-600 transition"
              >
                {item.name}
              </Link>
            ))}

            {/* cart */}
          <div className="relative">
            <Link to="/cart">
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-xs px-2 py-1 rounded-full text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Admin */}
          {isLoggedIn && user?.role === "admin" && (
            <>
              <Link
                to="/dashboard"
                className="hover:text-blue-600 transition"
              >
                Dashboard
              </Link>

              <Link
                to="/profile"
                className="hover:text-blue-600 transition"
              >
                Profile
              </Link>
            </>
          )}

          {/* Normal User */}
          {isLoggedIn && user?.role === "user" && (
            <Link
              to="/profile"
              className="hover:text-blue-600 transition"
            >
              Profile
            </Link>
          )}

          {/* Username */}
          {isLoggedIn && (
            <span className="text-sm font-medium text-gray-700">
              {user?.name}
            </span>
          )}

          {/* Logout */}
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="text-red-600 font-semibold hover:underline cursor-pointer"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}