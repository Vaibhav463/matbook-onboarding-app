import type { FormSchema, Submission, FormValues, PaginatedResponse } from "../components/SharedTypes";
import { buildZodSchema } from "../components/SharedTypes";

let submissions: Submission[] = [];

function convertFormDataToObject(formData: FormData): FormValues {
    const data: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
        const dataKey = key;
        if (data[dataKey] !== undefined) {
            if (Array.isArray(data[dataKey])) {
                (data[dataKey] as unknown[]).push(value);
            } else {
                data[dataKey] = [data[dataKey], value];
            }
        } else {
            if (value === 'null' || value === 'undefined' || (typeof value === 'string' && value === '')) {
                data[dataKey] = null;
            } else {
                data[dataKey] = value;
            }
        }
    }
    return data as FormValues;
}

const formatKey = (key: string) => {
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
};

const mockFormSchema: FormSchema = {
    title: "Matbook Employee Onboarding Form",
    description: "Please provide all required personal and job details for your official employment record.",
    fields: [
        { id: "personalInfoHeading", label: "Personal Information", type: "sectionHeading" },
        { id: "profilePhoto", label: "Profile Photo Upload", type: "image", required: true },
        { id: "fullName", label: "Full Name", type: "text", required: true, placeholder: "Harsh Badera", validations: { minLength: 5 } },
        { id: "phoneNumber", label: "Phone Number (10 digits)", type: "text", required: true, placeholder: "e.g., 9876543210", validations: { regex: "^[0-9]{10}$" } },
        { id: "personalEmail", label: "Personal Email", type: "text", required: true, placeholder: "harsh@matbook.com", validations: { regex: "^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$", minLength: 5 } },
        { id: "dateOfBirth", label: "Date of Birth", type: "date", required: true, validations: { maxDate: new Date().toISOString().split('T')[0] } },
        { id: "address", label: "Residential Address", type: "textarea", required: true, placeholder: "Street, City, State, Pincode" },
        { id: "jobInfoHeading", label: "Job Information", type: "sectionHeading" },
        { id: "jobTitle", label: "Job Title", type: "select", required: true, options: ["Software Engineer", "HR Specialist", "Financial Analyst", "Marketing Associate"] },
        { id: "department", label: "Department", type: "select", required: true, options: ["IT", "HR", "Finance", "Marketing"] },
        { id: "startDate", label: "Start Date (DOJ)", type: "date", required: true, validations: { minDate: "2023-01-01" } },
        { id: "reportingManager", label: "Reporting Manager", type: "text", required: true, placeholder: "Shashwat Bansal", validations: { minLength: 3 } },
        { id: "identityProofHeading", label: "Identity Proof (Aadhaar OR PAN Required)", type: "sectionHeading" },
        { id: "aadhaarNumber", label: "Aadhaar Number (12 digits - 123412341234)", type: "text", required: false, placeholder: "XXXX XXXX XXXX", validations: { regex: "^[0-9]{12}$" } },
        { id: "panNumber", label: "PAN Number (e.g., ABCDE1234F)", type: "text", required: false, placeholder: "ABCDE1234F", validations: { regex: "^[A-Z]{5}[0-9]{4}[A-Z]{1}$" } },
        { id: "bankDetailsHeading", label: "Bank Details (for Salary)", type: "sectionHeading" },
        { id: "accountHolderName", label: "Account Holder Name", type: "text", required: true, placeholder: "Nasir Hussain", validations: { minLength: 5 } },
        { id: "bankName", label: "Bank Name (HDFC Bank)", type: "text", required: true, placeholder: "HDFC Bank", validations: { minLength: 3 } },
        { id: "accountNumber", label: "Account Number (50100012345678)", type: "text", required: true, placeholder: "e.g., 50100012345678", validations: { regex: "^[0-9]{9,18}$" } },
        { id: "ifscCode", label: "IFSC Code (HDFC0000001)", type: "text", required: true, placeholder: "HDFC0000001", validations: { regex: "^[A-Z]{4}0[A-Z0-9]{6}$" } },
        { id: "emergencyContactHeading", label: "Emergency Contact", type: "sectionHeading" },
        { id: "ecName", label: "Emergency Contact Name", type: "text", required: true, placeholder: "Raghav Malhotra", validations: { minLength: 5 } },
        { id: "ecRelation", label: "Relation", type: "text", required: true, placeholder: "Wife/Husband/Father", validations: { minLength: 3 } },
        { id: "ecPhoneNumber", label: "Emergency Contact Phone", type: "text", required: true, placeholder: "e.g., 9876543211", validations: { regex: "^[0-9]{10}$" } },
        { id: "policyHeading", label: "Policy Acknowledgment", type: "sectionHeading" },
        { id: "acceptPolicies", label: "I accept the Company Policies", type: "switch", required: true },
        { id: "acceptCodeOfConduct", label: "I accept the Code of Conduct", type: "switch", required: true },
        { id: "acceptNDA", label: "I accept the Non-Disclosure Agreement (NDA)", type: "switch", required: true }
    ]
};

