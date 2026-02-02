import express from "express";
import connectionPool from "./utils/db.mjs";

const app = express();
const port = 4001;

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.get("/assignments", async (req, res) => {
  try {
    const results = await connectionPool.query(`SELECT * FROM assignments`)
    return res.status(200).json({
      data: results.rows
    })

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server could not read assignment because database connection"
    })
  }
})

app.get("/assignments/:assignmentId", async (req, res) => {

  const { assignmentId } = req.params;
  try {
    const results = await connectionPool.query(`SELECT * FROM assignments WHERE assignment_id = $1`, [assignmentId])

    if (!results.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment"
      })
    }

    return res.status(200).json({
      data: results.rows[0]
    })

  } catch (error) {
    return res.status(500).json({
      message: "Server could not read assignment because database connection"
    })
  }
})

app.put("/assignments/:assignmentId", async (req, res) => {

  const { assignmentId } = req.params;
  try {

    const updatedAssignment = {
      ...req.body,
      updated_at: new Date(),
    }

    const results = await connectionPool.query(`
      UPDATE assignments
      SET title = $2,
          content = $3,
          category = $4,
          length = $5,
          status = $6,
          updated_at = $7,
          published_at = $8
      WHERE assignment_id = $1
      RETURNING *` ,
      [
        assignmentId,
        updatedAssignment.title,
        updatedAssignment.content,
        updatedAssignment.category,
        updatedAssignment.length,
        updatedAssignment.status,
        updatedAssignment.updated_at,
        updatedAssignment.published_at,
      ]);

    if (!results.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to update"
      })
    }

    return res.status(200).json({
      message: "Updated assignment successfully"
    })

  } catch (error) {
    return res.status(500).json({
      message: "Server could not update assignment because database connection"
    })
  }
})

app.delete("/assignments/:assignmentId", async (req, res) => {

  const { assignmentId } = req.params;
  try {
    const results = await connectionPool.query(`DELETE FROM assignments WHERE assignment_id = $1 RETURNING *`, [assignmentId])

    if (!results.rows[0]) {
      return res.status(404).json({
        message: "Server could not find a requested assignment to delete"
      })
    }
    return res.status(200).json({
      message: "Deleted assignment successfully"
    })
  } catch (error) {
    return res.status(500).json({
      message: "Server could not delete assignment because database connection"
    })
  }
})

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
