import { EntitySchema } from "ams";

export const userSchema: EntitySchema = {
  fields: {
    name: { type: "string", required: true, min: 2 },
    email: { type: "string", pattern: "^[^@]+@[^@]+$" },
  },
};
