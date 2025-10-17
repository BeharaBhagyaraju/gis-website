import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux"; // ✅ import
import { loginUser } from "../../services/authService";
import { loginSuccess } from "../../store/authSlice"; // ✅ import your auth slice action

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch(); // ✅ initialize dispatch

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await loginUser(formData);

      // ✅ Dispatch Redux action to update user state
      dispatch(loginSuccess({ user: data.user, token: data.token }));

      // ✅ Save token to localStorage if needed
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // ✅ Redirect
      if (data.user.role === "manager") {
      navigate("/dashboard");
    } else  {
      navigate("/store");
    }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 dark:from-gray-800 dark:to-gray-900 p-4">
      <Card className="w-full max-w-sm md:max-w-md shadow-xl rounded-2xl bg-white dark:bg-gray-800">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-bold text-gray-800 dark:text-white">
            Welcome Back 👋
          </CardTitle>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-1">
            Please login to continue
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              className="rounded-lg"
            />
            <Input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="rounded-lg"
            />
            <Button type="submit" className="w-full rounded-lg" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
          {error && (
            <p className="text-red-500 text-center text-sm mt-2">{error}</p>
          )}
          {/* <p className="mt-4 text-sm text-center text-gray-600 dark:text-gray-300">
            Don’t have an account?{" "}
            <Link
              to="/signup"
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
            >
              Sign up
            </Link>
          </p> */}
        </CardContent>
      </Card>
    </div>
  );
}

export default Login;
