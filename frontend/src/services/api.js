import axios from "axios";


/*
|--------------------------------------------------------------------------
| Axios Instance
|--------------------------------------------------------------------------
*/

const api = axios.create({

    baseURL: import.meta.env.VITE_API_URL,

    headers: {
        "Content-Type": "application/json"
    }

});


/*
|--------------------------------------------------------------------------
| Request Interceptor
|--------------------------------------------------------------------------
| Before every request, read the CURRENT token from localStorage.
|
| This is important when switching between accounts.
|--------------------------------------------------------------------------
*/

api.interceptors.request.use(

    (config) => {

        const token =
            localStorage.getItem("workhub_token");

        if (token) {

            config.headers = config.headers || {};

            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {

        return Promise.reject(error);
    }

);


/*
|--------------------------------------------------------------------------
| Response Interceptor
|--------------------------------------------------------------------------
| 401 → Authentication problem
| 403 → Authenticated but not allowed
|
| We ONLY clear the login session on 401.
|--------------------------------------------------------------------------
*/

api.interceptors.response.use(

    (response) => {

        return response;
    },

    (error) => {

        const status =
            error.response?.status;


        /*
        * Invalid / expired JWT
        */

        if (status === 401) {

            localStorage.removeItem(
                "workhub_token"
            );

            localStorage.removeItem(
                "workhub_user"
            );

            /*
             * Hard redirect so the application
             * does not continue using stale auth state.
             */

            if (
                window.location.pathname !== "/login"
            ) {

                window.location.replace(
                    "/login"
                );
            }
        }


        /*
        * 403 is deliberately NOT handled here.
        *
        * Example:
        * EMPLOYEE → DELETE /api/projects/1
        *
        * User is authenticated.
        * They simply don't have permission.
        */

        return Promise.reject(error);
    }

);


export default api;