const pool = require("../config/db");

/*
|--------------------------------------------------------------------------
| GET TASKS
|--------------------------------------------------------------------------
| ADMIN / MANAGER:
|   Can view all tasks and optionally filter.
|
| EMPLOYEE:
|   Can view only tasks assigned to themselves.
|
*/

const getTasks = async (
    status,
    assignedTo,
    currentUser
) => {

    let query = `
        SELECT
            t.id,
            t.title,
            t.description,
            t.project_id,
            t.assigned_to,
            t.priority,
            t.status,
            t.due_date,
            t.created_at,
            p.name AS project_name,
            u.name AS assigned_user
        FROM tasks t
        JOIN projects p
            ON t.project_id = p.id
        LEFT JOIN users u
            ON t.assigned_to = u.id
    `;

    const conditions = [];
    const values = [];

    /*
     * EMPLOYEE:
     * Only return tasks assigned to the logged-in employee.
     */
    if (currentUser.role === "EMPLOYEE") {

        values.push(currentUser.id);

        conditions.push(
            `t.assigned_to = $${values.length}`
        );
    }

    /*
     * Optional status filter.
     */
    if (status) {

        values.push(status);

        conditions.push(
            `t.status = $${values.length}`
        );
    }

    /*
     * Only ADMIN / MANAGER can filter by another user.
     */
    if (
        assignedTo &&
        currentUser.role !== "EMPLOYEE"
    ) {

        values.push(assignedTo);

        conditions.push(
            `t.assigned_to = $${values.length}`
        );
    }

    if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += `
        ORDER BY t.created_at DESC
    `;

    const result = await pool.query(
        query,
        values
    );

    return result.rows;
};


/*
|--------------------------------------------------------------------------
| GET TASK BY ID
|--------------------------------------------------------------------------
| EMPLOYEE can access only their own task.
| ADMIN / MANAGER can access any task.
|--------------------------------------------------------------------------
*/

const getTaskById = async (
    id,
    currentUser
) => {

    let query = `
        SELECT
            t.id,
            t.title,
            t.description,
            t.project_id,
            t.assigned_to,
            t.priority,
            t.status,
            t.due_date,
            t.created_at,
            p.name AS project_name,
            u.name AS assigned_user
        FROM tasks t
        JOIN projects p
            ON t.project_id = p.id
        LEFT JOIN users u
            ON t.assigned_to = u.id
        WHERE t.id = $1
    `;

    const values = [id];

    if (currentUser.role === "EMPLOYEE") {

        query += ` AND t.assigned_to = $2`;

        values.push(currentUser.id);
    }

    const result = await pool.query(
        query,
        values
    );

    if (result.rows.length === 0) {

        const error = new Error(
            "Task not found"
        );

        error.statusCode = 404;

        throw error;
    }

    return result.rows[0];
};


/*
|--------------------------------------------------------------------------
| CREATE TASK
|--------------------------------------------------------------------------
| ADMIN / MANAGER only.
|--------------------------------------------------------------------------
*/

const createTask = async (
    title,
    description,
    projectId,
    assignedTo,
    priority,
    dueDate
) => {

    const result = await pool.query(
        `
        INSERT INTO tasks
        (
            title,
            description,
            project_id,
            assigned_to,
            priority,
            due_date
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
            id,
            title,
            description,
            project_id,
            assigned_to,
            priority,
            status,
            due_date,
            created_at
        `,
        [
            title,
            description,
            projectId,
            assignedTo || null,
            priority || "MEDIUM",
            dueDate || null
        ]
    );

    return result.rows[0];
};


/*
|--------------------------------------------------------------------------
| UPDATE TASK
|--------------------------------------------------------------------------
| ADMIN / MANAGER:
|   Can update all editable task fields.
|
| EMPLOYEE:
|   Can update ONLY status of their own task.
|--------------------------------------------------------------------------
*/

const updateTask = async (
    id,
    data,
    currentUser
) => {

    /*
     * EMPLOYEE FLOW
     */
    if (currentUser.role === "EMPLOYEE") {

        if (!data.status) {

            const error = new Error(
                "Employees can update only task status"
            );

            error.statusCode = 403;

            throw error;
        }

        const result = await pool.query(
            `
            UPDATE tasks
            SET status = $1
            WHERE id = $2
              AND assigned_to = $3
            RETURNING
                id,
                title,
                description,
                project_id,
                assigned_to,
                priority,
                status,
                due_date,
                created_at
            `,
            [
                data.status,
                id,
                currentUser.id
            ]
        );

        if (result.rows.length === 0) {

            const error = new Error(
                "Task not found or access denied"
            );

            error.statusCode = 404;

            throw error;
        }

        return result.rows[0];
    }


    /*
     * ADMIN / MANAGER FLOW
     */
    const {
        title,
        description,
        priority,
        status,
        assignedTo,
        dueDate
    } = data;

    const result = await pool.query(
        `
        UPDATE tasks
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            priority = COALESCE($3, priority),
            status = COALESCE($4, status),
            assigned_to = COALESCE($5, assigned_to),
            due_date = COALESCE($6, due_date)
        WHERE id = $7
        RETURNING
            id,
            title,
            description,
            project_id,
            assigned_to,
            priority,
            status,
            due_date,
            created_at
        `,
        [
            title ?? null,
            description ?? null,
            priority ?? null,
            status ?? null,
            assignedTo ?? null,
            dueDate ?? null,
            id
        ]
    );

    if (result.rows.length === 0) {

        const error = new Error(
            "Task not found"
        );

        error.statusCode = 404;

        throw error;
    }

    return result.rows[0];
};


/*
|--------------------------------------------------------------------------
| DELETE TASK
|--------------------------------------------------------------------------
| ADMIN / MANAGER only.
|--------------------------------------------------------------------------
*/

const deleteTask = async (id) => {

    const result = await pool.query(
        `
        DELETE FROM tasks
        WHERE id = $1
        RETURNING id
        `,
        [id]
    );

    if (result.rows.length === 0) {

        const error = new Error(
            "Task not found"
        );

        error.statusCode = 404;

        throw error;
    }

    return result.rows[0];
};


module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};