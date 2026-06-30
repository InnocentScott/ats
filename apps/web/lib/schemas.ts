import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  tenantName: z.string().min(2, "Company name is required"),
  tenantSlug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const employmentTypeEnum = z.enum([
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "TEMPORARY",
]);

export const jobStatusEnum = z.enum(["DRAFT", "OPEN", "CLOSED"]);

export const createJobSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(10, "Add a short description"),
  location: z.string().min(1, "Location is required"),
  employmentType: employmentTypeEnum,
  department: z.string().min(1, "Department is required"),
  status: jobStatusEnum,
});
export type CreateJobInput = z.infer<typeof createJobSchema>;

export const createCandidateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  headline: z.string().optional(),
  skills: z.string().optional(), // comma-separated in the form
});
export type CreateCandidateInput = z.infer<typeof createCandidateSchema>;

export const resumeSchema = z.object({
  resumeText: z.string().min(20, "Paste at least a few lines of resume text"),
});
export type ResumeInput = z.infer<typeof resumeSchema>;

export const applySchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  resumeText: z.string().min(20, "Tell us about your experience"),
});
export type ApplyInput = z.infer<typeof applySchema>;
