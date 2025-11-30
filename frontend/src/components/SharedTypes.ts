 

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

export interface Submission {
    id: string;
    createdAt: string;
    data: Record<string, any>;
}

export interface PaginatedResponse {
    submissions: Submission[];
    totalSubmissions: number;
    totalPages: number;
    currentPage: number;
    limit: number;
}

export type FormValues = Record<string, any>;

export function buildZodSchema(schema: FormSchema) {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const field of schema.fields) {
        if (field.type === 'sectionHeading') continue;

        let validator: z.ZodTypeAny;

        switch (field.type) {
            case "number":
                validator = z.string().pipe(z.coerce.number({ invalid_type_error: "Must be a valid number." }));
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
                validator = z.boolean().or(z.string().transform(v => v === 'true' || v === 'on'));
                break;
            case "image":
                validator = z.any().refine((val) => val === null || val === 'null' || val === undefined || val instanceof File, {
                    message: "Value must be a valid image file or null.",
                }).transform(val => val === 'null' ? null : val); 
                break;
            default:
                validator = z.any();
        }

        if (field.required) {
            if (field.type === "text" || field.type === "textarea" || field.type === "date" || field.type === "select") {
                validator = validator.min(1, { message: `${field.label} cannot be empty.` });
            } else if (field.type === "image") {
                validator = validator.refine(val => val instanceof File, {
                    message: `${field.label} is required.`,
                });
            } else if (field.type === "multi-select") {
                 validator = (validator as z.ZodArray<z.ZodString>).min(1, { message: `${field.label} requires at least one selection.` });
            } else { 
                validator = validator.refine(val => val === true, {
                    message: `${field.label} must be accepted.`,
                });
            }
        } else {
            if (field.type === "text" || field.type === "textarea" || field.type === "date" || field.type === "select") {
                validator = validator.nullable().optional().transform(v => (v === "" || v === undefined) ? null : v);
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