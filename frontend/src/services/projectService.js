import api from "./api";

export const getProjects = () => {
    return api.get("/projects");
};

export const getProject = (id) => {
    return api.get(`/projects/${id}`);
};

export const createProject = (data) => {
    return api.post("/projects", data);
};

export const updateProject = (id, data) => {
    return api.put(`/projects/${id}`, data);
};

export const deleteProject = (id) => {
    return api.delete(`/projects/${id}`);
};

export const addProjectMember = (id, userId) => {
    return api.post(`/projects/${id}/members`, {
        userId
    });
};

export const getProjectMembers = (id) => {
    return api.get(`/projects/${id}/members`);
};

export const getProjectReport = (id) => {
    return api.get(`/reports/projects/${id}`);
};