import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { useAuth } from "../hooks/useAuth.js";
import ProtectedRoute from "../components/layout/ProtectedRoute.jsx";
import AdminRoute from "../components/layout/AdminRoute.jsx";
import * as authApi from "../api/authApi.js";
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "../api/client.js";

function AuthProbe() {
  const { user, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? "in" : "out"}</span>
      <span data-testid="user-email">{user?.email || "none"}</span>
      <button onClick={() => login("alice@example.com", "secret123")}>
        Do Login
      </button>
      <button onClick={logout}>Do Logout</button>
    </div>
  );
}

describe("AuthContext and route guards", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("logs in, persists token and user, and logs out cleanly", async () => {
    vi.spyOn(authApi, "loginUser").mockResolvedValue({
      access_token: "jwt-123",
      token_type: "bearer",
      user: { id: "u1", name: "Alice", email: "alice@example.com", role: "user" },
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    expect(screen.getByTestId("auth-status")).toHaveTextContent("out");
    fireEvent.click(screen.getByText("Do Login"));

    await waitFor(() =>
      expect(screen.getByTestId("auth-status")).toHaveTextContent("in")
    );
    expect(screen.getByTestId("user-email")).toHaveTextContent("alice@example.com");
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe("jwt-123");

    fireEvent.click(screen.getByText("Do Logout"));
    expect(screen.getByTestId("auth-status")).toHaveTextContent("out");
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("redirects unauthenticated visitors from ProtectedRoute to /login", () => {
    render(
      <MemoryRouter initialEntries={["/account/bookings"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/account/bookings"
              element={
                <ProtectedRoute>
                  <div>Private Bookings</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Login Screen")).toBeInTheDocument();
  });

  it("redirects non-admin users from AdminRoute to /", () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, "jwt-user");
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ id: "u1", name: "Alice", email: "a@b.com", role: "user" })
    );

    render(
      <MemoryRouter initialEntries={["/account/admin"]}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<div>Home Screen</div>} />
            <Route
              path="/account/admin"
              element={
                <AdminRoute>
                  <div>Admin Dashboard</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Home Screen")).toBeInTheDocument();
  });
});
