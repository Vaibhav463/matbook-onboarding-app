 

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Send, Loader2, AlertTriangle, ArrowLeft, Image as ImageIcon } from "lucide-react"; 
import Notification from './Notification';
import type { Field, FormSchema, FormValues } from './SharedTypes';
import { buildDefaultValues, buildZodSchema } from './SharedTypes'; 
import { getFormSchema, submitForm } from '../utils/SubmissionModel'; 

function renderField(field: Field, form: any) {
    return (
        <form.Field
            name={field.id as any}
            children={({ state, handleChange }: any) => {
                const error = state.meta?.errors?.[0];
                const common = "border p-3 w-full rounded-lg text-gray-800 transition duration-150";
                const focusClass = "focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
                const errorClass = error ? "border-red-500 bg-red-50/50" : "border-gray-300 bg-white hover:border-blue-300";

                const ErrorDisplay = () => error ? (
                    <p className="text-sm text-red-600 mt-1 flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-1 min-w-4" />
                        {error}
                    </p>
                ) : null;

                switch (field.type) {
                    case "text":
                    case "number":
                    case "date":
                    case "textarea":
                        return (
                            <>
                                {field.type === "textarea" ? (
                                    <textarea
                                        className={`${common} ${errorClass} ${focusClass} resize-y`}
                                        rows={4}
                                        value={state.value ?? ""}
                                        onChange={(e) => handleChange(e.target.value)}
                                        placeholder={field.placeholder}
                                    />
                                ) : (
                                    <input
                                        type={field.type === "number" ? "text" : field.type === "date" ? "date" : "text"}
                                        className={`${common} ${errorClass} ${focusClass}`}
                                        placeholder={field.placeholder}
                                        value={state.value === undefined || state.value === null ? "" : String(state.value)}
                                        onChange={(e) => {
                                            handleChange(e.target.value);
                                        }}
                                    />
                                )}
                                <ErrorDisplay />
                            </>
                        );
                    case "select":
                        return (
                            <>
                                <select
                                    className={`${common} ${errorClass} ${focusClass} appearance-none`}
                                    value={state.value ?? ""}
                                    onChange={(e) => handleChange(e.target.value)}
                                >
                                    <option value="" disabled={field.required}>
                                        Select...
                                    </option>
                                    {field.options?.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                                <ErrorDisplay />
                            </>
                        );
                    case "multi-select":
                        return (
                            <>
                                <div className={`flex flex-wrap gap-4 p-4 border rounded-lg bg-white ${errorClass}`}>
                                    {field.options?.map((opt) => (
                                        <label key={opt} className="flex items-center gap-2 text-gray-700 cursor-pointer p-2 rounded-lg transition duration-150 hover:bg-blue-50">
                                            <input
                                                type="checkbox"
                                                className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                checked={(state.value as string[] | undefined)?.includes(opt) ?? false}
                                                onChange={(e) => {
                                                    const selected = (state.value as string[]) || [];
                                                    if (e.target.checked) handleChange([...selected, opt]);
                                                    else handleChange(selected.filter((v: string) => v !== opt));
                                                }}
                                            />
                                            {opt}
                                        </label>
                                    ))}
                                </div>
                                <ErrorDisplay />
                            </>
                        );
                    case "switch":
                        return (
                            <div className="flex items-center gap-2 pt-2">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={Boolean(state.value)}
                                        onChange={(e) => handleChange(e.target.checked)}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                    <span className="ml-3 text-sm font-medium text-gray-900">{field.label}</span>
                                </label>
                                <ErrorDisplay />
                            </div>
                        );
                    
                    case "image": 
                        const fileName = state.value instanceof File ? state.value.name : null;
                        return (
                            <>
                                <input
                                    type="file"
                                    id={field.id}
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files ? e.target.files[0] : null;
                                        handleChange(file);
                                    }}
                                />
                                <label 
                                    htmlFor={field.id} 
                                    className={`cursor-pointer flex items-center justify-center gap-2 border p-4 sm:p-6 rounded-xl text-gray-800 transition duration-150 hover:bg-gray-50 ${error ? 'border-red-500 bg-red-50/50' : 'border-gray-300 bg-white'}`}
                                >
                                    <ImageIcon className="w-6 h-6 text-blue-500" />
                                    {fileName ? (
                                        <span className="text-blue-600 font-medium">Image Selected: {fileName} (Click to change)</span>
                                    ) : (
                                        <span className="text-gray-500">Click here to upload Image {field.required && <span className="text-red-600">*</span>}</span>
                                    )}
                                </label>
                                <ErrorDisplay />
                            </>
                        );

                    case "sectionHeading": 
                        return null;
                    default:
                        return <p className="text-red-500">Unsupported field type: {field.type}</p>;
                }
            }}
        />
    );
}

