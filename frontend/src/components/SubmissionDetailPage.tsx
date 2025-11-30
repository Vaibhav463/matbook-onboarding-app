import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, AlertTriangle, ArrowLeft, Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import type { Submission } from './SharedTypes';
import { getSubmissionById } from '../utils/SubmissionModel';

const formatKey = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

const getDisplayGroups = (data: Submission['data']): Record<string, [string, any][]> => {
    const personalFields = ['fullName', 'phoneNumber', 'personalEmail', 'dateOfBirth', 'address', 'ecName', 'ecRelation', 'ecPhoneNumber', 'profilePhoto'];
    const jobFields = ['jobTitle', 'department', 'startDate', 'reportingManager'];
    const financialFields = ['aadhaarNumber', 'panNumber', 'accountHolderName', 'bankName', 'accountNumber', 'ifscCode'];
    const complianceFields = ['acceptPolicies', 'acceptCodeOfConduct', 'acceptNDA'];

    const groupedData: Record<string, [string, any][]> = {
        'Personal & Contact Details': [],
        'Employment Details': [],
        'Financial & Identity Details': [],
        'Compliance & Policies': []
    };

    Object.entries(data || {}).forEach(([key, value]) => {
        if (key.endsWith('Heading')) return;
        if (personalFields.includes(key)) {
            groupedData['Personal & Contact Details'].push([key, value]);
        } else if (jobFields.includes(key)) {
            groupedData['Employment Details'].push([key, value]);
        } else if (financialFields.includes(key)) {
            groupedData['Financial & Identity Details'].push([key, value]);
        } else if (complianceFields.includes(key)) {
            groupedData['Compliance & Policies'].push([key, value]);
        }
    });

    return groupedData;
};

const DataRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="flex border-b border-gray-100 last:border-b-0 pb-3 pt-3">
        <span className="w-2/5 font-medium text-gray-700">{label}:</span>
        <span className="w-3/5 text-gray-900 break-words">{value}</span>
    </div>
);

