import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import api from "../services/api";
import LoadingOverlay from "../components/LoadingOverlay";

const Dashboard = () => {

    const user = useSelector(
        (state) => state.auth.user
    );

    const isAdmin = user?.role === "ADMIN";
    const isManager = user?.role === "MANAGER";
    const isEmployee = user?.role === "EMPLOYEE";

    const canViewEmployees = isAdmin || isManager;

    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({
        employees: null,
        projects: 0,
        tasks: 0,
        completed: 0
    });

    useEffect(() => {

        const loadDashboard = async () => {

            try {

                setLoading(true);

                /*
                 * Projects and tasks are available to every
                 * authenticated role, so fetch them together.
                 */
                const [
                    projectsResponse,
                    tasksResponse
                ] = await Promise.all([
                    api.get("/projects"),
                    api.get("/tasks")
                ]);

                const projects = projectsResponse.data;
                const tasks = tasksResponse.data;

                let employeeCount = null;

                /*
                 * Employees endpoint is restricted to
                 * ADMIN and MANAGER.
                 *
                 * Do not call it for EMPLOYEE.
                 */
                if (canViewEmployees) {

                    const usersResponse =
                        await api.get("/users");

                    employeeCount =
                        usersResponse.data.length;
                }

                const completedTasks = tasks.filter(
                    (task) => task.status === "COMPLETED"
                ).length;

                setStats({
                    employees: employeeCount,
                    projects: projects.length,
                    tasks: tasks.length,
                    completed: completedTasks
                });

            } catch (error) {

                console.error(
                    "Dashboard error:",
                    error
                );

                toast.error(
                    error.response?.data?.message ||
                    "Unable to load dashboard data"
                );

            } finally {

                setLoading(false);
            }
        };

        loadDashboard();

    }, [user?.role]);

    if (loading) {
        return (
            <LoadingOverlay
                message="Loading dashboard..."
            />
        );
    }

    const pendingTasks =
        Math.max(stats.tasks - stats.completed, 0);

    return (
        <>
            {/* Page Header */}
            <div className="page-header">

                <div>
                    <h1 className="page-title">
                        Dashboard
                    </h1>

                    <p className="page-subtitle">
                        Welcome back, {user?.name}.
                    </p>
                </div>

                <div className="role-badge">
                    {user?.role}
                </div>

            </div>


            {/* Statistics */}
            <div className="row g-4">

                {/* Employees — Admin / Manager only */}
                {canViewEmployees && (

                    <div className="col-md-6 col-xl-3">

                        <div className="stat-card">

                            <span className="stat-label">
                                Employees
                            </span>

                            <span className="stat-value">
                                {stats.employees}
                            </span>

                        </div>

                    </div>
                )}


                {/* Projects */}
                <div className="col-md-6 col-xl-3">

                    <div className="stat-card">

                        <span className="stat-label">
                            Projects
                        </span>

                        <span className="stat-value">
                            {stats.projects}
                        </span>

                    </div>

                </div>


                {/* Tasks */}
                <div className="col-md-6 col-xl-3">

                    <div className="stat-card">

                        <span className="stat-label">
                            {isEmployee
                                ? "My Tasks"
                                : "Total Tasks"}
                        </span>

                        <span className="stat-value">
                            {stats.tasks}
                        </span>

                    </div>

                </div>


                {/* Completed */}
                <div className="col-md-6 col-xl-3">

                    <div className="stat-card stat-card-accent">

                        <span className="stat-label">
                            Completed
                        </span>

                        <span className="stat-value">
                            {stats.completed}
                        </span>

                    </div>

                </div>

            </div>


            {/* Workspace Overview */}
            <div className="section-card mt-4">

                <div className="section-header">

                    <div>

                        <h2 className="section-title">
                            Workspace overview
                        </h2>

                        <p className="section-description">
                            {isEmployee
                                ? "A summary of your current workspace activity."
                                : "A summary of current workspace activity."
                            }
                        </p>

                    </div>

                </div>


                <div className="overview-grid">

                    {/* Projects */}
                    <div>

                        <span className="overview-number">
                            {stats.projects}
                        </span>

                        <span className="overview-label">
                            Active workspace projects
                        </span>

                    </div>


                    {/* Pending */}
                    <div>

                        <span className="overview-number">
                            {pendingTasks}
                        </span>

                        <span className="overview-label">
                            {isEmployee
                                ? "Tasks requiring your attention"
                                : "Tasks requiring attention"}
                        </span>

                    </div>

                </div>

            </div>


            {/* Employee-specific message */}
            {isEmployee && (

                <div className="section-card mt-4">

                    <div className="section-header mb-0">

                        <div>

                            <h2 className="section-title">
                                Your workspace
                            </h2>

                            <p className="section-description">
                                View your assigned work from
                                My Tasks and track project activity
                                from Projects.
                            </p>

                        </div>

                    </div>

                </div>
            )}

        </>
    );
};

export default Dashboard;