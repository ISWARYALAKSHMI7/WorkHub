
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { registerUser } from "../services/authService";

const Register = () => {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!form.name || !form.email || !form.password) {
            toast.error("Please complete all fields");
            return;
        }

        try {

            setLoading(true);

            await registerUser(form);

            toast.success(
                "Account created successfully"
            );

            navigate("/login");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to create account"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-panel">

                <div className="brand-mark">
                    WORKHUB
                </div>

                <div className="auth-card">

                    <h1 className="auth-title">
                        Create account
                    </h1>

                    <p className="auth-subtitle mb-4">
                        Join your workspace
                    </p>

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label className="form-label">
                                Full name
                            </label>

                            <input
                                name="name"
                                className="form-control form-control-lg"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Your full name"
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Email
                            </label>

                            <input
                                type="email"
                                name="email"
                                className="form-control form-control-lg"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="name@company.com"
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                className="form-control form-control-lg"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Create a password"
                            />
                        </div>

                        <button
                            className="btn btn-primary-workhub w-100"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating account..."
                                : "Create account"}
                        </button>

                    </form>

                    <div className="text-center mt-4">

                        <span className="text-muted">
                            Already have an account?
                        </span>{" "}

                        <Link
                            to="/login"
                            className="auth-link"
                        >
                            Sign in
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Register;