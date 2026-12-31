import { useState, useEffect } from "react";
import Auth from "./Auth";
import Tracker from "./Tracker";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [name, setName] = useState(localStorage.getItem("name"));
  const [theme, setTheme] = useState(
    localStorage.getItem("theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const handleLogin = (t, n) => {
    localStorage.setItem("token", t);
    localStorage.setItem("name", n);
    setToken(t);
    setName(n);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    setToken(null);
    setName(null);
  };

  return token ? (
    <Tracker
      token={token}
      name={name}
      onLogout={handleLogout}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  ) : (
    <Auth onLogin={handleLogin} />
  );
}