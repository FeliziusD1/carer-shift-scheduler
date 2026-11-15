from db import get_connection
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from datetime import time
from typing import cast

app = FastAPI()
# API FORMS
class AssignmentCreate(BaseModel):
    block_id: int
    carer_id: int
    assigned_start_time: time
    assigned_end_time: time


# GET FUNCTION
@app.get("/carers") 
def list_carers():
    with get_connection() as connection:
       rows = connection.execute(""" SELECT * FROM carers """).fetchall()
       return rows


@app.get("/coverage_blocks")
def list_coverage_blocks(date: str):
     with get_connection() as connection:
         rows = connection.execute(""" SELECT * FROM coverage_blocks WHERE block_date = %s """, (date,)).fetchall()
         return rows


@app.get("/assignments")
def list_assignments(block_id: int):
    with get_connection() as connection:
        rows = connection.execute(""" SELECT * FROM assignments WHERE block_id = %s  """, (block_id,)).fetchall()
        return rows


# POST FUNCTION 
@app.post("/assignments")
def create_assignments(assignment: AssignmentCreate):
    with get_connection() as connection:
        block_id_times = connection.execute("""SELECT block_start_time, block_end_time, block_date FROM coverage_blocks WHERE block_id = %s """, (
            assignment.block_id,
            )).fetchone()

        if block_id_times is None: 
            raise HTTPException(status_code=404, detail="Coverage block not found")

        block_times: dict = cast(dict, block_id_times)

        if (
            assignment.assigned_start_time < block_times["block_start_time"]
            or assignment.assigned_end_time > block_times["block_end_time"]
        ):
            raise HTTPException(
                status_code=400,
                detail="Assignment times must be within the coverage block",
            )
 
        carer_existing_assignments = connection.execute("""
            SELECT assignments.assignment_id, assignments.block_id,
                   assignments.assigned_start_time, assignments.assigned_end_time,
                   coverage_blocks.block_date
            FROM assignments
            JOIN coverage_blocks ON assignments.block_id = coverage_blocks.block_id
            WHERE assignments.carer_id = %s
        """, (assignment.carer_id,)).fetchall()

        for existing_assignment in carer_existing_assignments:
            existing_assignment_row = cast(dict, existing_assignment)
            if existing_assignment_row["block_date"] == block_times["block_date"]:
                if existing_assignment_row["assigned_start_time"] > block_times["block_start_time"]:
                    pass


        rows = connection.execute(""" INSERT INTO assignments (block_id, carer_id, assigned_start_time, assigned_end_time) VALUES
        (%s, %s, %s, %s) RETURNING *""", (
            assignment.block_id,
            assignment.carer_id,
            assignment.assigned_start_time,
            assignment.assigned_end_time,
        )).fetchone()

        return rows