const zodSchema = buildZodSchema(mockFormSchema);

export const getFormSchema = async (): Promise<FormSchema> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockFormSchema;
};

export const submitForm = async (formData: FormData): Promise<Submission> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const data = convertFormDataToObject(formData);
    const parsed = zodSchema.safeParse(data);
    if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        parsed.error.issues.forEach(issue => {
            if (issue.path.length > 0) {
                const fieldName = String(issue.path[0]);
                fieldErrors[fieldName] = issue.message;
            }
        });
        throw { status: 400, errors: fieldErrors, message: "Server validation failed. Please check form fields." };
    }
    if (!(parsed.data.aadhaarNumber as string | null) && !(parsed.data.panNumber as string | null)) {
        throw { status: 400, errors: { aadhaarNumber: "Either Aadhaar Number or PAN Number is required." }, message: "Server validation failed: Identity proof missing." };
    }
    const newSubmission: Submission = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        data: parsed.data as unknown as FormValues
    };
    submissions.push(newSubmission);
    if (typeof newSubmission.data.fullName === 'string' && newSubmission.data.fullName.includes("ERROR")) {
        throw { status: 500, message: "Internal server error triggered by test value." };
    }
    return newSubmission;
};

export const getSubmissions = async (page: number = 1, limit: number = 10, sortBy: string = 'createdAt', sortOrder: 'asc' | 'desc' = 'desc', searchTerm: string = ''): Promise<PaginatedResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    let filteredSubmissions = submissions;
    const lowerSearchTerm = searchTerm.toLowerCase().trim();
    if (lowerSearchTerm) {
        filteredSubmissions = submissions.filter(sub =>
            Object.values(sub.data).some(value => {
                if (typeof value === 'string') {
                    return value.toLowerCase().includes(lowerSearchTerm);
                }
                const strValue = Array.isArray(value) ? value.join(' ') : String(value);
                return strValue.toLowerCase().includes(lowerSearchTerm);
            }) || sub.id.toLowerCase().includes(lowerSearchTerm)
        );
    }
    let sortedSubmissions = [...filteredSubmissions];
    if (sortBy) {
        const sortKey = sortBy as keyof FormValues | 'createdAt' | 'id';
        sortedSubmissions.sort((a, b) => {
            const isTopLevelKey = sortKey === 'createdAt' || sortKey === 'id';
            const valA = isTopLevelKey ? (a as any)[sortKey] : a.data[sortKey as keyof FormValues];
            const valB = isTopLevelKey ? (b as any)[sortKey] : b.data[sortKey as keyof FormValues];
            if (typeof valA === 'string' && typeof valB === 'string') {
                return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            }
            if (typeof valA === 'number' && typeof valB === 'number') {
                return sortOrder === 'asc' ? valA - valB : valB - valA;
            }
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
    }
    const offset = (page - 1) * limit;
    const paginatedSubmissions = sortedSubmissions.slice(offset, offset + limit);
    const totalSubmissions = filteredSubmissions.length;
    const totalPages = Math.ceil(totalSubmissions / limit);
    const response = {
        submissions: paginatedSubmissions,
        totalSubmissions,
        totalPages: totalPages || 1,
        currentPage: page,
        limit
    };
    console.log("--- DEBUG: getSubmissions Call ---");
    response.submissions.forEach(sub => {
        console.log(`[ID: ${sub.id}] Profile Photo Path: ${sub.data.profilePhoto}`);
    });
    console.log("-----------------------------------");
    return response;
};

export const getSubmissionById = async (id: string): Promise<Submission> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const submission = submissions.find(sub => sub.id === id);
    if (!submission) {
        throw new Error(`Submission with ID ${id} not found.`);
    }
    console.log(`--- DEBUG: getSubmissionById Call (ID: ${id}) ---`);
    console.log(`Profile Photo Path: ${submission.data.profilePhoto}`);
    console.log("-------------------------------------------------");
    return submission;
};

export const deleteSubmission = async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const initialLength = submissions.length;
    submissions = submissions.filter(sub => sub.id !== id);
    if (submissions.length === initialLength) {
        throw new Error(`Submission with ID ${id} not found for deletion.`);
    }
};

