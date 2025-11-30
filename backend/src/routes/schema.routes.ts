import { Router } from "express";
import { formSchema } from "../schema/formSchema";

const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    schema: formSchema
  });
});

export default router;
