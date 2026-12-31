import { useEffect, useState } from "react";
import axios from "axios";
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const API = `${import.meta.env.VITE_API_URL}/api/transactions`;

const COLORS = ["#4f46e5", "#16a34a", "#f59e0b", "#dc2626", "#0891b2", "#9333ea", "#64748b"];
const emptyForm = { title: "", amount: "", type: "expense", category: "", date: "" };
const emptyFilters = { type: "all", category: "", from: "", to: "" };

export default function Tracker({ token, name, onLogout, theme, onToggleTheme }) {
    const config = { headers: { Authorization: `Bearer ${token}` } };

    const [items, setItems] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [filters, setFilters] = useState(emptyFilters);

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

    const handleFilter = (e) =>
        setFilters({ ...filters, [e.target.name]: e.target.value });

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
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setEditId(null);
        setForm(emptyForm);
    };

    // ---------- totals ----------
    const sumOf = (type) =>
        items.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
    const income = sumOf("income");
    const expense = sumOf("expense");
    const balance = income - expense;
    const money = (n) => "₹" + n.toLocaleString("en-IN");

    // ---------- filters + pie chart ----------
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

    // ---------- monthly summary + bar chart ----------
    const monthLabel = (m) => {
        const [y, mo] = m.split("-");
        return new Date(y, mo - 1, 1).toLocaleString("en-IN", {
            month: "long",
            year: "numeric",
        });
    };

    const monthly = Object.values(
        items.reduce((acc, t) => {
            const m = t.date.slice(0, 7);
            acc[m] = acc[m] || { month: m, income: 0, expense: 0 };
            acc[m][t.type] += t.amount;
            return acc;
        }, {})
    ).sort((a, b) => b.month.localeCompare(a.month));

    const barData = [...monthly]
        .reverse()
        .slice(-6)
        .map((m) => ({
            month: new Date(m.month.split("-")[0], m.month.split("-")[1] - 1, 1)
                .toLocaleString("en-IN", { month: "short", year: "2-digit" }),
            Income: m.income,
            Expenses: m.expense,
        }));

    // ---------- CSV export ----------
    const exportCSV = () => {
        const rows = [
            ["Title", "Amount", "Type", "Category", "Date"],
            ...filtered.map((t) => [
                t.title,
                t.amount,
                t.type,
                t.category || "Other",
                t.date.slice(0, 10),
            ]),
        ];
        const csv = rows
            .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
            .join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "transactions.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="container">
            {/* 1. Top bar + Income / Expenses / Balance */}
            <div className="topbar">
                <h1>💸 Expense Tracker</h1>
                <div className="user">
                    <span className="muted">Hello, {name}</span>
                    <button className="secondary small" onClick={onToggleTheme}>
                        {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
                    </button>
                    <button className="secondary small" onClick={onLogout}>Logout</button>
                </div>
            </div>

            <div className="stats">
                <div className="card stat income">
                    <div className="label">Income</div>
                    <div className="value">{money(income)}</div>
                </div>
                <div className="card stat expense">
                    <div className="label">Expenses</div>
                    <div className="value">{money(expense)}</div>
                </div>
                <div className="card stat balance">
                    <div className="label">Balance</div>
                    <div className="value">{money(balance)}</div>
                </div>
            </div>

            {/* 2. Add transaction + Monthly summary */}
            <div className="two-col">
                <div className="card">
                    <h3>{editId ? "Edit transaction" : "Add transaction"}</h3>
                    <form className="stack" onSubmit={handleSubmit}>
                        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
                        <input name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} required />
                        <select name="type" value={form.type} onChange={handleChange}>
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </select>
                        <input name="category" placeholder="Category (e.g. Food)" value={form.category} onChange={handleChange} />
                        <input name="date" type="date" value={form.date} onChange={handleChange} />
                        <div className="row">
                            <button type="submit">{editId ? "Update" : "Add"}</button>
                            {editId && (
                                <button type="button" className="secondary" onClick={cancelEdit}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="card">
                    <h3>Monthly summary</h3>
                    {monthly.length === 0 ? (
                        <p className="empty">No data yet.</p>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Month</th>
                                        <th>Income</th>
                                        <th>Expenses</th>
                                        <th>Saved</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {monthly.map((m) => (
                                        <tr key={m.month}>
                                            <td>{monthLabel(m.month)}</td>
                                            <td className="amount income">{money(m.income)}</td>
                                            <td className="amount expense">{money(m.expense)}</td>
                                            <td className="amount">{money(m.income - m.expense)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Income vs Expenses (monthly) + Expenses by category */}
            <div className="two-col">
                <div className="card">
                    <h3>Income vs Expenses (monthly)</h3>
                    {barData.length === 0 ? (
                        <p className="empty">No data yet.</p>
                    ) : (
                        <div style={{ width: "100%", height: 280 }}>
                            <ResponsiveContainer>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                    <XAxis dataKey="month" tick={{ fill: "var(--muted)", fontSize: 12 }} />
                                    <YAxis
                                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                                        tickFormatter={(v) => (v >= 1000 ? v / 1000 + "k" : v)}
                                    />
                                    <Tooltip
                                        formatter={(v) => money(v)}
                                        contentStyle={{
                                            background: "var(--card)",
                                            border: "1px solid var(--border)",
                                            borderRadius: 8,
                                            color: "var(--text)",
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="Income" fill="#16a34a" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Expenses" fill="#dc2626" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                <div className="card">
                    <h3>Expenses by category</h3>
                    {chartData.length === 0 ? (
                        <p className="empty">No expenses to show.</p>
                    ) : (
                        <div style={{ width: "100%", height: 280 }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={90} label>
                                        {chartData.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(v) => money(v)} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            {/* 4. Transactions list with filters + CSV export */}
            <div className="card">
                <h3>Transactions</h3>
                <div className="row" style={{ marginBottom: 12 }}>
                    <select name="type" value={filters.type} onChange={handleFilter}>
                        <option value="all">All types</option>
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                    </select>
                    <input name="category" placeholder="Category" value={filters.category} onChange={handleFilter} />
                    <input name="from" type="date" value={filters.from} onChange={handleFilter} />
                    <input name="to" type="date" value={filters.to} onChange={handleFilter} />
                    <button className="secondary" onClick={() => setFilters(emptyFilters)}>
                        Clear
                    </button>
                    <button className="secondary" onClick={exportCSV}>Export CSV</button>
                </div>

                {filtered.length === 0 ? (
                    <p className="empty">No transactions found.</p>
                ) : (
                    filtered.map((t) => (
                        <div className="list-item" key={t._id}>
                            <div>
                                <div className="item-title">{t.title}</div>
                                <div className="muted">
                                    <span className="badge">{t.category || "Other"}</span>
                                    {t.date.slice(0, 10)}
                                </div>
                            </div>
                            <div className="item-right">
                                <span className={`amount ${t.type}`}>
                                    {t.type === "income" ? "+" : "-"}{money(t.amount)}
                                </span>
                                <button className="secondary small" onClick={() => handleEdit(t)}>Edit</button>
                                <button className="danger small" onClick={() => handleDelete(t._id)}>Delete</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}