export default function SubmissionDetailPage(): React.ReactElement {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState(false);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const { data: submission, isLoading, error } = useQuery<Submission>({
        queryKey: ['submission', id],
        queryFn: () => getSubmissionById(id!),
        enabled: !!id,
    });

    const groupedSubmissionData = useMemo(() => {
        if (!submission) return {};
        // Explicitly cast to the Record type expected by Object.entries later
        return getDisplayGroups(submission.data);
    }, [submission]);

    const profilePhotoValue = submission?.data?.profilePhoto;
    const isPhotoProvided = !!profilePhotoValue && !(profilePhotoValue instanceof File && profilePhotoValue.size === 0);

    const photoImageUrl = useMemo(() => {
        if (!isPhotoProvided) return null;
        if (profilePhotoValue instanceof File) return URL.createObjectURL(profilePhotoValue);
        if (typeof profilePhotoValue === 'string' && profilePhotoValue.length > 0) return profilePhotoValue;
        return null;
    }, [profilePhotoValue, isPhotoProvided]);

    useEffect(() => {
        return () => {
            if (profilePhotoValue instanceof File && photoImageUrl) {
                try {
                    URL.revokeObjectURL(photoImageUrl);
                } catch {}
            }
        };
    }, [photoImageUrl, profilePhotoValue]);

    const handleDownloadPDF = async () => {
        if (!submission) return;
        setIsDownloading(true);
        const element = contentRef.current;
        if (!element) {
            alert('Error: The submission content element could not be found for PDF generation.');
            setIsDownloading(false);
            return;
        }
        const nameVal = submission.data?.fullName;
        const safeName = typeof nameVal === 'string' && nameVal.trim().length > 0 ? nameVal : 'submission';
        const filename = `${safeName.replace(/\s/g, '_')}_${String(submission.id).slice(0, 4)}_details.pdf`;
        try {
            const options: any = {
                margin: 10,
                filename,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 3,
                    logging: true,
                    dpi: 192,
                    letterRendering: true,
                    backgroundColor: '#ffffff',
                    foreignObjectRendering: false,
                    removeContainer: true,
                    ignoreElements: (el: Element) => el.tagName === 'LINK' || el.tagName === 'STYLE' || el.tagName === 'SVG' || el.tagName === 'svg',
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };
            await html2pdf().set(options).from(element).output('save', { filename });
        } catch (e) {
            alert('PDF download failed. See console for details.');
            console.error('PDF Download Error:', e);
        } finally {
            setIsDownloading(false);
        }
    };

    if (isLoading) {
        return <div className="text-center p-20 text-xl text-blue-500"><Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading submission details...</div>;
    }

    if (error || !submission) {
        return <div className="text-center p-20 text-xl text-red-500"><AlertTriangle className="w-6 h-6 inline mr-2" /> Submission not found or error occurred: {String((error as Error | null)?.message || 'Unknown error')}</div>;
    }

    const createdAtString = (() => {
        try {
            return new Date(submission.createdAt as any).toLocaleString();
        } catch {
            return String(submission.createdAt || '');
        }
    })();

    return (
        <div className="min-h-screen bg-gray-50 pb-10" style={{ backgroundColor: '#FFFFFF', backgroundImage: 'none', background: 'none' }}>
            <div className="mt-8 max-w-4xl mx-auto p-4 sm:p-0">
                <header className="mb-8 pb-6 border-b border-gray-300 flex justify-between items-center bg-white p-4 rounded-t-3xl shadow-lg">
                    <div>
                        <h2 className="text-4xl font-extrabold mb-2 text-gray-900">Submission Details</h2>
                        <p className="text-gray-500">
                            <strong>{String(submission.data?.fullName || submission.id)}</strong> | Submitted: {createdAtString}
                        </p>
                    </div>
                    <div className="flex space-x-4">
                        <button onClick={handleDownloadPDF} disabled={isDownloading} className="flex items-center text-red-500 border border-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition duration-150 disabled:opacity-50">
                            {isDownloading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
                            {isDownloading ? 'Preparing PDF...' : 'Download Data (.pdf)'}
                        </button>
                        <button onClick={() => navigate('/submissions')} className="flex items-center text-blue-500 hover:text-blue-700 transition duration-150">
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            Back to List
                        </button>
                    </div>
                </header>

                <div id="submission-details-content" ref={contentRef} className="p-8 sm:p-12 border rounded-b-3xl bg-white shadow-xl" style={{ backgroundColor: '#FFFFFF' }}>
                    <div className="flex justify-between items-start mb-10 pb-4 border-b-4 border-blue-500">
                        <div>
                            <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Submission Report</h1>
                            {/* Explicit String() cast here is one of the final fixes for strict TS environments */}
                            <p className="text-lg text-gray-600">{String(submission.data?.fullName || 'No Name')}</p>
                            <p className="text-sm text-gray-500 mt-1">Submitted on: {createdAtString} | ID: {String(submission.id)}</p>
                        </div>

                        {isPhotoProvided && photoImageUrl && (
                            <div className="flex flex-col items-center">
                                <p className="text-sm font-semibold text-gray-700 mb-2">Profile Photo</p>
                                <img src={photoImageUrl} alt="Profile Photo" className="w-28 h-28 object-cover rounded-full border-4 border-blue-200 shadow-md" onLoad={(e) => { if (profilePhotoValue instanceof File) { try { URL.revokeObjectURL((e.currentTarget as HTMLImageElement).src); } catch {} } }} />
                            </div>
                        )}
                    </div>

                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Form Data Fields Overview</h2>

                    {Object.entries(groupedSubmissionData).map(([groupTitle, fields]) => {
                        // Cast fields to the correct tuple array type for safety
                        const typedFields = fields as [string, any][];

                        if (!typedFields || typedFields.length === 0) return null;
                        return (
                            <div key={groupTitle} className="mb-8 p-6 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
                                <h3 className="text-xl font-semibold text-blue-700 mb-4 pb-2 border-b border-blue-100">{groupTitle}</h3>
                                <div className="space-y-1">
                                    {typedFields.map(([key, value]) => {
                                        // This variable MUST be initialized to a valid ReactNode
                                        let displayValue: React.ReactNode = <span className="text-gray-500 italic">Not Provided</span>;
                                        
                                        // Type Narrowing and conversion logic
                                        if (value instanceof File) {
                                            // Converted File object to a string ReactNode
                                            displayValue = <span className="text-gray-700">[File Uploaded: {value.name}]</span>;
                                        } else if (Array.isArray(value)) {
                                            // Converted Array to a string or React element
                                            displayValue = value.length > 0 ? value.join(', ') : <span className="text-gray-500 italic">Not Selected</span>;
                                        } else if (value === true) {
                                            // Converted boolean to a React element
                                            displayValue = <span className="text-green-600 font-bold">Yes (Accepted)</span>;
                                        } else if (value === false) {
                                            // Converted boolean to a React element
                                            displayValue = <span className="text-red-600 font-bold">No (Rejected)</span>;
                                        } else if (value === null || value === undefined || value === '') {
                                            // Handled null/undefined/empty string.
                                        } else {
                                            // Fallback: Convert any remaining type (number, string) safely to string ReactNode
                                            displayValue = String(value);
                                        }
                                        
                                        // Special display logic for profilePhoto
                                        if (key === 'profilePhoto') {
                                            if (value instanceof File || (typeof value === 'string' && value.length > 0)) {
                                                displayValue = <span className="text-blue-600 font-medium">Image Path Available (Displayed Above)</span>;
                                            } else {
                                                displayValue = <span className="text-gray-500 italic">Not Provided</span>;
                                            }
                                        }

                                        return <DataRow key={key} label={formatKey(key)} value={displayValue} />;
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <footer className="mt-12 pt-4 border-t border-gray-300 text-center">
                        <p className="text-xs text-gray-500">This report is an official snapshot of the data submitted by {String(submission.data?.fullName || 'the user')} and is generated automatically.</p>
                    </footer>
                </div>
            </div>
        </div>
    );
}