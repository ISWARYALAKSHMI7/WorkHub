const pool = require("../config/db");

const getProjects = async () => {

    const result = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.description,
            p.status,
            p.created_at,
            u.id AS manager_id,
            u.name AS manager_name
        FROM projects p
        LEFT JOIN users u
            ON p.manager_id = u.id
        ORDER BY p.created_at DESC
    `);

    return result.rows;
};


const getProjectById = async (id) => {

    const result = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.description,
            p.status,
            p.created_at,
            u.id AS manager_id,
            u.name AS manager_name
        FROM projects p
        LEFT JOIN users u
            ON p.manager_id = u.id
        WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


const createProject = async (
    name,
    description,
    managerId
) => {

    const result = await pool.query(
        `INSERT INTO projects
         (name, description, manager_id)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, description, managerId]
    );

    return result.rows[0];
};


const updateProject = async (
    id,
    name,
    description,
    status
) => {

    const result = await pool.query(
        `UPDATE projects
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             status = COALESCE($3, status)
         WHERE id = $4
         RETURNING *`,
        [name, description, status, id]
    );

    if (result.rows.length === 0) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


const deleteProject = async (id) => {

    const result = await pool.query(
        `DELETE FROM projects
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    if (result.rows.length === 0) {
        const error = new Error("Project not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


const addMember = async (projectId, userId) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const project = await client.query(
            "SELECT id FROM projects WHERE id = $1",
            [projectId]
        );

        if (project.rows.length === 0) {
            const error = new Error("Project not found");
            error.statusCode = 404;
            throw error;
        }

        await client.query(
            `INSERT INTO project_members
             (project_id, user_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [projectId, userId]
        );

        await client.query("COMMIT");

        return {
            projectId,
            userId
        };

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


const getProjectMembers = async (projectId) => {

    const result = await pool.query(`
        SELECT
            u.id,
            u.name,
            u.email,
            u.role
        FROM project_members pm
        JOIN users u
            ON pm.user_id = u.id
        WHERE pm.project_id = $1
        ORDER BY u.name
    `, [projectId]);

    return result.rows;
};


module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    getProjectMembers
};