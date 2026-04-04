"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
} from "recharts";

const EditIcon = () => (
    <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="m4 16.5 10.8-10.8 2.5 2.5L6.5 19H4v-2.5Zm14.9-9.9-1.5 1.5-2.5-2.5 1.5-1.5a1.8 1.8 0 0 1 2.5 0l0 0a1.8 1.8 0 0 1 0 2.5Z" />
    </svg>
);

const TrashIcon = () => (
    <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-2 6h2v9H7V9Zm4 0h2v9h-2V9Zm4 0h2v9h-2V9Z" />
    </svg>
);

const emptyUserForm = {
    name: "",
    email: "",
    password: "",
    role: "viewer",
    status: "active",
};

const emptyRecordForm = {
    amount: "",
    type: "income",
    category: "",
    date: "",
    note: "",
};

const toCurrency = (value) => {
    const num = Number(value || 0);
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(Number.isFinite(num) ? num : 0);
};

const toDateInput = (value) => {
    if (!value) {
        return "";
    }
    return String(value).slice(0, 10);
};

const normalizeModuleIds = (value) => {
    if (Array.isArray(value)) {
        return value
            .map((item) => Number(item))
            .filter((item) => Number.isInteger(item) && item > 0);
    }

    if (typeof value === "string") {
        try {
            return normalizeModuleIds(JSON.parse(value));
        } catch {
            return [];
        }
    }

    return [];
};

function UsersAdmin({ token, apiRequest }) {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(emptyUserForm);
    const [showUserPassword, setShowUserPassword] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const result = await apiRequest(`/users?page=${page}&limit=${limit}`, {}, token);
            setUsers(result?.data?.items || []);
            const apiPagination = result?.data?.pagination;
            if (apiPagination) {
                setPagination(apiPagination);
            } else {
                setPagination({ total: 0, page, limit, totalPages: 1 });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [apiRequest, token, page, limit]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const submitUser = async (event) => {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }

        setMessage("");
        setError("");

        const payload = {
            name: form.name,
            email: form.email,
            role: form.role,
            status: form.status,
        };

        if (form.password.trim()) {
            payload.password = form.password;
        }

        if (!editingId && !payload.password) {
            setError("Password is required when creating a user");
            return;
        }

        setIsSubmitting(true);
        try {
            if (editingId) {
                await apiRequest(
                    `/users/${editingId}`,
                    {
                        method: "PATCH",
                        body: JSON.stringify(payload),
                    },
                    token
                );
                setMessage("User updated successfully");
            } else {
                await apiRequest(
                    "/users",
                    {
                        method: "POST",
                        body: JSON.stringify(payload),
                    },
                    token
                );
                setMessage("User created successfully");
            }

            setEditingId(null);
            setForm(emptyUserForm);
            setShowUserPassword(false);
            fetchUsers();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const beginEdit = (user) => {
        setEditingId(user.id);
        setForm({
            name: user.name || "",
            email: user.email || "",
            password: "",
            role: user.role || "viewer",
            status: user.status || "active",
        });
        setShowUserPassword(false);
    };

    const deleteUser = async (id) => {
        setMessage("");
        setError("");
        try {
            await apiRequest(
                `/users/${id}`,
                {
                    method: "DELETE",
                },
                token
            );
            setMessage("User deleted");
            fetchUsers();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <section className="stack-lg">
            <div className="card">
                <h3>{editingId ? "Edit user" : "Create user"}</h3>
                <form className="form-grid" onSubmit={submitUser}>
                    <label>
                        Name
                        <input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </label>
                    <label>
                        Email
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </label>
                    <label>
                        Password {editingId ? "(optional)" : ""}
                        <div className="password-field">
                            <input
                                type={showUserPassword ? "text" : "password"}
                                value={form.password}
                                minLength={6}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <button
                                type="button"
                                className="btn btn-soft btn-inline btn-icon-only"
                                aria-label={showUserPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowUserPassword((prev) => !prev)}
                            >
                                {showUserPassword ? <EyeOff className="btn-icon" aria-hidden="true" /> : <Eye className="btn-icon" aria-hidden="true" />}
                            </button>
                        </div>
                    </label>
                    <label>
                        Role
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                        >
                            <option value="viewer">Viewer</option>
                            <option value="analyst">Analyst</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>
                    <label>
                        Status
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <div className="row-actions">
                        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <span className="btn-loader" aria-hidden="true" />
                                    {editingId ? "Updating..." : "Creating..."}
                                </>
                            ) : (
                                editingId ? "Update" : "Create"
                            )}
                        </button>
                        {editingId ? (
                            <button
                                className="btn btn-soft"
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => {
                                    setEditingId(null);
                                    setForm(emptyUserForm);
                                }}
                            >
                                Cancel edit
                            </button>
                        ) : null}
                    </div>
                </form>
                {message ? <p className="success-text">{message}</p> : null}
                {error ? <p className="error-text">{error}</p> : null}
            </div>

            <div className="card">
                <div className="row-between">
                    <h3>Users</h3>
                    <button className="btn btn-soft" onClick={fetchUsers} type="button">
                        Refresh
                    </button>
                </div>
                {loading ? <p>Loading users...</p> : null}
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan={6}>No users found</td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td>{user.role}</td>
                                        <td>{user.status}</td>
                                        <td>
                                            <div className="row-actions compact">
                                                <button
                                                    className="btn btn-soft btn-with-icon"
                                                    type="button"
                                                    onClick={() => beginEdit(user)}
                                                >
                                                    <EditIcon />
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-with-icon"
                                                    type="button"
                                                    onClick={() => deleteUser(user.id)}
                                                >
                                                    <TrashIcon />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="pagination-row">
                    <div className="row-actions pagination-nav">
                        <button
                            className="btn btn-soft pagination-btn"
                            type="button"
                            disabled={loading || page <= 1}
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                        >
                            Prev
                        </button>
                        <button
                            className="btn btn-soft pagination-btn"
                            type="button"
                            disabled={loading || page >= (pagination.totalPages || 1)}
                            onClick={() => setPage((prev) => Math.min((pagination.totalPages || 1), prev + 1))}
                        >
                            Next
                        </button>
                    </div>
                    <div className="row-actions pagination-meta">
                        <span className="pagination-info">Page {pagination.page || page} of {pagination.totalPages || 1}</span>
                        <span className="pagination-info">Total: {pagination.total || 0}</span>
                        <label className="pagination-limit">
                            Limit
                            <select
                                value={limit}
                                onChange={(e) => {
                                    const nextLimit = Number(e.target.value);
                                    setLimit(nextLimit);
                                    setPage(1);
                                }}
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </label>
                    </div>
                </div>
            </div>
        </section>
    );
}

