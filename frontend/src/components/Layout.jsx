import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import { logout } from "../store/authSlice";

const Layout = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const user = useSelector(
        (state) => state.auth.user
    );

    const role = user?.role;

    const isAdmin = role === "ADMIN";
    const isManager = role === "MANAGER";
    const isEmployee = role === "EMPLOYEE";

    const canManageEmployees =
        isAdmin || isManager;


    /*
    |--------------------------------------------------------------------------
    | Navigation helper
    |--------------------------------------------------------------------------
    */

    const getNavClass = ({ isActive }) => {
        return `sidebar-link ${isActive ? "active" : ""}`;
    };


    /*
    |--------------------------------------------------------------------------
    | Logout
    |--------------------------------------------------------------------------
    | Clear both persistent storage and Redux state.
    |--------------------------------------------------------------------------
    */

    const handleLogout = () => {

        localStorage.removeItem(
            "workhub_token"
        );

        localStorage.removeItem(
            "workhub_user"
        );

        dispatch(logout());

        toast.success(
            "Signed out successfully"
        );

        navigate(
            "/login",
            {
                replace: true
            }
        );
    };


    /*
    |--------------------------------------------------------------------------
    | No authenticated user
    |--------------------------------------------------------------------------
    | ProtectedRoute normally prevents this case, but keeping Layout
    | defensive avoids rendering an invalid application state.
    |--------------------------------------------------------------------------
    */

    if (!user) {

        return null;
    }


    return (
        <div className="app-shell">

            {/* ================================================================
                SIDEBAR
            ================================================================= */}

            <aside className="sidebar">

                {/* Brand */}

                <div className="sidebar-brand">
                    WORKHUB
                </div>


                {/* Navigation */}

                <nav
                    className="sidebar-nav"
                    aria-label="Main navigation"
                >

                    {/* Dashboard */}

                    <NavLink
                        to="/dashboard"
                        className={getNavClass}
                    >
                        Dashboard
                    </NavLink>


                    {/* Employees
                        ADMIN + MANAGER only
                    */}

                    {canManageEmployees && (

                        <NavLink
                            to="/employees"
                            className={getNavClass}
                        >
                            Employees
                        </NavLink>

                    )}


                    {/* Projects
                        All authenticated roles
                    */}

                    <NavLink
                        to="/projects"
                        className={getNavClass}
                    >
                        Projects
                    </NavLink>


                    {/* Tasks
                        Employee gets a more meaningful label.
                    */}

                    <NavLink
                        to="/tasks"
                        className={getNavClass}
                    >
                        {isEmployee
                            ? "My Tasks"
                            : "Tasks"}
                    </NavLink>

                </nav>


                {/* ============================================================
                    USER AREA
                ============================================================= */}

                <div className="sidebar-footer">

                    <div className="user-profile">

                        <div
                            className="user-avatar"
                            aria-hidden="true"
                        >
                            {user.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                        </div>


                        <div className="user-details">

                            <div className="user-name">
                                {user.name}
                            </div>

                            <div className="user-role">
                                {role}
                            </div>

                        </div>

                    </div>


                    {/* Logout */}

                    <button
                        type="button"
                        className="btn btn-outline-workhub w-100 mt-3"
                        onClick={handleLogout}
                    >
                        Sign out
                    </button>

                </div>

            </aside>


            {/* ================================================================
                MAIN CONTENT
            ================================================================= */}

            <main className="main-content">

                <div className="content-container">

                    <Outlet />

                </div>

            </main>

        </div>
    );
};

export default Layout;