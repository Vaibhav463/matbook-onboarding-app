import { api } from "./client";

export const fetchFormSchema = async () => {
  const response = await api.get("/form-schema");
  return response.data.schema;
};
