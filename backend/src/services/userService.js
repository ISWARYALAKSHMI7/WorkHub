const pool = require("../config/db");
const bcrypt = require("bcrypt");

const getUsers = async (search) => {

    let query = `
        SELECT id, name, email, role, created_at
        FROM users
    `;

    const values = [];

    if (search) {
        query += `
            WHERE name ILIKE $1
               OR email ILIKE $1
        `;
        values.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);

    return result.rows;
};


const getUserById = async (id) => {

    const result = await pool.query(
        `SELECT id, name, email, role, created_at
         FROM users
         WHERE id = $1`,
        [id]
    );

    if (result.rows.length === 0) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


const createUser = async (name, email, password, role = "EMPLOYEE") => {

    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        const error = new Error("Email already exists");
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, role, created_at`,
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
};


const updateUser = async (id, name, email, role) => {

    const result = await pool.query(
        `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             role = COALESCE($3, role)
         WHERE id = $4
         RETURNING id, name, email, role, created_at`,
        [name, email, role, id]
    );

    if (result.rows.length === 0) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


const deleteUser = async (id) => {

    const result = await pool.query(
        "DELETE FROM users WHERE id = $1 RETURNING id",
        [id]
    );

    if (result.rows.length === 0) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};


module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};