import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask
} from "../services/taskService";

import { getProjects } from "../services/projectService";
import { getUsers } from "../services/userService";

import LoadingOverlay from "../components/LoadingOverlay";

const Tasks = () => {

    const user = useSelector(
        (state) => state.auth.user
    );

    const isAdmin = user?.role === "ADMIN";
    const isManager = user?.role === "MANAGER";
    const isEmployee = user?.role === "EMPLOYEE";

    const canManage = isAdmin || isManager;

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState(null);

    const [filters, setFilters] = useState({
        status: ""
    });

    const [editingTask, setEditingTask] = useState(null);

    const [form, setForm] = useState({
        title: "",
        description: "",
        projectId: "",
        assignedTo: "",
        priority: "MEDIUM",
        dueDate: ""
    });

    const [deleteTarget, setDeleteTarget] = useState(null);


    /*
    |--------------------------------------------------------------------------
    | LOAD TASK DATA
    |--------------------------------------------------------------------------
    | ADMIN / MANAGER:
    |   Tasks + projects + employees
    |
    | EMPLOYEE:
    |   Only tasks + projects
    |
    | The backend automatically limits employee tasks to their own tasks.
    |--------------------------------------------------------------------------
    */

    const loadData = async () => {

        try {

            setLoading(true);

            const tasksResponse = await getTasks(
                filters.status
                    ? { status: filters.status }
                    : {}
            );

            const projectsResponse = await getProjects();

            setTasks(tasksResponse.data);
            setProjects(projectsResponse.data);

            if (canManage) {

                const usersResponse = await getUsers();

                setEmployees(usersResponse.data);
            }

        } catch (error) {

            console.error(
                "Tasks loading error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load tasks"
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {

        loadData();

    }, [filters.status, user?.role]);


    /*
    |--------------------------------------------------------------------------
    | FORM CHANGE
    |--------------------------------------------------------------------------
    */

    const handleFormChange = (e) => {

        const {
            name,
            value
        } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };


    /*
    |--------------------------------------------------------------------------
    | CREATE / UPDATE TASK
    |--------------------------------------------------------------------------
    */

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!form.title.trim()) {

            toast.error(
                "Task title is required"
            );

            return;
        }

        if (!form.projectId) {

            toast.error(
                "Please select a project"
            );

            return;
        }

        try {

            setSaving(true);

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                projectId: Number(form.projectId),
                assignedTo: form.assignedTo
                    ? Number(form.assignedTo)
                    : null,
                priority: form.priority,
                dueDate: form.dueDate || null
            };


            if (editingTask) {

                await updateTask(
                    editingTask.id,
                    {
                        ...payload,
                        status: editingTask.status
                    }
                );

                toast.success(
                    "Task updated successfully"
                );

            } else {

                await createTask(payload);

                toast.success(
                    "Task created successfully"
                );
            }

            resetForm();

            await loadData();

        } catch (error) {

            console.error(
                "Task save error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to save task"
            );

        } finally {

            setSaving(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | EMPLOYEE STATUS UPDATE
    |--------------------------------------------------------------------------
    */

    const changeStatus = async (
        task,
        status
    ) => {

        if (!task || !status) {
            return;
        }

        try {

            setStatusUpdating(task.id);

            await updateTask(
                task.id,
                { status }
            );

            toast.success(
                "Task status updated"
            );

            await loadData();

        } catch (error) {

            console.error(
                "Status update error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to update task status"
            );

        } finally {

            setStatusUpdating(null);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | START EDIT
    |--------------------------------------------------------------------------
    */

    const startEdit = (task) => {

        setEditingTask(task);

        setForm({
            title: task.title || "",
            description: task.description || "",
            projectId: task.project_id
                ? String(task.project_id)
                : "",
            assignedTo: task.assigned_to
                ? String(task.assigned_to)
                : "",
            priority: task.priority || "MEDIUM",
            dueDate: task.due_date || ""
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };


    /*
    |--------------------------------------------------------------------------
    | RESET FORM
    |--------------------------------------------------------------------------
    */

    const resetForm = () => {

        setEditingTask(null);

        setForm({
            title: "",
            description: "",
            projectId: "",
            assignedTo: "",
            priority: "MEDIUM",
            dueDate: ""
        });
    };


    /*
    |--------------------------------------------------------------------------
    | DELETE CONFIRMATION
    |--------------------------------------------------------------------------
    */

    const requestDelete = (task) => {

        setDeleteTarget(task);
    };


    const cancelDelete = () => {

        setDeleteTarget(null);
    };


    const confirmDelete = async () => {

        if (!deleteTarget) {
            return;
        }

        try {

            setSaving(true);

            await deleteTask(
                deleteTarget.id
            );

            toast.success(
                "Task deleted successfully"
            );

            if (
                editingTask?.id ===
                deleteTarget.id
            ) {
                resetForm();
            }

            setDeleteTarget(null);

            await loadData();

        } catch (error) {

            console.error(
                "Task delete error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to delete task"
            );

        } finally {

            setSaving(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | LOADING
    |--------------------------------------------------------------------------
    */

    if (loading) {

        return (
            <LoadingOverlay
                message={
                    isEmployee
                        ? "Loading your tasks..."
                        : "Loading tasks..."
                }
            />
        );
    }


    /*
    |--------------------------------------------------------------------------
    | PAGE
    |--------------------------------------------------------------------------
    */

    return (
        <>

            {/* ================================================================
                PAGE HEADER
            ================================================================= */}

            <div className="page-header">

                <div>

                    <h1 className="page-title">
                        {isEmployee
                            ? "My Tasks"
                            : "Tasks"}
                    </h1>

                    <p className="page-subtitle">
                        {isEmployee
                            ? "Track and update your assigned work."
                            : "Track execution across projects."}
                    </p>

                </div>


                <select
                    className="form-select page-filter"
                    value={filters.status}
                    onChange={(e) =>
                        setFilters({
                            status: e.target.value
                        })
                    }
                >

                    <option value="">
                        All statuses
                    </option>

                    <option value="TODO">
                        To do
                    </option>

                    <option value="IN_PROGRESS">
                        In progress
                    </option>

                    <option value="COMPLETED">
                        Completed
                    </option>

                </select>

            </div>


            {/* ================================================================
                CONTENT
            ================================================================= */}

            <div className="row g-4">

                {/* ============================================================
                    TASK TABLE
                ============================================================= */}

                <div
                    className={
                        canManage
                            ? "col-lg-8"
                            : "col-lg-12"
                    }
                >

                    <div className="section-card">

                        <div className="section-header">

                            <div>

                                <h2 className="section-title">
                                    {isEmployee
                                        ? "Assigned tasks"
                                        : "Task portfolio"}
                                </h2>

                                <p className="section-description">
                                    {isEmployee
                                        ? "Your current assigned work."
                                        : "Tasks across the workspace."}
                                </p>

                            </div>

                        </div>


                        <div className="table-responsive">

                            <table className="table workhub-table">

                                <thead>

                                    <tr>

                                        <th>
                                            Task
                                        </th>

                                        <th>
                                            Project
                                        </th>

                                        {!isEmployee && (
                                            <th>
                                                Assigned to
                                            </th>
                                        )}

                                        <th>
                                            Priority
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        {canManage && (
                                            <th>
                                            </th>
                                        )}

                                    </tr>

                                </thead>


                                <tbody>

                                    {tasks.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan={
                                                    canManage
                                                        ? "6"
                                                        : "4"
                                                }
                                                className="empty-state"
                                            >

                                                {isEmployee
                                                    ? "No tasks are currently assigned to you."
                                                    : "No tasks found."}

                                            </td>

                                        </tr>

                                    ) : (

                                        tasks.map(
                                            (task) => (

                                                <tr
                                                    key={task.id}
                                                >

                                                    {/* Task */}

                                                    <td>

                                                        <div className="fw-semibold">
                                                            {task.title}
                                                        </div>

                                                        <div className="small text-muted">
                                                            {task.description ||
                                                                "No description provided"}
                                                        </div>

                                                        {task.due_date && (

                                                            <div className="small text-muted mt-1">
                                                                Due{" "}
                                                                {task.due_date}
                                                            </div>

                                                        )}

                                                    </td>


                                                    {/* Project */}

                                                    <td>
                                                        {task.project_name}
                                                    </td>


                                                    {/* Assigned user */}

                                                    {!isEmployee && (

                                                        <td>
                                                            {task.assigned_user ||
                                                                "Unassigned"}
                                                        </td>

                                                    )}


                                                    {/* Priority */}

                                                    <td>

                                                        <span className="priority-badge">
                                                            {task.priority}
                                                        </span>

                                                    </td>


                                                    {/* Status */}

                                                    <td>

                                                        <select
                                                            className="form-select form-select-sm status-select"
                                                            value={task.status}
                                                            onChange={(e) =>
                                                                changeStatus(
                                                                    task,
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={
                                                                statusUpdating ===
                                                                task.id
                                                            }
                                                        >

                                                            <option value="TODO">
                                                                TODO
                                                            </option>

                                                            <option value="IN_PROGRESS">
                                                                IN_PROGRESS
                                                            </option>

                                                            <option value="COMPLETED">
                                                                COMPLETED
                                                            </option>

                                                        </select>

                                                    </td>


                                                    {/* Admin / Manager actions */}

                                                    {canManage && (

                                                        <td className="text-end">

                                                            <button
                                                                type="button"
                                                                className="table-action"
                                                                onClick={() =>
                                                                    startEdit(task)
                                                                }
                                                            >
                                                                Edit
                                                            </button>


                                                            <button
                                                                type="button"
                                                                className="table-action danger"
                                                                onClick={() =>
                                                                    requestDelete(task)
                                                                }
                                                            >
                                                                Delete
                                                            </button>

                                                        </td>

                                                    )}

                                                </tr>

                                            )
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>


                {/* ============================================================
                    CREATE / EDIT
                    ADMIN / MANAGER ONLY
                ============================================================= */}

                {canManage && (

                    <div className="col-lg-4">

                        <div className="section-card">

                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <h2 className="section-title mb-0">

                                    {editingTask
                                        ? "Edit task"
                                        : "Create task"}

                                </h2>


                                {editingTask && (

                                    <button
                                        type="button"
                                        className="table-action"
                                        onClick={resetForm}
                                    >
                                        Cancel
                                    </button>

                                )}

                            </div>


                            <form onSubmit={handleSubmit}>

                                {/* Title */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Title
                                    </label>

                                    <input
                                        type="text"
                                        name="title"
                                        className="form-control"
                                        value={form.title}
                                        onChange={handleFormChange}
                                        placeholder="Enter task title"
                                        maxLength="200"
                                        disabled={saving}
                                    />

                                </div>


                                {/* Description */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        className="form-control"
                                        rows="3"
                                        value={form.description}
                                        onChange={handleFormChange}
                                        placeholder="Describe the task"
                                        disabled={saving}
                                    />

                                </div>


                                {/* Project */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Project
                                    </label>

                                    <select
                                        name="projectId"
                                        className="form-select"
                                        value={form.projectId}
                                        onChange={handleFormChange}
                                        disabled={saving}
                                    >

                                        <option value="">
                                            Select project
                                        </option>

                                        {projects.map(
                                            (project) => (

                                                <option
                                                    key={project.id}
                                                    value={project.id}
                                                >
                                                    {project.name}
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                {/* Assign */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Assign to
                                    </label>

                                    <select
                                        name="assignedTo"
                                        className="form-select"
                                        value={form.assignedTo}
                                        onChange={handleFormChange}
                                        disabled={saving}
                                    >

                                        <option value="">
                                            Unassigned
                                        </option>

                                        {employees.map(
                                            (employee) => (

                                                <option
                                                    key={employee.id}
                                                    value={employee.id}
                                                >
                                                    {employee.name}
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                {/* Priority + Due Date */}

                                <div className="row g-3 mb-4">

                                    <div className="col-6">

                                        <label className="form-label">
                                            Priority
                                        </label>

                                        <select
                                            name="priority"
                                            className="form-select"
                                            value={form.priority}
                                            onChange={handleFormChange}
                                            disabled={saving}
                                        >

                                            <option value="LOW">
                                                Low
                                            </option>

                                            <option value="MEDIUM">
                                                Medium
                                            </option>

                                            <option value="HIGH">
                                                High
                                            </option>

                                        </select>

                                    </div>


                                    <div className="col-6">

                                        <label className="form-label">
                                            Due date
                                        </label>

                                        <input
                                            type="date"
                                            name="dueDate"
                                            className="form-control"
                                            value={form.dueDate}
                                            onChange={handleFormChange}
                                            disabled={saving}
                                        />

                                    </div>

                                </div>


                                {/* Submit */}

                                <button
                                    type="submit"
                                    className="btn btn-primary-workhub w-100"
                                    disabled={saving}
                                >

                                    {saving
                                        ? editingTask
                                            ? "Updating..."
                                            : "Creating..."
                                        : editingTask
                                            ? "Update task"
                                            : "Create task"}

                                </button>

                            </form>

                        </div>

                    </div>

                )}

            </div>


            {/* ================================================================
                DELETE CONFIRMATION
            ================================================================= */}

            {deleteTarget && (

                <div
                    className="modal-backdrop-workhub"
                    onClick={cancelDelete}
                >

                    <div
                        className="confirm-modal"
                        onClick={(e) =>
                            e.stopPropagation()
                        }
                    >

                        <div className="confirm-modal-header">

                            <h2 className="confirm-modal-title">
                                Delete task
                            </h2>

                            <button
                                type="button"
                                className="confirm-close"
                                onClick={cancelDelete}
                                disabled={saving}
                                aria-label="Close"
                            >
                                ×
                            </button>

                        </div>


                        <div className="confirm-modal-body">

                            <p>

                                Are you sure you want to delete
                                <strong>
                                    {" "}
                                    {deleteTarget.title}
                                </strong>
                                ?

                            </p>

                            <p className="confirm-modal-warning">
                                This action cannot be undone.
                            </p>

                        </div>


                        <div className="confirm-modal-footer">

                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={cancelDelete}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="btn btn-danger-workhub"
                                onClick={confirmDelete}
                                disabled={saving}
                            >
                                {saving
                                    ? "Deleting..."
                                    : "Delete task"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </>
    );
};

export default Tasks;