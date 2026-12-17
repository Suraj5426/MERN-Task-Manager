
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const handleLogin = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            token
              ? <Navigate to="/dashboard" />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/login"
          element={
            token
              ? <Navigate to="/dashboard" />
              : <Login onLogin={handleLogin} />
          }
        />

        <Route
          path="/register"
          element={
            token
              ? <Navigate to="/dashboard" />
              : <Register />
          }
        />

        <Route
          path="/dashboard"
          element={
            token
              ? <Dashboard token={token} onLogout={handleLogout} />
              : <Navigate to="/login" />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
