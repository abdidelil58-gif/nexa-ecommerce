
import {
  createContext,
  useContext,
  useState
} from "react";

const AuthContext = createContext(null);

const API_URL = "https://nexa-ecommerce.onrender.com/api/auth";

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nexa-customer")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("nexa-token") || ""
  );

  const [loading, setLoading] = useState(false);

  const saveSession = (data) => {
    localStorage.setItem("nexa-token", data.token);
    localStorage.setItem("nexa-customer", JSON.stringify(data.customer));

    setToken(data.token);
    setCustomer(data.customer);
  };

  const register = async (formData) => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const login = async (formData) => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("nexa-token");
    localStorage.removeItem("nexa-customer");

    setToken("");
    setCustomer(null);
  };
  const updateCustomer = (updatedCustomer) => {
  localStorage.setItem(
    "nexa-customer",
    JSON.stringify(updatedCustomer)
  );
  setCustomer(updatedCustomer);
};

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        loading,
        isAuthenticated: Boolean(token && customer),
        register,
        login,
        logout,
        updateCustomer
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
