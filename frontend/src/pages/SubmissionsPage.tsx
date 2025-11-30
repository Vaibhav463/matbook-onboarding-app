import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertTriangle, ArrowLeft, Eye, Search, ChevronsUpDown, ArrowUp, ArrowDown, Download, Trash2 } from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';
import { getSubmissions, exportSubmissions, deleteSubmission } from '../utils/SubmissionModel'; 
// NOTE: We need to import Submission and a type for the response data
import type { Submission } from '../components/SharedTypes'; 

// Define the expected Paginated Response type for useQuery
type PaginatedResponse = {
    submissions: Submission[];
    totalSubmissions: number;
};

const SORTABLE_FIELDS = [
    { id: 'fullName', label: 'Full Name' },
    { id: 'jobTitle', label: 'Job Title' },
    { id: 'department', label: 'Department' },
    { id: 'createdAt', label: 'Submission Date' }, 
];

const extractDisplayData = (data: Record<string, any>) => {
    return {
        fullName: data.fullName || 'N/A',
        jobTitle: data.jobTitle || 'N/A',
        department: data.department || 'N/A',
    };
};

export default function SubmissionsPage() {
    const navigate = useNavigate();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [isExporting, setIsExporting] = useState(false);

    
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // FIX 1: Replaced keepPreviousData with placeholderData for TanStack Query v5 compatibility
    const { data: response, isLoading, error, refetch } = useQuery<PaginatedResponse, Error>({
        queryKey: ['submissions', page, sortBy, sortOrder, debouncedSearchTerm], 
        queryFn: async () => {
            const result = await getSubmissions(page, 10, sortBy, sortOrder, debouncedSearchTerm); 
            return result;
        },
        placeholderData: (previousData) => previousData, // Use placeholderData instead of keepPreviousData
    });

    const handleSortChange = (fieldId: string) => {
        if (fieldId === sortBy) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(fieldId);
            setSortOrder('asc');
        }
        setPage(1);
    };

    
    const handleDelete = async (id: string, fullName: string) => {
        if (window.confirm(`Are you sure you want to permanently delete the submission for ${fullName} (ID: ${id})? This action cannot be undone.`)) {
            try {
                await deleteSubmission(id);
                alert(`Submission for ${fullName} deleted successfully.`);
                refetch();
            } catch (e) {
                alert(`Failed to delete submission for ${fullName}. See console.`);
                console.error("Delete Error:", e);
            }
        }
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const dataUri = await exportSubmissions('full_data_excel'); 
            
            const link = document.createElement('a');
            link.href = dataUri;
            
            link.setAttribute('download', 'all_submissions_full_details.csv'); 
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (e) {
            alert("Export failed. Please ensure the 'exportSubmissions' utility is fetching all submission data fields.");
            console.error(e);
        } finally {
            setIsExporting(false);
        }
    };

    if (isLoading) {
        return <div className="text-center p-20 text-xl text-blue-600"><Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading submissions...</div>;
    }

    // FIX: TypeScript error handling for 'error' object
    if (error) {
        // Ensure error is treated as a standard Error object or check for custom properties if necessary
        return <div className="text-center p-20 text-xl text-red-600"><AlertTriangle className="w-6 h-6 inline mr-2" /> Error fetching submissions: {(error as Error).message}</div>;
    }

    const submissionList = response?.submissions || [];
    const totalPages = Math.ceil((response?.totalSubmissions || 0) / 10);
    const handleViewDetails = (id: string) => navigate(`/submissions/${id}`); 

    const getSortIcon = (fieldId: string) => {
        if (fieldId !== sortBy) return <ChevronsUpDown className="w-3 h-3 text-gray-400" />;
        return sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
    };


    return (
        <div className="min-h-screen bg-gray-100 pb-10">
            <div className="mt-8 max-w-6xl mx-auto p-4 sm:p-0">
                <div className="p-6 sm:p-10 border rounded-3xl bg-white shadow-2xl">
                    <header className="mb-8 pb-6 border-b border-gray-200 flex justify-between items-center">
                        <div>
                            <h2 className="text-4xl font-extrabold mb-2 text-gray-900">
                                All Submissions ({response?.totalSubmissions || 0})
                            </h2>
                            <p className="text-gray-500">Search, sort, and review historical form entries.</p>
                        </div>
                        <div className="flex space-x-4">
                            <button 
                                onClick={handleExport}
                                disabled={isExporting}
                                className="flex items-center text-green-600 border border-green-600 px-3 py-2 rounded-lg hover:bg-green-50 transition duration-150 disabled:opacity-50"
                            >
                                {isExporting ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
                                {isExporting ? 'Exporting...' : 'Export to Excel (Full Data)'}
                            </button>
                            <button 
                                onClick={() => navigate("/")}
                                className="flex items-center text-blue-600 hover:text-blue-800 transition duration-150"
                            >
                                <ArrowLeft className="w-4 h-4 mr-1" />
                                Back to Form
                            </button>
                        </div>
                    </header>

                    
                    <div className="flex justify-between items-center mb-6 space-x-4">
                        <div className="relative flex-grow max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {submissionList.length > 0 ? (
                        <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sr No.</th>
                                        
                                        {SORTABLE_FIELDS.map(field => (
                                            <th 
                                                key={field.id}
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition duration-100"
                                                onClick={() => handleSortChange(field.id)}
                                            >
                                                <div className="flex items-center">
                                                    {field.label}
                                                    <span className="ml-1 text-blue-600">
                                                        {getSortIcon(field.id)}
                                                    </span>
                                                </div>
                                            </th>
                                        ))}
                                        
                                        <th className="relative px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {/* FIX 2: Explicitly typed 'sub' and 'index' to remove TS7006 error */}
                                    {submissionList.map((sub: Submission, index: number) => { 
                                        const displayData = extractDisplayData(sub.data);
                                        const submissionDate = new Date(sub.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'short', day: 'numeric'
                                        });

                                        return (
                                            <tr key={sub.id} className="hover:bg-blue-50/50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{index + 1 + (page - 1) * 10}</td>
                                                
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{displayData.fullName}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{displayData.jobTitle}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{displayData.department}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{submissionDate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end space-x-2">
                                                        <button
                                                            onClick={() => handleViewDetails(sub.id)}
                                                            title="View/Modify Details"
                                                            className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-100 transition"
                                                        >
                                                            <Eye className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(sub.id, displayData.fullName)}
                                                            title="Delete Submission"
                                                            className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100 transition"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-center p-10 text-gray-500">No submissions found matching your criteria.</p>
                    )}
                    
                    
                    {totalPages > 1 && (
                        <div className="flex justify-between items-center mt-6">
                            <button
                                onClick={() => setPage(p => Math.max(p - 1, 1))}
                                disabled={page === 1}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-gray-700">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                                disabled={page === totalPages}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}