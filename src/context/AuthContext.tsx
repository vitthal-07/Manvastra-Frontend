import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import { apiClient } from "../lib/api";
import type { AuthState, LoginRequest, RegisterRequest, User } from "../types";
import { toast } from "sonner";

interface AuthContextType {
  state: AuthState;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateProfile: (user: User) => void;
}

type AuthAction =
  | { type: "LOGIN_START" }
  | { type: "LOGIN_SUCCESS"; payload: { user: User; token: string } }
  | { type: "LOGIN_ERROR" }
  | { type: "LOGOUT" }
  | { type: "UPDATE_PROFILE"; payload: User }
  | { type: "SET_LOADING"; payload: boolean };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "LOGIN_START":
      return { ...state, isLoading: true };

    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };

    case "LOGIN_ERROR":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };

    case "LOGOUT":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };

    case "UPDATE_PROFILE":
      return {
        ...state,
        user: action.payload,
      };

    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing token on app start
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("auth_token");
      const userData = localStorage.getItem("user_data");

      if (token && userData) {
        try {
          const user = JSON.parse(userData);
          dispatch({ type: "LOGIN_SUCCESS", payload: { user, token } });

          // Verify token is still valid
          try {
            const response = await apiClient.getProfile();
            if (response.success) {
              dispatch({ type: "UPDATE_PROFILE", payload: response.data });
            }
          } catch (error) {
            // Token invalid, clear auth
            localStorage.removeItem("auth_token");
            localStorage.removeItem("user_data");
            dispatch({ type: "LOGOUT" });
          }
        } catch (error) {
          // Invalid stored data
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user_data");
          dispatch({ type: "LOGOUT" });
        }
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials: LoginRequest) => {
    dispatch({ type: "LOGIN_START" });

    try {
      const response = await apiClient.login(credentials);

      if (response.success) {
        const { user, token } = response.data;

        // Store in localStorage
        localStorage.setItem("auth_token", token);
        localStorage.setItem("user_data", JSON.stringify(user));

        dispatch({ type: "LOGIN_SUCCESS", payload: { user, token } });

        toast.success(`Welcome back, ${user.name}!`);
      } else {
        throw new Error("Login failed");
      }
    } catch (error) {
      dispatch({ type: "LOGIN_ERROR" });
      toast.error("Failed to sign in. Please check your credentials.");
      throw error;
    }
  };

  const register = async (userData: RegisterRequest) => {
    dispatch({ type: "LOGIN_START" });

    try {
      const response = await apiClient.register(userData);

      if (response.success) {
        const { user, token } = response.data;

        // Store in localStorage
        localStorage.setItem("auth_token", token);
        localStorage.setItem("user_data", JSON.stringify(user));

        dispatch({ type: "LOGIN_SUCCESS", payload: { user, token } });
        toast.success(
          `Welcome to Manvastra, ${user.name}! Your account has been created.`
        );
      } else {
        throw new Error("Registration failed");
      }
    } catch (error) {
      dispatch({ type: "LOGIN_ERROR" });
      toast.error("Failed to create account. Please try again.");
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
      toast.success("Signed out successfully");
    } catch (error) {
      // Even if logout fails on server, clear local auth
      console.error("Logout error:", error);
    } finally {
      // Clear localStorage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");

      dispatch({ type: "LOGOUT" });
    }
  };

  const updateProfile = (user: User) => {
    localStorage.setItem("user_data", JSON.stringify(user));
    dispatch({ type: "UPDATE_PROFILE", payload: user });
    toast.success("Profile updated successfully!");
  };

  const value: AuthContextType = {
    state,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
