 
import { validateSubmission } from "../utils/validateSubmission";
import { readAll, writeAll } from "../utils/dataStore";
import { formSchema } from "../schema/formSchema";
import { Request, Response } from "express";

 
interface Submission {
    id: string;
    createdAt: string;
    data: Record<string, any>;
    [key: string]: any;
}

 

export const createSubmission = (req: Request, res: Response) => {
    const payload = req.body;
    const errors = validateSubmission(formSchema, payload);

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    
    const all = readAll() as Submission[]; 
    
    
    const newItem: Submission = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        data: payload,
        ...payload 
    };
    
    all.push(newItem);
    writeAll(all);

    return res.status(201).json({ success: true, id: newItem.id, createdAt: newItem.createdAt });
};

 

export const getSubmissions = (req: Request, res: Response) => {
    
    const page: number = Number(req.query.page) || 1;
    const limit: number = Number(req.query.limit) || 10;
    
    
    const sortBy: string = (req.query.sortBy as string) || 'createdAt';
    const sortOrder: 'asc' | 'desc' = (req.query.sortOrder as string)?.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    
    const startIndex: number = (page - 1) * limit;
    const endIndex: number = startIndex + limit;

    
    const allSubmissions: Submission[] = readAll() as Submission[];
    const totalItems: number = allSubmissions.length;

    
    const sortedSubmissions = [...allSubmissions].sort((a, b) => {
        
        const aValue = a[sortBy];
        const bValue = b[sortBy];
        
        
        if (aValue === undefined || aValue === null) return sortOrder === 'asc' ? 1 : -1;
        if (bValue === undefined || bValue === null) return sortOrder === 'asc' ? -1 : 1;
        
        
        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    
    const submissionsPage: Submission[] = sortedSubmissions.slice(startIndex, endIndex);
    
    const totalPages: number = Math.ceil(totalItems / limit);

    
    return res.status(200).json({ 
        success: true, 
        submissions: submissionsPage, 
        totalItems,
        totalPages,
        currentPage: page,
        limit,
        sortBy,
        sortOrder
    });
};