const projectService = require("../services/projectService");

const getProjects = async (req, res, next) => {

    try {

        const projects = await projectService.getProjects();

        res.status(200).json(projects);

    } catch (error) {
        next(error);
    }
};


const getProjectById = async (req, res, next) => {

    try {

        const project = await projectService.getProjectById(
            req.params.id
        );

        res.status(200).json(project);

    } catch (error) {
        next(error);
    }
};


const createProject = async (req, res, next) => {

    try {

        const {
            name,
            description,
            managerId
        } = req.body;

        if (!name || !managerId) {
            const error = new Error(
                "Name and managerId are required"
            );

            error.statusCode = 400;
            throw error;
        }

        const project = await projectService.createProject(
            name,
            description,
            managerId
        );

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        next(error);
    }
};


const updateProject = async (req, res, next) => {

    try {

        const {
            name,
            description,
            status
        } = req.body;

        const project = await projectService.updateProject(
            req.params.id,
            name,
            description,
            status
        );

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        next(error);
    }
};


const deleteProject = async (req, res, next) => {

    try {

        const result = await projectService.deleteProject(
            req.params.id
        );

        res.status(200).json({
            message: "Project deleted successfully",
            id: result.id
        });

    } catch (error) {
        next(error);
    }
};


const addMember = async (req, res, next) => {

    try {

        const { userId } = req.body;

        if (!userId) {
            const error = new Error("userId is required");
            error.statusCode = 400;
            throw error;
        }

        const result = await projectService.addMember(
            req.params.id,
            userId
        );

        res.status(201).json({
            message: "Member added successfully",
            result
        });

    } catch (error) {
        next(error);
    }
};


const getProjectMembers = async (req, res, next) => {

    try {

        const members =
            await projectService.getProjectMembers(
                req.params.id
            );

        res.status(200).json(members);

    } catch (error) {
        next(error);
    }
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