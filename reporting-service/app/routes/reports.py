from fastapi import APIRouter, HTTPException

from app.database import get_connection


router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


@router.get("/projects/{project_id}")
def get_project_report(project_id: int):

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                p.id,
                p.name,
                COUNT(t.id) AS total_tasks,
                COUNT(
                    CASE
                        WHEN t.status = 'TODO'
                        THEN 1
                    END
                ) AS todo,
                COUNT(
                    CASE
                        WHEN t.status = 'IN_PROGRESS'
                        THEN 1
                    END
                ) AS in_progress,
                COUNT(
                    CASE
                        WHEN t.status = 'COMPLETED'
                        THEN 1
                    END
                ) AS completed
            FROM projects p
            LEFT JOIN tasks t
                ON p.id = t.project_id
            WHERE p.id = %s
            GROUP BY p.id, p.name
            """,
            (project_id,)
        )

        result = cursor.fetchone()

        if not result:

            raise HTTPException(
                status_code=404,
                detail="Project not found"
            )

        return {
            "projectId": result[0],
            "projectName": result[1],
            "totalTasks": result[2],
            "todo": result[3],
            "inProgress": result[4],
            "completed": result[5]
        }

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()