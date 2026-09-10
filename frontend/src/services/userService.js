import api from "./api";

export const getUsers = (search = "") => {
    return api.get("/users", {
        params: { search }
    });
};

export const getUserById = (id) => {
    return api.get(`/users/${id}`);
};

export const createUser = (data) => {
    return api.post("/users", data);
};

export const updateUser = (id, data) => {
    return api.put(`/users/${id}`, data);
};

export const deleteUser = (id) => {
    return api.delete(`/users/${id}`);
};