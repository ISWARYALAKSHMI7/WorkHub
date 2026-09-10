import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
    getUsers,
    createUser,
    updateUser,
    deleteUser
} from "../services/userService";

import LoadingOverlay from "../components/LoadingOverlay";

const Employees = () => {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editingUser, setEditingUser] = useState(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "EMPLOYEE"
    });

    const loadUsers = async () => {

        try {

            setLoading(true);

            const response = await getUsers(search);

            setUsers(response.data);

        } catch (error) {

            toast.error(
                "Unable to load employees"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);

            if (editingUser) {

                await updateUser(
                    editingUser.id,
                    {
                        name: form.name,
                        email: form.email,
                        role: form.role
                    }
                );

                toast.success(
                    "Employee updated successfully"
                );

            } else {

                await createUser(form);

                toast.success(
                    "Employee created successfully"
                );
            }

            resetForm();
            loadUsers();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to save employee"
            );

        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        );

        if (!confirmed) {
            return;
        }

        try {

            await deleteUser(id);

            toast.success(
                "Employee deleted successfully"
            );

            loadUsers();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to delete employee"
            );
        }
    };

    const startEdit = (user) => {

        setEditingUser(user);

        setForm({
            name: user.name,
            email: user.email,
            password: "",
            role: user.role
        });
    };

    const resetForm = () => {

        setEditingUser(null);

        setForm({
            name: "",
            email: "",
            password: "",
            role: "EMPLOYEE"
        });
    };

    if (loading) {
        return <LoadingOverlay message="Loading employees..." />;
    }

    return (
        <>
            <div className="page-header">

                <div>
                    <h1 className="page-title">
                        Employees
                    </h1>

                    <p className="page-subtitle">
                        Manage people and access levels.
                    </p>
                </div>

            </div>

            <div className="row g-4">

                <div className="col-lg-8">

                    <div className="section-card">

                        <div className="section-header">

                            <div>
                                <h2 className="section-title">
                                    Team directory
                                </h2>
                            </div>

                            <form
                                className="search-form"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    loadUsers();
                                }}
                            >
                                <input
                                    className="form-control"
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                    placeholder="Search employees"
                                />
                            </form>

                        </div>

                        <div className="table-responsive">

                            <table className="table workhub-table">

                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th></th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {users.length === 0 ? (

                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="empty-state"
                                            >
                                                No employees found.
                                            </td>
                                        </tr>

                                    ) : (

                                        users.map((user) => (

                                            <tr key={user.id}>

                                                <td className="fw-semibold">
                                                    {user.name}
                                                </td>

                                                <td>
                                                    {user.email}
                                                </td>

                                                <td>
                                                    <span className="role-badge">
                                                        {user.role}
                                                    </span>
                                                </td>

                                                <td className="text-end">

                                                    <button
                                                        className="table-action"
                                                        onClick={() =>
                                                            startEdit(user)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="table-action danger"
                                                        onClick={() =>
                                                            handleDelete(user.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </td>

                                            </tr>

                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>

                <div className="col-lg-4">

                    <div className="section-card">

                        <h2 className="section-title mb-4">
                            {editingUser
                                ? "Edit employee"
                                : "Add employee"}
                        </h2>

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label className="form-label">
                                    Name
                                </label>

                                <input
                                    className="form-control"
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            name: e.target.value
                                        })
                                    }
                                />

                            </div>

                            <div className="mb-3">

                                <label className="form-label">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    className="form-control"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: e.target.value
                                        })
                                    }
                                />

                            </div>

                            {!editingUser && (

                                <div className="mb-3">

                                    <label className="form-label">
                                        Temporary password
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        value={form.password}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                password: e.target.value
                                            })
                                        }
                                    />

                                </div>
                            )}

                            <div className="mb-4">

                                <label className="form-label">
                                    Role
                                </label>

                                <select
                                    className="form-select"
                                    value={form.role}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            role: e.target.value
                                        })
                                    }
                                >
                                    <option value="EMPLOYEE">
                                        Employee
                                    </option>

                                    <option value="MANAGER">
                                        Manager
                                    </option>

                                    <option value="ADMIN">
                                        Admin
                                    </option>

                                </select>

                            </div>

                            <div className="d-flex gap-2">

                                <button
                                    className="btn btn-primary-workhub flex-grow-1"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingUser
                                            ? "Update employee"
                                            : "Create employee"}
                                </button>

                                {editingUser && (

                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={resetForm}
                                    >
                                        Cancel
                                    </button>

                                )}

                            </div>

                        </form>

                    </div>

                </div>

            </div>
        </>
    );
};

export default Employees;