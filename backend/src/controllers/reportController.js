const reportService = require("../services/reportService");


const getProjectReport = async (req, res, next) => {

    try {

        const report =
            await reportService.getProjectReport(
                req.params.id
            );

        res.status(200).json(report);

    } catch (error) {

        console.error(
            "Reporting service error:",
            error.message
        );

        if (error.response?.status === 404) {

            const notFoundError =
                new Error("Project not found");

            notFoundError.statusCode = 404;

            throw notFoundError;
        }

        next(error);
    }
};


module.exports = {
    getProjectReport
};