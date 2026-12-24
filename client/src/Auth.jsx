import { useState } from "react";
import axios from "axios";

const AUTH = `${import.meta.env.VITE_API_URL}/api/auth`;

export default function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            const url = isLogin ? `${AUTH}/login` : `${AUTH}/register`;
            const res = await axios.post(url, form);
            onLogin(res.data.token, res.data.name);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <div style={{ maxWidth: 350, margin: "60px auto", fontFamily: "sans-serif" }}>
            <h1>{isLogin ? "Login" : "Register"}</h1>
            <form onSubmit={handleSubmit}>
                {!isLogin && (
                    <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
                )}
                <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
                <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={handleChange} required />
                <button type="submit">{isLogin ? "Login" : "Register"}</button>
            </form>
            {error && <p style={{ color: "red" }}>{error}</p>}
            <p>
                {isLogin ? "No account?" : "Already registered?"}{" "}
                <button type="button" onClick={() => { setIsLogin(!isLogin); setError(""); }}>
                    {isLogin ? "Register" : "Login"}
                </button>
            </p>
        </div>
    );
}