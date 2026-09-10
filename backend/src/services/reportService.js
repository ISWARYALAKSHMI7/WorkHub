const axios = require("axios");

const REPORTING_SERVICE_URL =
    process.env.REPORTING_SERVICE_URL ||
    "http://localhost:8000";


const getProjectReport = async (projectId) => {

    try {

        const response = await axios.get(
            `${REPORTING_SERVICE_URL}/api/reports/projects/${projectId}`,
            {
                timeout: 5000
            }
        );

        return response.data;

    } catch (error) {

        const serviceError =
            new Error(
                "Reporting service is currently unavailable"
            );

        serviceError.statusCode = 503;

        throw serviceError;
    }
};


module.exports = {
    getProjectReport
};