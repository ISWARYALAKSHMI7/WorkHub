from fastapi import FastAPI

from app.routes.reports import router as reports_router


app = FastAPI(
    title="WorkHub Reporting Service",
    description="Reporting microservice for WorkHub",
    version="1.0.0"
)


@app.get("/")
def root():

    return {
        "message": "WorkHub Reporting Service is running"
    }


app.include_router(reports_router)