export default function FormRenderer() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [submissionStatus, setSubmissionStatus] = useState<{ message: string; type: "success" | "error" } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false); 

    const { data: schema, isLoading: isSchemaLoading, error: schemaError } = useQuery<FormSchema>({
        queryKey: ['formSchema'],
        queryFn: getFormSchema,
        staleTime: Infinity,
    });
    
    const safeSchema: FormSchema = schema || { fields: [] }; 
    const formSchema = buildZodSchema(safeSchema);
    const defaultValues = buildDefaultValues(safeSchema.fields);

    const clearAllFieldErrors = (form: any) => {
        for (const f of safeSchema.fields) {
            if (f.type === 'sectionHeading') continue;
            
            try {
                const fieldApi: any = form.getField(f.id);
                if (fieldApi) fieldApi.setErrors([]);
            } catch {}
        }
    };

    const form: any = useForm({
        defaultValues: defaultValues,
        onSubmit: async ({ value }: { value: FormValues }) => {
            setSubmissionStatus(null);
            clearAllFieldErrors(form);

            const parsed = formSchema.safeParse(value);

            if (!parsed.success) {
                const issues: any[] = parsed.error.issues;
                const fieldMessages: string[] = [];
                
                issues.forEach((issue: any) => {
                    const path = issue.path && issue.path.length > 0 ? String(issue.path[0]) : null;
                    const message = issue.message || "Invalid input";
                    
                    if (path) {
                        try {
                            const fieldApi: any = form.getField(path);
                            if (fieldApi) fieldApi.setErrors([message]);
                        } catch {}
                    }
                    fieldMessages.push(message);
                });

                setSubmissionStatus({ message: fieldMessages[0] || "Validation failed. Check highlighted fields.", type: "error" });
                return;
            }

            setIsSubmitting(true);

            try {
                const safeData = parsed.data;

                    
                const formData = new FormData();
                
                Object.entries(safeData).forEach(([key, v]) => {
                    
                    if (v === undefined || v === null || (typeof v === 'string' && v === "") || (Array.isArray(v) && v.length === 0)) {
                         
                         if (safeSchema.fields.find(f => f.id === key)?.required === false) {
                            formData.append(key, 'null');
                         }
                         return;
                    }
                    
                    if (v instanceof File) {
                        formData.append(key, v, v.name);
                    } else if (Array.isArray(v)) {
                        v.forEach(item => formData.append(key, String(item)));
                    } else {
                        formData.append(key, String(v));
                    }
                });

                
                const result = await submitForm(formData); 

                setSubmissionStatus({ message: `Submission successful! ID: ${String(result.id ?? "").substring(0, 8)}...`, type: "success" });

                form.reset(schema ? buildDefaultValues(schema.fields) : defaultValues);
                queryClient.invalidateQueries({ queryKey: ["submissions"] });

                setTimeout(() => navigate("/submissions"), 1200); 

            } catch (error: any) {
                let errorsFound = false;
                let defaultErrorMessage = "Submission failed. Please check the form and try again.";

                if (error.status === 400 && error.errors && typeof error.errors === "object") {
                    for (const k in error.errors) {
                        if (Object.prototype.hasOwnProperty.call(error.errors, k)) {
                            const errorMessage = String(error.errors[k]);
                            try {
                                const fieldApi: any = form.getField(k);
                                if (fieldApi) {
                                    fieldApi.setErrors([errorMessage]);
                                    errorsFound = true;
                                }
                            } catch {}
                        }
                    }
                }
                
                if (errorsFound) {
                    setSubmissionStatus({ message: "Server validation failed. Fix highlighted fields.", type: "error" });
                } else {
                    const serverMessage = error.message || defaultErrorMessage;
                    setSubmissionStatus({ message: serverMessage, type: "error" });
                }

            } finally {
                setIsSubmitting(false);
            }
        },
    });

    if (isSchemaLoading) {
        return <div className="text-center p-20 text-xl text-blue-600"><Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading form schema...</div>;
    }

    if (schemaError || !schema) {
        return <div className="text-center p-20 text-xl text-red-600"><AlertTriangle className="w-6 h-6 inline mr-2" /> Error fetching form schema: {schemaError?.message || 'Unknown error'}</div>;
    }

    return (
    <div className="min-h-screen bg-gray-100 pb-10">
        {submissionStatus && <Notification message={submissionStatus.message} type={submissionStatus.type} onClose={() => setSubmissionStatus(null)} />}

        <div className="mt-8 max-w-4xl mx-auto p-4 sm:p-0">
            <div className="p-6 sm:p-10 border rounded-3xl bg-white shadow-2xl">
                <header className="mb-8 pb-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-extrabold mb-2 text-gray-900 flex items-center">
                            <Send className="w-8 h-8 text-blue-600 mr-3" />
                            {schema.title || "Dynamic Form"}
                        </h2>
                        <p className="text-gray-500">{schema.description || "Please fill in the required fields to submit your data."}</p>
                    </div>
                    
                </header>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        form.handleSubmit(); 
                    }}
                    className="space-y-6" 
                >
                    {schema.fields.map((field: Field) => {
                        
                        if (field.type === "sectionHeading") {
                            return (
                                <div key={field.id} className="col-span-full pt-4">
                                    <h3 className="text-2xl font-semibold text-gray-800 mb-2 mt-4 border-b-2 pb-1 border-blue-200">
                                        {field.label}
                                    </h3>
                                </div>
                            );
                        }
                        
                        return (
                            <div key={field.id} className="space-y-1">
                                {field.type !== "switch" && (
                                    <label htmlFor={field.id} className="block font-medium text-gray-700">
                                        {field.label}
                                        {field.required && <span className="text-red-600 ml-1">*</span>}
                                    </label>
                                )}

                                {renderField(field, form)}
                            </div>
                        );
                    })}

                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 transition duration-200 text-white px-5 py-3 rounded-xl w-full font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg mt-10"
                        disabled={isSubmitting || !form.state.isValid} 
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin mr-3" />
                                Submitting...
                            </>
                        ) : (
                            "Submit Form"
                        )}
                    </button>
                </form>
            </div>
        </div>
    </div>
);
}