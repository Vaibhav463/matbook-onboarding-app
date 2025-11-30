import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";

import schemaRoutes from "./routes/schema.routes";

dotenv.config();

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/form-schema", schemaRoutes);

app.get("/", (req, res) => {
  res.send("Backend is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;