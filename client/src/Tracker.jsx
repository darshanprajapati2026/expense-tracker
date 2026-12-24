import { useEffect, useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#4f46e5", "#16a34a", "#f59e0b", "#dc2626", "#0891b2", "#9333ea", "#64748b"];

const API = `${import.meta.env.VITE_API_URL}/api/transactions`;
const emptyForm = { title: "", amount: "", type: "expense", category: "", date: "" };

export default function Tracker({ token, name, onLogout }) {
    const config = { headers: { Authorization: `Bearer ${token}` } };

    const [items, setItems] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [filters, setFilters] = useState({ type: "all", category: "", from: "", to: "" });

    const handleFilter = (e) =>
        setFilters({ ...filters, [e.target.name]: e.target.value });

    const load = async () => {
        try {
            const res = await axios.get(API, config);
            setItems(res.data);
        } catch (err) {
            if (err.response?.status === 401) onLogout();
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = { ...form, amount: Number(form.amount) };
        if (!data.date) delete data.date;
        if (editId) {
            await axios.put(`${API}/${editId}`, data, config);
            setEditId(null);
        } else {
            await axios.post(API, data, config);
        }
        setForm(emptyForm);
        load();
    };

    const handleDelete = async (id) => {
        await axios.delete(`${API}/${id}`, config);
        load();
    };

    const handleEdit = (t) => {
        setEditId(t._id);
        setForm({
            title: t.title,
            amount: t.amount,
            type: t.type,
            category: t.category,
            date: t.date.slice(0, 10),
        });
    };

    const cancelEdit = () => {
        setEditId(null);
        setForm(emptyForm);
    };

    const balance = items.reduce(
        (sum, t) => (t.type === "income" ? sum + t.amount : sum - t.amount),
        0
    );
    const filtered = items.filter((t) => {
        const d = t.date.slice(0, 10);
        if (filters.type !== "all" && t.type !== filters.type) return false;
        if (
            filters.category &&
            !(t.category || "").toLowerCase().includes(filters.category.toLowerCase())
        )
            return false;
        if (filters.from && d < filters.from) return false;
        if (filters.to && d > filters.to) return false;
        return true;
    });

    const totals = filtered
        .filter((t) => t.type === "expense")
        .reduce((acc, t) => {
            const c = t.category || "Other";
            acc[c] = (acc[c] || 0) + t.amount;
            return acc;
        }, {});
    const chartData = Object.entries(totals).map(([name, value]) => ({ name, value }));

    return (
        <div style={{ maxWidth: 500, margin: "40px auto", fontFamily: "sans-serif" }}>
            <p>
                Hello, {name} <button onClick={onLogout}>Logout</button>
            </p>
            <h1>Expense Tracker</h1>
            <h2>Balance: ₹{balance}</h2>



            <form onSubmit={handleSubmit}>
                <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
                <input name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} required />
                <select name="type" value={form.type} onChange={handleChange}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                </select>
                <input name="category" placeholder="Category" value={form.category} onChange={handleChange} />
                <input name="date" type="date" value={form.date} onChange={handleChange} />
                <button type="submit">{editId ? "Update" : "Add"}</button>
                {editId && <button type="button" onClick={cancelEdit}>Cancel</button>}
            </form>
            <h3>Filters</h3>
            <div>
                <select name="type" value={filters.type} onChange={handleFilter}>
                    <option value="all">All</option>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                </select>
                <input name="category" placeholder="Category" value={filters.category} onChange={handleFilter} />
                From <input name="from" type="date" value={filters.from} onChange={handleFilter} />
                To <input name="to" type="date" value={filters.to} onChange={handleFilter} />
                <button onClick={() => setFilters({ type: "all", category: "", from: "", to: "" })}>
                    Clear
                </button>
            </div>

            <h3>Expenses by category</h3>
            {chartData.length === 0 ? (
                <p>No expenses to show.</p>
            ) : (
                <div style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={100} label>
                                {chartData.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
            <ul>
                {filtered.map((t) => (
                    <li key={t._id}>
                        {t.title} - ₹{t.amount} ({t.type}, {t.category})
                        <button onClick={() => handleEdit(t)}>Edit</button>
                        <button onClick={() => handleDelete(t._id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </div>
    );
}