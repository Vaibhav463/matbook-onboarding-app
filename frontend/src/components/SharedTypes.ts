import { z } from 'zod';

export type FieldType = 
    | "text" 
    | "number" 
    | "date" 
    | "textarea" 
    | "select" 
    | "multi-select" 
    | "switch" 
    | "sectionHeading" 
    | "image"; 

export interface Field {
    id: string;
    label: string;
    type: FieldType;
    required?: boolean;
    placeholder?: string;
    options?: string[];
    validations?: Record<string, any>;
}

export interface FormSchema {
    title?: string;
    description?: string;
    fields: Field[];
}

export type FormValues = Record<string, string | number | boolean | File | string[] | null | undefined>;

export interface Submission {
    id: string;
    createdAt: string;
    data: FormValues; 
}

export interface PaginatedResponse {
    submissions: Submission[];
    totalSubmissions: number;
    totalPages: number;
    currentPage: number;
    limit: number;
}

export function buildZodSchema(schema: FormSchema) {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const field of schema.fields) {
        if (field.type === 'sectionHeading') continue;

        let validator: z.ZodTypeAny;

        switch (field.type) {
            case "number":
                validator = z.string();
                break;
            case "date":
            case "select":
            case "text":
            case "textarea":
                validator = z.string();
                break;
            case "multi-select":
                validator = z.array(z.string());
                break;
            case "switch":
                // Standard switch handling
                validator = z.union([z.boolean(), z.string().transform((v) => v === 'true' || v === 'on')]);
                break;
            case "image":
                // Handles file uploads, string paths, null/undefined, and transforms 'null' string to null
                validator = z.any().refine((val) => val === null || val === 'null' || val === undefined || val instanceof File || (typeof val === 'string' && val.startsWith('/')), {
                    message: "Value must be a valid image file, file path (string), or null.",
                }).transform(val => val === 'null' ? null : val);
                break;
            default:
                validator = z.any();
        }

        if (field.required) {
            if (field.type === "text" || field.type === "textarea" || field.type === "date" || field.type === "select") {
                validator = (validator as z.ZodString).min(1, { message: `${field.label} cannot be empty.` });
            } else if (field.type === "number") {
                // REQUIRED NUMBER: Must not be empty, must be a number, then transform
                validator = z.string()
                    .min(1, { message: `${field.label} cannot be empty.` })
                    .refine(v => !isNaN(Number(v)), { message: `${field.label} must be a valid number.` })
                    .transform(v => Number(v));
            } else if (field.type === "image") {
                validator = validator.refine(val => val instanceof File || (typeof val === 'string' && val.length > 0), {
                    message: `${field.label} is required.`,
                });
            } else if (field.type === "multi-select") {
                 validator = (validator as z.ZodArray<z.ZodString>).min(1, { message: `${field.label} requires at least one selection.` });
            } else { 
                validator = validator.refine((val: any) => val === true, {
                    message: `${field.label} must be accepted.`,
                });
            }
        } else {
            if (field.type === "text" || field.type === "textarea" || field.type === "date" || field.type === "select") {
                // OPTIONAL STRING: Convert empty string to undefined, then make optional
                validator = (validator as z.ZodString).transform(v => (v === "" || v === null) ? undefined : v).optional();
            } else if (field.type === "number") {
                // ✅ CORRECTED OPTIONAL NUMBER LOGIC:
                // 1. Convert "" or null to undefined.
                // 2. Make optional.
                // 3. Refine only if value is present (not undefined) to ensure it's a number.
                validator = z.string()
                    .transform(v => (v === "" || v === null) ? undefined : v)
                    .optional()
                    .refine(v => v === undefined || !isNaN(Number(v)), { message: `${field.label} must be a valid number.` })
                    .transform(v => v === undefined ? undefined : Number(v)); 
            } else {
                validator = validator.nullable().optional();
            }
        }

        shape[field.id] = validator;
    }
    
    return z.object(shape);
}

export function buildDefaultValues(fields: Field[]): FormValues {
    const defaults: FormValues = {};
    fields.forEach(field => {
        switch (field.type) {
            case 'number':
            case 'date':
            case 'text':
            case 'textarea':
            case 'select':
                defaults[field.id] = field.required ? '' : null;
                break;
            case 'multi-select':
                defaults[field.id] = [];
                break;
            case 'switch':
                defaults[field.id] = false;
                break;
            case 'image': 
                defaults[field.id] = null;
                break;
        }
    });
    return defaults;
}