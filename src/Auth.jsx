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
        <div className="auth-wrap">
            <div className="card auth-card">
                <h1>💸 Expense Tracker</h1>
                <p className="muted">
                    {isLogin ? "Welcome back! Login to continue." : "Create your free account."}
                </p>
                <form className="stack" onSubmit={handleSubmit}>
                    {!isLogin && (
                        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
                    )}
                    <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
                    <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={handleChange} required />
                    <button type="submit">{isLogin ? "Login" : "Register"}</button>
                </form>
                {error && <p className="error">{error}</p>}
                <p className="switch">
                    {isLogin ? "No account?" : "Already registered?"}{" "}
                    <button
                        type="button"
                        className="link"
                        onClick={() => { setIsLogin(!isLogin); setError(""); }}
                    >
                        {isLogin ? "Register" : "Login"}
                    </button>
                </p>
            </div>
        </div>
    );
}