export const exportSubmissions = async (_exportType: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const allFieldIds = mockFormSchema.fields.filter(f => f.type !== 'sectionHeading').map(f => f.id);
    const headerFields = ["ID", "Submitted At", ...allFieldIds];
    const headers = headerFields.map(key => formatKey(key));
    const csvRows = submissions.map(sub => {
        const rowData = [
            sub.id,
            new Date(sub.createdAt).toLocaleString(),
            ...allFieldIds.map(fieldId => {
                let value = sub.data[fieldId as keyof FormValues];
                if (value instanceof File) {
                    value = `[File: ${value.name}]`;
                } else if (Array.isArray(value)) {
                    value = value.join('; ');
                } else if (value === true) {
                    value = 'Yes';
                } else if (value === false) {
                    value = 'No';
                } else if (value === null || value === undefined) {
                    value = '';
                }
                return String(value);
            })
        ];
        return rowData.map(field => `"${field.replace(/"/g, '""')}"`).join(',');
    });
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    return `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
};

export const exportSingleSubmission = async (submission: Submission): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    const keys = Object.keys(submission.data).filter(key => !key.endsWith('Heading'));
    const formattedHeaders = keys.map(formatKey);
    const dataRow = keys.map(key => {
        let value = submission.data[key as keyof FormValues];
        if (value instanceof File) {
            value = `[File: ${value.name}]`;
        } else if (Array.isArray(value)) {
            value = value.join('; ');
        } else if (value === true) {
            value = 'Yes';
        } else if (value === false) {
            value = 'No';
        } else if (value === null || value === undefined) {
            value = '';
        }
        return `"${String(value).replace(/"/g, '""')}"`;
    }).join(',');
    const headerRow = formattedHeaders.map(h => `"${h}"`).join(',');
    const csvContent = [headerRow, dataRow].join('\n');
    return `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
};

if (submissions.length === 0) {
    const now = Date.now();
    submissions.push({ id: "sub-3", createdAt: new Date(now - 20000000).toISOString(), data: {
        profilePhoto: '/1.jpeg', fullName: "Harsh Badera", phoneNumber: "9001112220", personalEmail: "harsh@matbook.com", dateOfBirth: "1985-01-20",
        address: "1st Avenue, DLF Phase 5, Gurgaon, 122002", jobTitle: "Software Engineer", department: "IT", startDate: "2020-03-01",
        reportingManager: "Board", aadhaarNumber: "123456789012", panNumber: "GHIJK9012L", accountHolderName: "Harsh Badera",
        bankName: "Axis Bank", accountNumber: 543210987654321, ifscCode: "AXIS0000003", ecName: "Meena Badera",
        ecRelation: "Wife", ecPhoneNumber: "9001112221", acceptPolicies: true, acceptCodeOfConduct: true, acceptNDA: true
    } as FormValues });
    submissions.push({ id: "sub-4", createdAt: new Date(now - 10000000).toISOString(), data: {
        profilePhoto: '/2.jpeg', fullName: "Nasir Hussain", phoneNumber: "8003334440", personalEmail: "nasir@matbook.com", dateOfBirth: "1987-07-15",
        address: "Building 10, HITEC City, Hyderabad, 500081", jobTitle: "Software Engineer", department: "IT", startDate: "2020-03-01",
        reportingManager: "Board", aadhaarNumber: "678901234567", panNumber: "MNOPQ3456R", accountHolderName: "Nasir Hussain",
        bankName: "State Bank of India", accountNumber: 100200300400500, ifscCode: "SBIN0000004", ecName: "Fahima Hussain",
        ecRelation: "Wife", ecPhoneNumber: "8003334441", acceptPolicies: true, acceptCodeOfConduct: true, acceptNDA: true
    } as FormValues });
    submissions.push({ id: "sub-5", createdAt: new Date(now - 5000000).toISOString(), data: {
        profilePhoto: '/3.jpg', fullName: "Shashwat Bansal", phoneNumber: "7005556660", personalEmail: "shashwat@matbook.com", dateOfBirth: "1992-03-05",
        address: "Sector 18, Chandigarh, 160018", jobTitle: "HR Specialist", department: "HR", startDate: "2021-08-10",
        reportingManager: "Harsh Badera", aadhaarNumber: "345678901234", panNumber: "STUVW7890X", accountHolderName: "Shashwat Bansal",
        bankName: "Kotak Mahindra Bank", accountNumber: 200400600800100, ifscCode: "KOTK0000005", ecName: "Pooja Bansal",
        ecRelation: "Sister", ecPhoneNumber: "7005556661", acceptPolicies: true, acceptCodeOfConduct: true, acceptNDA: false
    } as FormValues });
}
