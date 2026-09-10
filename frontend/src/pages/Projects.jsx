import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
    getProjectReport,
    getProjects,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMembers
} from "../services/projectService";

import { getUsers } from "../services/userService";
import LoadingOverlay from "../components/LoadingOverlay";


const Projects = () => {

    const user = useSelector(
        (state) => state.auth.user
    );

    const isAdmin = user?.role === "ADMIN";
    const isManager = user?.role === "MANAGER";
    const isEmployee = user?.role === "EMPLOYEE";

    const canManageProjects =
        isAdmin || isManager;

    const canDeleteProjects =
        isAdmin;


    /*
    |--------------------------------------------------------------------------
    | PROJECT STATE
    |--------------------------------------------------------------------------
    */

    const [projects, setProjects] = useState([]);

    const [employees, setEmployees] = useState([]);

    const [members, setMembers] = useState([]);

    const [selectedProject, setSelectedProject] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | REPORT STATE
    |--------------------------------------------------------------------------
    */

    const [report, setReport] = useState(null);

    const [reportLoading, setReportLoading] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | LOADING STATE
    |--------------------------------------------------------------------------
    */

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [memberLoading, setMemberLoading] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | EDIT STATE
    |--------------------------------------------------------------------------
    */

    const [editingProject, setEditingProject] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | FORM STATE
    |--------------------------------------------------------------------------
    */

    const [form, setForm] = useState({
        name: "",
        description: "",
        managerId: ""
    });


    /*
    |--------------------------------------------------------------------------
    | MEMBER STATE
    |--------------------------------------------------------------------------
    */

    const [memberId, setMemberId] =
        useState("");


    /*
    |--------------------------------------------------------------------------
    | DELETE STATE
    |--------------------------------------------------------------------------
    */

    const [deleteTarget, setDeleteTarget] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | LOAD PROJECT DATA
    |--------------------------------------------------------------------------
    */

    const loadData = async () => {

        try {

            setLoading(true);


            /*
             * All authenticated users can view projects.
             */

            const projectsResponse =
                await getProjects();

            setProjects(
                projectsResponse.data
            );


            /*
             * Only Admin / Manager can access
             * the employee directory.
             */

            if (canManageProjects) {

                const usersResponse =
                    await getUsers();

                setEmployees(
                    usersResponse.data
                );
            }

        } catch (error) {

            console.error(
                "Projects error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load projects"
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {

        loadData();

    }, [user?.role]);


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
    | CREATE / UPDATE
    |--------------------------------------------------------------------------
    */

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (!form.name.trim()) {

            toast.error(
                "Project name is required"
            );

            return;
        }


        if (!form.managerId) {

            toast.error(
                "Please select a manager"
            );

            return;
        }


        try {

            setSaving(true);

            const projectData = {

                name:
                    form.name.trim(),

                description:
                    form.description.trim(),

                managerId:
                    Number(form.managerId)
            };


            if (editingProject) {

                await updateProject(
                    editingProject.id,
                    projectData
                );

                toast.success(
                    "Project updated successfully"
                );

            } else {

                await createProject(
                    projectData
                );

                toast.success(
                    "Project created successfully"
                );
            }


            resetForm();

            await loadData();

        } catch (error) {

            console.error(
                "Project save error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to save project"
            );

        } finally {

            setSaving(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | EDIT
    |--------------------------------------------------------------------------
    */

    const startEdit = (project) => {

        setEditingProject(project);

        setForm({

            name:
                project.name || "",

            description:
                project.description || "",

            managerId:
                project.manager_id
                    ? String(project.manager_id)
                    : ""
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

        setEditingProject(null);

        setForm({
            name: "",
            description: "",
            managerId: ""
        });
    };


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    const requestDelete = (project) => {

        setDeleteTarget(project);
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

            await deleteProject(
                deleteTarget.id
            );

            toast.success(
                "Project deleted successfully"
            );


            if (
                selectedProject?.id ===
                deleteTarget.id
            ) {

                setSelectedProject(null);

                setMembers([]);

                setReport(null);
            }


            if (
                editingProject?.id ===
                deleteTarget.id
            ) {

                resetForm();
            }


            setDeleteTarget(null);

            await loadData();

        } catch (error) {

            console.error(
                "Project delete error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to delete project"
            );

        } finally {

            setSaving(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | SHOW MEMBERS
    |--------------------------------------------------------------------------
    */

    const showMembers = async (project) => {

        try {

            setMemberLoading(true);

            setSelectedProject(project);

            const response =
                await getProjectMembers(
                    project.id
                );

            setMembers(
                response.data
            );

        } catch (error) {

            console.error(
                "Members error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load project members"
            );

        } finally {

            setMemberLoading(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | ADD MEMBER
    |--------------------------------------------------------------------------
    */

    const handleAddMember = async () => {

        if (!selectedProject) {

            toast.error(
                "Select a project first"
            );

            return;
        }


        if (!memberId) {

            toast.error(
                "Please select an employee"
            );

            return;
        }


        try {

            setMemberLoading(true);

            await addProjectMember(
                selectedProject.id,
                Number(memberId)
            );

            toast.success(
                "Member added successfully"
            );

            setMemberId("");

            await showMembers(
                selectedProject
            );

        } catch (error) {

            console.error(
                "Add member error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to add member"
            );

        } finally {

            setMemberLoading(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | PROJECT REPORT
    |--------------------------------------------------------------------------
    */

    const showReport = async (project) => {

        try {

            setReport(null);

            setReportLoading(true);

            const response =
                await getProjectReport(
                    project.id
                );

            setReport(
                response.data
            );

        } catch (error) {

            console.error(
                "Project report error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Unable to load project report"
            );

        } finally {

            setReportLoading(false);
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
                message="Loading projects..."
            />
        );
    }


    return (
        <>

            {/* ================================================================
                PAGE HEADER
            ================================================================= */}

            <div className="page-header">

                <div>

                    <h1 className="page-title">
                        Projects
                    </h1>

                    <p className="page-subtitle">
                        {isEmployee
                            ? "View projects and track your workspace."
                            : "Organize work, people and delivery."
                        }
                    </p>

                </div>

            </div>


            {/* ================================================================
                PROJECTS
            ================================================================= */}

            <div className="row g-4">

                <div
                    className={
                        canManageProjects
                            ? "col-lg-8"
                            : "col-lg-12"
                    }
                >

                    <div className="section-card">

                        <div className="section-header">

                            <div>

                                <h2 className="section-title">
                                    Project portfolio
                                </h2>

                                <p className="section-description">
                                    {isEmployee
                                        ? "Projects available in your workspace."
                                        : "Active projects across the workspace."
                                    }
                                </p>

                            </div>

                        </div>


                        <div className="table-responsive">

                            <table className="table workhub-table">

                                <thead>

                                    <tr>

                                        <th>
                                            Project
                                        </th>

                                        <th>
                                            Manager
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {projects.length === 0 ? (

                                        <tr>

                                            <td
                                                colSpan="4"
                                                className="empty-state"
                                            >
                                                No projects available.
                                            </td>

                                        </tr>

                                    ) : (

                                        projects.map(
                                            (project) => (

                                                <tr
                                                    key={project.id}
                                                >

                                                    <td>

                                                        <div className="fw-semibold">
                                                            {project.name}
                                                        </div>

                                                        <div className="small text-muted">
                                                            {project.description ||
                                                                "No description provided"}
                                                        </div>

                                                    </td>


                                                    <td>
                                                        {project.manager_name ||
                                                            "Unassigned"}
                                                    </td>


                                                    <td>

                                                        <span className="status-badge">
                                                            {project.status}
                                                        </span>

                                                    </td>


                                                    <td className="text-end">

                                                        <button
                                                            type="button"
                                                            className="table-action"
                                                            onClick={() =>
                                                                showMembers(project)
                                                            }
                                                        >
                                                            Members
                                                        </button>


                                                        {(isAdmin || isManager) && (

                                                            <button
                                                                type="button"
                                                                className="table-action"
                                                                onClick={() =>
                                                                    showReport(project)
                                                                }
                                                            >
                                                                Report
                                                            </button>

                                                        )}


                                                        {canManageProjects && (

                                                            <button
                                                                type="button"
                                                                className="table-action"
                                                                onClick={() =>
                                                                    startEdit(project)
                                                                }
                                                            >
                                                                Edit
                                                            </button>

                                                        )}


                                                        {canDeleteProjects && (

                                                            <button
                                                                type="button"
                                                                className="table-action danger"
                                                                onClick={() =>
                                                                    requestDelete(project)
                                                                }
                                                            >
                                                                Delete
                                                            </button>

                                                        )}

                                                    </td>

                                                </tr>

                                            )
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>


                    {/* ========================================================
                        MEMBERS
                    ========================================================= */}

                    {selectedProject && (

                        <div className="section-card mt-4">

                            <div className="section-header">

                                <div>

                                    <h2 className="section-title">
                                        {selectedProject.name}
                                    </h2>

                                    <p className="section-description">
                                        Project members
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="table-action"
                                    onClick={() => {
                                        setSelectedProject(null);
                                        setMembers([]);
                                    }}
                                >
                                    Close
                                </button>

                            </div>


                            {canManageProjects && (

                                <div className="d-flex gap-2 mb-4">

                                    <select
                                        className="form-select"
                                        value={memberId}
                                        onChange={(e) =>
                                            setMemberId(
                                                e.target.value
                                            )
                                        }
                                        disabled={memberLoading}
                                    >

                                        <option value="">
                                            Select employee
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


                                    <button
                                        type="button"
                                        className="btn btn-primary-workhub"
                                        onClick={handleAddMember}
                                        disabled={memberLoading}
                                    >
                                        {memberLoading
                                            ? "Adding..."
                                            : "Add member"}
                                    </button>

                                </div>

                            )}


                            {memberLoading &&
                            members.length === 0 ? (

                                <div className="member-loading">
                                    Loading members...
                                </div>

                            ) : members.length === 0 ? (

                                <div className="empty-state">
                                    No members assigned yet.
                                </div>

                            ) : (

                                members.map(
                                    (member) => (

                                        <div
                                            className="member-row"
                                            key={member.id}
                                        >

                                            <div>

                                                <div className="fw-semibold">
                                                    {member.name}
                                                </div>

                                                <div className="small text-muted">
                                                    {member.email}
                                                </div>

                                            </div>

                                            <span className="role-badge">
                                                {member.role}
                                            </span>

                                        </div>

                                    )
                                )
                            )}

                        </div>

                    )}


                    {/* ========================================================
                        PROJECT REPORT
                    ========================================================= */}

                    {reportLoading && (

                        <div className="section-card mt-4">

                            <div className="member-loading">
                                Loading project report...
                            </div>

                        </div>

                    )}


                    {!reportLoading && report && (

                        <div className="section-card mt-4">

                            <div className="section-header">

                                <div>

                                    <h2 className="section-title">
                                        Project report
                                    </h2>

                                    <p className="section-description">
                                        {report.projectName}
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="table-action"
                                    onClick={() =>
                                        setReport(null)
                                    }
                                >
                                    Close
                                </button>

                            </div>


                            <div className="row g-3">

                                <div className="col-6 col-md-3">

                                    <div className="stat-card">

                                        <span className="stat-label">
                                            Total
                                        </span>

                                        <span className="stat-value">
                                            {report.totalTasks}
                                        </span>

                                    </div>

                                </div>


                                <div className="col-6 col-md-3">

                                    <div className="stat-card">

                                        <span className="stat-label">
                                            To do
                                        </span>

                                        <span className="stat-value">
                                            {report.todo}
                                        </span>

                                    </div>

                                </div>


                                <div className="col-6 col-md-3">

                                    <div className="stat-card">

                                        <span className="stat-label">
                                            In progress
                                        </span>

                                        <span className="stat-value">
                                            {report.inProgress}
                                        </span>

                                    </div>

                                </div>


                                <div className="col-6 col-md-3">

                                    <div className="stat-card stat-card-accent">

                                        <span className="stat-label">
                                            Completed
                                        </span>

                                        <span className="stat-value">
                                            {report.completed}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                    )}

                </div>


                {/* ============================================================
                    CREATE / EDIT PROJECT
                ============================================================= */}

                {canManageProjects && (

                    <div className="col-lg-4">

                        <div className="section-card">

                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <h2 className="section-title mb-0">

                                    {editingProject
                                        ? "Edit project"
                                        : "Create project"}

                                </h2>


                                {editingProject && (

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

                                <div className="mb-3">

                                    <label className="form-label">
                                        Project name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        className="form-control"
                                        value={form.name}
                                        onChange={handleFormChange}
                                        placeholder="Enter project name"
                                        maxLength="150"
                                        disabled={saving}
                                    />

                                </div>


                                <div className="mb-3">

                                    <label className="form-label">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        className="form-control"
                                        rows="4"
                                        value={form.description}
                                        onChange={handleFormChange}
                                        placeholder="Describe the project"
                                        disabled={saving}
                                    />

                                </div>


                                <div className="mb-4">

                                    <label className="form-label">
                                        Manager
                                    </label>

                                    <select
                                        name="managerId"
                                        className="form-select"
                                        value={form.managerId}
                                        onChange={handleFormChange}
                                        disabled={saving}
                                    >

                                        <option value="">
                                            Select manager
                                        </option>


                                        {employees
                                            .filter(
                                                (employee) =>
                                                    employee.role ===
                                                        "MANAGER" ||
                                                    employee.role ===
                                                        "ADMIN"
                                            )
                                            .map(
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


                                <button
                                    type="submit"
                                    className="btn btn-primary-workhub w-100"
                                    disabled={saving}
                                >

                                    {saving
                                        ? editingProject
                                            ? "Updating..."
                                            : "Creating..."
                                        : editingProject
                                            ? "Update project"
                                            : "Create project"}

                                </button>

                            </form>

                        </div>

                    </div>

                )}

            </div>


            {/* ================================================================
                DELETE CONFIRMATION MODAL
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
                                Delete project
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
                                    {deleteTarget.name}
                                </strong>
                                ?

                            </p>

                            <p className="confirm-modal-warning">
                                This action cannot be undone.
                                Tasks associated with this project
                                may also be removed.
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
                                    : "Delete project"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </>
    );
};


export default Projects;