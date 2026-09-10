const taskService = require("../services/taskService");


/*
|--------------------------------------------------------------------------
| GET ALL TASKS
|--------------------------------------------------------------------------
*/

const getTasks = async (req, res, next) => {

    try {

        const tasks = await taskService.getTasks(
            req.query.status,
            req.query.assignedTo,
            req.user
        );

        res.status(200).json(tasks);

    } catch (error) {
        next(error);
    }
};


/*
|--------------------------------------------------------------------------
| GET TASK BY ID
|--------------------------------------------------------------------------
*/

const getTaskById = async (req, res, next) => {

    try {

        const task = await taskService.getTaskById(
            req.params.id,
            req.user
        );

        res.status(200).json(task);

    } catch (error) {
        next(error);
    }
};


/*
|--------------------------------------------------------------------------
| CREATE TASK
|--------------------------------------------------------------------------
*/

const createTask = async (req, res, next) => {

    try {

        const {
            title,
            description,
            projectId,
            assignedTo,
            priority,
            dueDate
        } = req.body;

        if (!title || !projectId) {

            const error = new Error(
                "Title and projectId are required"
            );

            error.statusCode = 400;

            throw error;
        }

        const task = await taskService.createTask(
            title,
            description,
            projectId,
            assignedTo,
            priority,
            dueDate
        );

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        next(error);
    }
};


/*
|--------------------------------------------------------------------------
| UPDATE TASK
|--------------------------------------------------------------------------
*/

const updateTask = async (req, res, next) => {

    try {

        const task = await taskService.updateTask(
            req.params.id,
            req.body,
            req.user
        );

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        next(error);
    }
};


/*
|--------------------------------------------------------------------------
| DELETE TASK
|--------------------------------------------------------------------------
*/

const deleteTask = async (req, res, next) => {

    try {

        const result = await taskService.deleteTask(
            req.params.id
        );

        res.status(200).json({
            message: "Task deleted successfully",
            id: result.id
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};