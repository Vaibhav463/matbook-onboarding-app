import app from "./app";
import submissionsRoutes from "./routes/submissions.routes";

const PORT = process.env.PORT || 5000;

app.use("/api/submissions", submissionsRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
