import { createSlice } from "@reduxjs/toolkit";


/*
|--------------------------------------------------------------------------
| Read stored token safely
|--------------------------------------------------------------------------
*/

const getStoredToken = () => {

    try {

        return localStorage.getItem("workhub_token");

    } catch (error) {

        return null;
    }
};


/*
|--------------------------------------------------------------------------
| Read stored user safely
|--------------------------------------------------------------------------
*/

const getStoredUser = () => {

    try {

        const storedUser =
            localStorage.getItem("workhub_user");

        if (!storedUser) {
            return null;
        }

        return JSON.parse(storedUser);

    } catch (error) {

        localStorage.removeItem("workhub_user");

        return null;
    }
};


const storedToken = getStoredToken();
const storedUser = getStoredUser();


/*
|--------------------------------------------------------------------------
| Initial State
|--------------------------------------------------------------------------
*/

const initialState = {

    token: storedToken,

    user: storedUser,

    isAuthenticated: Boolean(
        storedToken && storedUser
    ),

    loading: false
};


/*
|--------------------------------------------------------------------------
| Auth Slice
|--------------------------------------------------------------------------
*/

const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {

        /*
        |--------------------------------------------------------------------------
        | Login started
        |--------------------------------------------------------------------------
        */

        loginStart: (state) => {

            state.loading = true;
        },


        /*
        |--------------------------------------------------------------------------
        | Login successful
        |--------------------------------------------------------------------------
        */

        loginSuccess: (state, action) => {

            const {
                token,
                user
            } = action.payload;

            state.token = token;

            state.user = user;

            state.isAuthenticated =
                Boolean(token && user);

            state.loading = false;
        },


        /*
        |--------------------------------------------------------------------------
        | Login failed
        |--------------------------------------------------------------------------
        */

        loginFailure: (state) => {

            state.token = null;

            state.user = null;

            state.isAuthenticated = false;

            state.loading = false;
        },


        /*
        |--------------------------------------------------------------------------
        | Logout
        |--------------------------------------------------------------------------
        */

        logout: (state) => {

            state.token = null;

            state.user = null;

            state.isAuthenticated = false;

            state.loading = false;
        }

    }
});


export const {
    loginStart,
    loginSuccess,
    loginFailure,
    logout
} = authSlice.actions;


export default authSlice.reducer;