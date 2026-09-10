const userService = require("../services/userService");

const getUsers = async (req, res, next) => {

    try {
        const users = await userService.getUsers(req.query.search);

        res.status(200).json(users);

    } catch (error) {
        next(error);
    }
};


const getUserById = async (req, res, next) => {

    try {

        const user = await userService.getUserById(
            req.params.id
        );

        res.status(200).json(user);

    } catch (error) {
        next(error);
    }
};


const createUser = async (req, res, next) => {

    try {

        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            const error = new Error(
                "Name, email and password are required"
            );

            error.statusCode = 400;
            throw error;
        }

        const user = await userService.createUser(
            name,
            email,
            password,
            role || "EMPLOYEE"
        );

        res.status(201).json({
            message: "User created successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


const updateUser = async (req, res, next) => {

    try {

        const { name, email, role } = req.body;

        const user = await userService.updateUser(
            req.params.id,
            name,
            email,
            role
        );

        res.status(200).json({
            message: "User updated successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


const deleteUser = async (req, res, next) => {

    try {

        const result = await userService.deleteUser(
            req.params.id
        );

        res.status(200).json({
            message: "User deleted successfully",
            id: result.id
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};