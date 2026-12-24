import { useState } from "react";
import Auth from "./Auth";
import Tracker from "./Tracker";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [name, setName] = useState(localStorage.getItem("name"));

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
    <Tracker token={token} name={name} onLogout={handleLogout} />
  ) : (
    <Auth onLogin={handleLogin} />
  );
}