function PermissionsAdmin({ token, apiRequest }) {
    const [users, setUsers] = useState([]);
    const [modules, setModules] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [selectedModuleIds, setSelectedModuleIds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingPermission, setLoadingPermission] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const selectedUser = useMemo(() => {
        return users.find((user) => String(user.id) === String(selectedUserId)) || null;
    }, [users, selectedUserId]);

    const fetchUsersAndModules = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await apiRequest("/users/modules-and-users", {}, token);
            setUsers(data?.data?.users || []);
            setModules(data?.data?.modules || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [apiRequest, token]);

    useEffect(() => {
        fetchUsersAndModules();
    }, [fetchUsersAndModules]);

    useEffect(() => {
        if (!selectedUserId) {
            setSelectedModuleIds([]);
            return;
        }

        const fetchPermission = async () => {
            setLoadingPermission(true);
            setError("");

            try {
                const data = await apiRequest(`/users/modules-permission?user_id=${selectedUserId}`, {}, token);
                setSelectedModuleIds(normalizeModuleIds(data?.data?.modules));
            } catch (err) {
                setSelectedModuleIds([]);
                setError(err.message);
            } finally {
                setLoadingPermission(false);
            }
        };

        fetchPermission();
    }, [apiRequest, selectedUserId, token]);

    const toggleModule = (moduleId) => {
        if (!selectedUserId) {
            return;
        }

        setSelectedModuleIds((prev) => {
            if (prev.includes(moduleId)) {
                return prev.filter((value) => value !== moduleId);
            }

            return [...prev, moduleId];
        });
    };

    const savePermissions = async () => {
        if (!selectedUserId) {
            setError("Select a user first");
            return;
        }

        setSaving(true);
        setMessage("");
        setError("");

        try {
            await apiRequest(
                "/users/modules-permission",
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        user_id: Number(selectedUserId),
                        module_ids: selectedModuleIds,
                    }),
                },
                token
            );
            setMessage("Permission updated successfully");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="stack-lg">
            <div className="card permission-card">
                <div className="permission-card-head">
                    <div>
                        <p className="eyebrow">Module access</p>
                        <h3>Manage protected modules</h3>
                    </div>
                    <button className="btn btn-soft" type="button" onClick={fetchUsersAndModules} disabled={loading}>
                        Refresh
                    </button>
                </div>

                <div className="permission-shell">
                    <div className="permission-ambient" aria-hidden="true">
                        {modules.map((item) => (
                            <span key={item.id} className="permission-chip">
                                {item.name}
                            </span>
                        ))}
                    </div>

                    <div className="permission-grid">
                        <label>
                            Select user
                            <select
                                value={selectedUserId}
                                onChange={(event) => setSelectedUserId(event.target.value)}
                            >
                                <option value="">Choose a user</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} - {user.email} ({user.role})
                                    </option>
                                ))}
                            </select>
                        </label>

                        {
                            selectedUserId && <div className="permission-list">
                                {loading ? <p>Loading users and modules...</p> : null}
                                {loadingPermission ? <p>Loading permissions...</p> : null}
                                {modules.length === 0 ? (
                                    <p>No protected modules found</p>
                                ) : (
                                    modules.map((item) => {
                                        const active = selectedModuleIds.includes(item.id);

                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`permission-toggle ${active ? "active" : ""}`}
                                                onClick={() => toggleModule(item.id)}
                                                disabled={!selectedUserId}
                                                aria-pressed={active}
                                            >
                                                <span className="permission-toggle-copy">
                                                    <strong>{item.name}</strong>
                                                    <small>{item.description}</small>
                                                </span>
                                                <span className={`permission-switch ${active ? "on" : "off"}`}>
                                                    <span className="permission-switch-track" aria-hidden="true">
                                                        <span className="permission-switch-thumb" />
                                                    </span>
                                                    <span className="permission-state">{active ? "On" : "Off"}</span>
                                                </span>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        }

                        <div className="row-actions">
                            <button className="btn btn-primary" type="button" onClick={savePermissions} disabled={saving || !selectedUserId}>
                                {saving ? (
                                    <>
                                        <span className="btn-loader" aria-hidden="true" />
                                        Saving...
                                    </>
                                ) : (
                                    "Save permissions"
                                )}
                            </button>
                        </div>

                        {message ? <p className="success-text">{message}</p> : null}
                        {error ? <p className="error-text">{error}</p> : null}
                    </div>
                </div>
            </div>
        </section>
    );
}

function RecordsPanel({ token, canManage, canViewRecords, canSeeSummary, apiRequest }) {
    const [records, setRecords] = useState([]);
    const [form, setForm] = useState(emptyRecordForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [typeFilter, setTypeFilter] = useState("");
    const [categoryInput, setCategoryInput] = useState("");
    const [debouncedCategory, setDebouncedCategory] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [summary, setSummary] = useState(null);
    const [adminView, setAdminView] = useState("table");
    const [trendView, setTrendView] = useState("monthly");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });

    const showSummary = canSeeSummary && (!canManage || adminView === "summary");

    useEffect(() => {
        if (!canManage) {
            return;
        }

        if (!canViewRecords && canSeeSummary && adminView !== "summary") {
            setAdminView("summary");
        }

        if (!canSeeSummary && canViewRecords && adminView !== "table") {
            setAdminView("table");
        }
    }, [canManage, canViewRecords, canSeeSummary, adminView]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedCategory(categoryInput.trim());
        }, 450);
        return () => clearTimeout(timeout);
    }, [categoryInput]);

    const recordQuery = useMemo(() => {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (typeFilter) {
            query.set("type", typeFilter);
        }
        if (debouncedCategory) {
            query.set("category", debouncedCategory);
        }
        if (startDate) {
            query.set("start_date", startDate);
        }
        if (endDate) {
            query.set("end_date", endDate);
        }
        return query.toString();
    }, [page, limit, typeFilter, debouncedCategory, startDate, endDate]);

    const fetchRecords = useCallback(async () => {
        if (!canViewRecords) {
            setRecords([]);
            setPagination({ total: 0, page: 1, limit, totalPages: 1 });
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const data = await apiRequest(`/records?${recordQuery}`, {}, token);
            setRecords(data?.data?.items || []);
            const apiPagination = data?.data?.pagination;
            if (apiPagination) {
                setPagination(apiPagination);
            } else {
                setPagination({ total: 0, page, limit, totalPages: 1 });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [apiRequest, token, recordQuery, page, limit, canViewRecords]);

    useEffect(() => {
        setPage(1);
    }, [typeFilter, debouncedCategory, startDate, endDate]);

    const fetchSummary = useCallback(async () => {
        if (!showSummary) {
            return;
        }

        const query = new URLSearchParams();
        if (startDate) {
            query.set("start_date", startDate);
        }
        if (endDate) {
            query.set("end_date", endDate);
        }

        try {
            const data = await apiRequest(`/records/dashboard-summary?${query.toString()}`, {}, token);
            setSummary(data?.data || null);
        } catch {
            setSummary(null);
        }
    }, [apiRequest, showSummary, startDate, endDate, token]);

    useEffect(() => {
        fetchRecords();
        fetchSummary();
    }, [fetchRecords, fetchSummary]);

    const submitRecord = async (event) => {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }

        setMessage("");
        setError("");

        const payload = {
            amount: Number(form.amount),
            type: form.type,
            category: form.category,
            date: form.date,
            note: form.note,
        };

        setIsSubmitting(true);
        try {
            if (editingId) {
                await apiRequest(
                    `/records/${editingId}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(payload),
                    },
                    token
                );
                setMessage("Record updated successfully");
            } else {
                await apiRequest(
                    "/records",
                    {
                        method: "POST",
                        body: JSON.stringify(payload),
                    },
                    token
                );
                setMessage("Record created successfully");
            }

            setEditingId(null);
            setForm(emptyRecordForm);
            fetchRecords();
            fetchSummary();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const beginEdit = (record) => {
        setEditingId(record.id);
        setForm({
            amount: record.amount,
            type: record.type,
            category: record.category,
            date: toDateInput(record.date),
            note: record.note || "",
        });
    };

    const deleteRecord = async (id) => {
        setMessage("");
        setError("");
        try {
            await apiRequest(
                `/records/${id}`,
                {
                    method: "DELETE",
                },
                token
            );
            setMessage("Record deleted");
            fetchRecords();
            fetchSummary();
        } catch (err) {
            setError(err.message);
        }
    };

    const chartData = useMemo(() => {
        const source = trendView === "weekly" ? summary?.trends?.weekly : summary?.trends?.monthly;
        if (!source) {
            return [];
        }

        return Object.entries(source)
            .map(([period, values]) => ({
                period,
                income: Number(values.income || 0),
                expense: Number(values.expense || 0),
            }))
            .sort((a, b) => a.period.localeCompare(b.period));
    }, [summary, trendView]);

    return (
        <section className="stack-lg">
            {canManage && canViewRecords ? (
                <div className="card">
                    <h3>{editingId ? "Edit record" : "Create record"}</h3>
                    <form className="form-grid" onSubmit={submitRecord}>
                        <label>
                            Amount
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.amount}
                                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                required
                            />
                        </label>
                        <label>
                            Type
                            <select
                                value={form.type}
                                onChange={(e) => setForm({ ...form, type: e.target.value })}
                            >
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </label>
                        <label>
                            Category
                            <input
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                                required
                            />
                        </label>
                        <label>
                            Date
                            <input
                                type="date"
                                value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                                required
                            />
                        </label>
                        <label className="full-row">
                            Note
                            <input
                                value={form.note}
                                onChange={(e) => setForm({ ...form, note: e.target.value })}
                            />
                        </label>
                        <div className="row-actions">
                            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <span className="btn-loader" aria-hidden="true" />
                                        {editingId ? "Updating..." : "Creating..."}
                                    </>
                                ) : (
                                    editingId ? "Update" : "Create"
                                )}
                            </button>
                            {editingId ? (
                                <button
                                    className="btn btn-soft"
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => {
                                        setEditingId(null);
                                        setForm(emptyRecordForm);
                                    }}
                                >
                                    Cancel edit
                                </button>
                            ) : null}
                        </div>
                    </form>
                    {message ? <p className="success-text">{message}</p> : null}
                    {error ? <p className="error-text">{error}</p> : null}
                </div>
            ) : null}

            {canViewRecords ? (
                <div className="card">
                    <div className="row-between">
                        <h3>Records</h3>
                        <div className="row-actions">
                            {canManage ? (
                                <div className="tabs">
                                    <button
                                        className={`tab ${adminView === "table" ? "active" : ""}`}
                                        type="button"
                                        onClick={() => setAdminView("table")}
                                    >
                                        Table View
                                    </button>
                                    {canSeeSummary ? (
                                        <button
                                            className={`tab ${adminView === "summary" ? "active" : ""}`}
                                            type="button"
                                            onClick={() => setAdminView("summary")}
                                        >
                                            Summary View
                                        </button>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>
                    </div>
                    {!canManage || adminView !== "summary" ? (
                        <div className="filters-grid">
                            <label>
                                Filter type
                                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                                    <option value="">All</option>
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                </select>
                            </label>
                            <label>
                                Search category
                                <input
                                    value={categoryInput}
                                    onChange={(e) => setCategoryInput(e.target.value)}
                                    placeholder="search by category..."
                                />
                            </label>
                            <label>
                                Start date
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                            </label>
                            <label>
                                End date
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </label>
                        </div>
                    ) : null}
                    {loading ? <p>Loading records...</p> : null}
                    {error ? <p className="error-text">{error}</p> : null}

                    {!canManage || adminView === "table" ? (
                        <div>
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Type</th>
                                            <th>Category</th>
                                            <th>Amount</th>
                                            <th>Date</th>
                                            <th>Note</th>
                                            {canManage ? <th>Actions</th> : null}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {records.length === 0 ? (
                                            <tr>
                                                <td colSpan={canManage ? 7 : 6}>No records found</td>
                                            </tr>
                                        ) : (
                                            records.map((record) => (
                                                <tr key={record.id}>
                                                    <td>{record.id}</td>
                                                    <td className={record.type === "income" ? "pill pill-income" : "pill pill-expense"}>
                                                        {record.type}
                                                    </td>
                                                    <td>{record.category}</td>
                                                    <td>{toCurrency(record.amount)}</td>
                                                    <td>{toDateInput(record.date)}</td>
                                                    <td>{record.note || "-"}</td>
                                                    {canManage ? (
                                                        <td>
                                                            <div className="row-actions compact">
                                                                <button
                                                                    className="btn btn-soft btn-with-icon"
                                                                    type="button"
                                                                    onClick={() => beginEdit(record)}
                                                                >
                                                                    <EditIcon />
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    className="btn btn-danger btn-with-icon"
                                                                    type="button"
                                                                    onClick={() => deleteRecord(record.id)}
                                                                >
                                                                    <TrashIcon />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    ) : null}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <div className="pagination-row">
                                <div className="row-actions pagination-nav">
                                    <button
                                        className="btn btn-soft pagination-btn"
                                        type="button"
                                        disabled={loading || page <= 1}
                                        onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                    >
                                        Prev
                                    </button>
                                    <button
                                        className="btn btn-soft pagination-btn"
                                        type="button"
                                        disabled={loading || page >= (pagination.totalPages || 1)}
                                        onClick={() => setPage((prev) => Math.min((pagination.totalPages || 1), prev + 1))}
                                    >
                                        Next
                                    </button>
                                </div>
                                <div className="row-actions pagination-meta">
                                    <span className="pagination-info">Page {pagination.page || page} of {pagination.totalPages || 1}</span>
                                    <span className="pagination-info">Total: {pagination.total || 0}</span>
                                    <label className="pagination-limit">
                                        Limit
                                        <select
                                            value={limit}
                                            onChange={(e) => {
                                                const nextLimit = Number(e.target.value);
                                                setLimit(nextLimit);
                                                setPage(1);
                                            }}
                                        >
                                            <option value={10}>10</option>
                                            <option value={20}>20</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                        </select>
                                    </label>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {showSummary ? (
                <div className="card stack">
                    <div className="row-between">
                        <h3>{canManage ? "Admin summary" : "Analyst summary"}</h3>
                        <div className="tabs">
                            <button
                                className={`tab ${trendView === "monthly" ? "active" : ""}`}
                                type="button"
                                onClick={() => setTrendView("monthly")}
                            >
                                Monthly
                            </button>
                            <button
                                className={`tab ${trendView === "weekly" ? "active" : ""}`}
                                type="button"
                                onClick={() => setTrendView("weekly")}
                            >
                                Weekly
                            </button>
                        </div>
                    </div>
                    <div className="stats-grid">
                        <div className="stat-box">
                            <p>Total income</p>
                            <strong>{toCurrency(summary?.totalIncome)}</strong>
                        </div>
                        <div className="stat-box">
                            <p>Total expenses</p>
                            <strong>{toCurrency(summary?.totalExpenses)}</strong>
                        </div>
                        <div className="stat-box">
                            <p>Net balance</p>
                            <strong>{toCurrency(summary?.netBalance)}</strong>
                        </div>
                    </div>
                    <div className="chart-wrap">
                        <ResponsiveContainer width="100%" height={320}>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="4 4" />
                                <XAxis dataKey="period" />
                                <YAxis />
                                <Tooltip formatter={(val) => toCurrency(val)} />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="income"
                                    stroke="#1f9d70"
                                    strokeWidth={3}
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="expense"
                                    stroke="#d94b45"
                                    strokeWidth={3}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : null}
        </section>
    );
}

export default function AuthenticatedDashboard({ user, token, onLogout, apiRequest }) {
    const role = String(user?.role || "viewer").toLowerCase();
    const [tab, setTab] = useState("records");

    const hasPermissionMetadata = Array.isArray(user?.module_names) || Boolean(user?.is_admin);
    const moduleSet = useMemo(() => {
        return new Set(
            (Array.isArray(user?.module_names) ? user.module_names : [])
                .map((item) => String(item).trim().toLowerCase())
        );
    }, [user]);

    const canViewRecords = hasPermissionMetadata
        ? Boolean(user?.is_admin) || role === "admin" || moduleSet.has("records")
        : role === "admin" || role === "viewer" || role === "analyst";

    const canViewSummary = hasPermissionMetadata
        ? Boolean(user?.is_admin) || role === "admin" || moduleSet.has("summary")
        : role === "admin" || role === "analyst";

    return (
        <div className="app-shell">
            <header className="topbar">
                <div>
                    <p className="eyebrow ">Welcome, {user?.name || user?.email}</p>
                    <h6>MoneyFlow</h6>
                </div>
                <div className="row-actions">
                    <span className="role-pill">{role}</span>
                    <button className="btn btn-danger" type="button" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {role === "admin" ? (
                <div className="tabs">
                    <button
                        className={`tab ${tab === "users" ? "active" : ""}`}
                        type="button"
                        onClick={() => setTab("users")}
                    >
                        Users
                    </button>
                    <button
                        className={`tab ${tab === "records" ? "active" : ""}`}
                        type="button"
                        onClick={() => setTab("records")}
                    >
                        Records
                    </button>
                    <button
                        className={`tab ${tab === "permissions" ? "active" : ""}`}
                        type="button"
                        onClick={() => setTab("permissions")}
                    >
                        Permissions
                    </button>
                </div>
            ) : null}

            {role === "admin" && tab === "users" ? (
                <UsersAdmin token={token} apiRequest={apiRequest} />
            ) : null}

            {role === "admin" && tab === "permissions" ? (
                <PermissionsAdmin token={token} apiRequest={apiRequest} />
            ) : null}

            {(role === "admin" && tab === "records") || role === "viewer" || role === "analyst" ? (
                <RecordsPanel
                    token={token}
                    canManage={role === "admin"}
                    canViewRecords={canViewRecords}
                    canSeeSummary={canViewSummary}
                    apiRequest={apiRequest}
                />
            ) : null}
        </div>
    );
}
