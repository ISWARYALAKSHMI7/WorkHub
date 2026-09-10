import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";

import { loginUser } from "../services/authService";
import {
    loginStart,
    loginSuccess,
    loginFailure
} from "../store/authSlice";

const Login = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [form, setForm] = useState({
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

        if (!form.email || !form.password) {
            toast.error("Please enter email and password");
            return;
        }

        try {

            setLoading(true);
            dispatch(loginStart());

            const data = await loginUser(form);

            localStorage.setItem(
                "workhub_token",
                data.token
            );

            localStorage.setItem(
                "workhub_user",
                JSON.stringify(data.user)
            );

            dispatch(loginSuccess(data));

            toast.success("Welcome back");

            navigate("/dashboard");

        } catch (error) {

            dispatch(loginFailure());

            toast.error(
                error.response?.data?.message ||
                "Unable to sign in"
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

                    <div className="mb-4">
                        <h1 className="auth-title">
                            Sign in
                        </h1>

                        <p className="auth-subtitle">
                            Access your workspace
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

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
                                placeholder="Enter your password"
                            />
                        </div>

                        <button
                            className="btn btn-primary-workhub w-100"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>

                    <div className="text-center mt-4">
                        <span className="text-muted">
                            New to WorkHub?
                        </span>{" "}

                        <Link
                            to="/register"
                            className="auth-link"
                        >
                            Create account
                        </Link>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default Login;