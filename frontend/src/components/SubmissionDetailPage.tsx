import React, { useState, useRef, useMemo } from 'react'; 
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, AlertTriangle, ArrowLeft, Download, Edit } from 'lucide-react'; 
 
import html2pdf from 'html2pdf.js'; 
import type { Submission } from './SharedTypes'; 
import { getSubmissionById } from '../utils/SubmissionModel'; 

 
const formatKey = (key: string) => {
    return key
        .replace(/([A-Z])/g, ' $1') 
        .replace(/^./, str => str.toUpperCase()); 
};

 
const getDisplayGroups = (data: Submission['data']) => {
    const personalFields = ['fullName', 'phoneNumber', 'personalEmail', 'dateOfBirth', 'address', 'ecName', 'ecRelation', 'ecPhoneNumber'];
    const jobFields = ['jobTitle', 'department', 'startDate', 'reportingManager'];
    const financialFields = ['aadhaarNumber', 'panNumber', 'accountHolderName', 'bankName', 'accountNumber', 'ifscCode'];
    const complianceFields = ['acceptPolicies', 'acceptCodeOfConduct', 'acceptNDA'];

    const groupedData: Record<string, [string, any][]> = {
        'Personal & Contact Details': [],
        'Employment Details': [],
        'Financial & Identity Details': [],
        'Compliance & Policies': []
    };

    Object.entries(data).forEach(([key, value]) => {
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


 
const DataRow: React.FC<{ label: string, value: React.ReactNode }> = ({ label, value }) => (
    <div className="flex border-b border-gray-100 last:border-b-0 pb-3 pt-3">
        <span className="w-2/5 font-medium text-gray-700">
            {label}:
        </span>
        <span className="w-3/5 text-gray-900 break-words">
            {value}
        </span>
    </div>
);


export default function SubmissionDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState(false);
    
    
    const contentRef = useRef<HTMLDivElement>(null); 

    
    const { data: submission, isLoading, error } = useQuery<Submission>({
        queryKey: ['submission', id],
        queryFn: () => getSubmissionById(id!), 
        enabled: !!id,
    });

    
    const groupedSubmissionData = useMemo(() => {
        if (!submission) return {};
        return getDisplayGroups(submission.data);
    }, [submission]);


    const handleDownloadPDF = async () => {
        if (!submission) return;

        setIsDownloading(true);

        const element = contentRef.current;
        
        if (!element) {
            alert("Error: The submission content element could not be found for PDF generation.");
            setIsDownloading(false);
            return;
        }

        const name = submission.data.fullName || 'submission';
        const filename = `${name.replace(/\s/g, '_')}_${submission.id.slice(0, 4)}_details.pdf`;

        try {
            
            
            const options: any = {
                margin: 10,
                filename: filename,
                image: { type: 'jpeg', quality: 0.98 }, 
                html2canvas: { 
                    scale: 3, 
                    logging: true, 
                    dpi: 192, 
                    letterRendering: true,
                    backgroundColor: '#ffffff',
                    foreignObjectRendering: false, 
                    removeContainer: true,
                    
                    ignoreElements: (element: Element) => {
                        return element.tagName === 'LINK' || element.tagName === 'STYLE' || element.tagName === 'SVG' || element.tagName === 'svg';
                    },
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            await html2pdf()
                .set(options)
                .from(element)
                .output('save', { filename: filename }); 

        } catch (e) {
            alert("PDF download failed. See console for details.");
            console.error("PDF Download Error:", e);
        } finally {
            setIsDownloading(false);
        }
    };
    
    
    const handleModify = () => {
        if (!submission) return;
        
        
        navigate('/', { 
            state: { 
                submissionToEdit: submission 
            } 
        });
    };


    if (isLoading) {
        return <div className="text-center p-20 text-xl text-blue-500"><Loader2 className="w-6 h-6 animate-spin inline mr-2" /> Loading submission details...</div>;
    }

    if (error || !submission) {
        return <div className="text-center p-20 text-xl text-red-500"><AlertTriangle className="w-6 h-6 inline mr-2" /> Submission not found or error occurred: {error?.message || 'Unknown error'}</div>;
    }

    
    const profilePhotoValue = submission.data.profilePhoto;
    const isPhotoProvided = !!profilePhotoValue && !(profilePhotoValue instanceof File && !profilePhotoValue.size);
    
    // FIX START: Correctly handle string paths from the mock API.
    const photoImageUrl = isPhotoProvided 
        ? (profilePhotoValue instanceof File 
            ? URL.createObjectURL(profilePhotoValue) // Handle File object (for live previews)
            : (typeof profilePhotoValue === 'string' ? profilePhotoValue : null) // Handle string path (for API data)
          ) 
        : null;
    // FIX END


    return (
        <div 
            className="min-h-screen bg-gray-50 pb-10"
            style={{ backgroundColor: '#FFFFFF', backgroundImage: 'none', background: 'none' }} 
        >
            <div className="mt-8 max-w-4xl mx-auto p-4 sm:p-0">
                
                
                
                <header className="mb-8 pb-6 border-b border-gray-300 flex justify-between items-center bg-white p-4 rounded-t-3xl shadow-lg">
                    <div>
                        <h2 className="text-4xl font-extrabold mb-2 text-gray-900">
                            Submission Details
                        </h2>
                        <p className="text-gray-500">
                            <strong>{submission.data.fullName || submission.id}</strong> | Submitted: {new Date(submission.createdAt).toLocaleString()}
                        </p>
                    </div>
                    <div className="flex space-x-4">
                        
                        
                        
                        <button 
                            onClick={handleDownloadPDF}
                            disabled={isDownloading}
                            className="flex items-center text-red-500 border border-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition duration-150 disabled:opacity-50"
                        >
                            {isDownloading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
                            {isDownloading ? 'Preparing PDF...' : 'Download Data (.pdf)'}
                        </button>
                        
                        <button 
                            onClick={() => navigate("/submissions")}
                            className="flex items-center text-blue-500 hover:text-blue-700 transition duration-150"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            Back to List
                        </button>
                    </div>
                </header>

                
                <div 
                    id="submission-details-content" 
                    ref={contentRef} 
                    className="p-8 sm:p-12 border rounded-b-3xl bg-white shadow-xl"
                    style={{ backgroundColor: '#FFFFFF' }}
                > 
                    
                    
                    <div className="flex justify-between items-start mb-10 pb-4 border-b-4 border-blue-500">
                        <div>
                            <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
                                Submission Report
                            </h1>
                            <p className="text-lg text-gray-600">
                                {submission.data.fullName || 'No Name'}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                Submitted on: {new Date(submission.createdAt).toLocaleString()} | ID: {submission.id}
                            </p>
                        </div>
                        
                        {isPhotoProvided && photoImageUrl && (
                            <div className="flex flex-col items-center">
                                <p className="text-sm font-semibold text-gray-700 mb-2">Profile Photo</p>
                                <img 
                                    src={photoImageUrl} 
                                    alt="Profile Photo" 
                                    className="w-28 h-28 object-cover rounded-full border-4 border-blue-200 shadow-md"
                                    onLoad={(e) => { if (profilePhotoValue instanceof File) URL.revokeObjectURL(e.currentTarget.src); }}
                                />
                            </div>
                        )}
                    </div>
                    
                    
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Form Data Fields Overview</h2>

                    {Object.entries(groupedSubmissionData).map(([groupTitle, fields]) => {
                        if (fields.length === 0) return null;
                        return (
                            <div key={groupTitle} className="mb-8 p-6 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
                                <h3 className="text-xl font-semibold text-blue-700 mb-4 pb-2 border-b border-blue-100">
                                    {groupTitle}
                                </h3>
                                
                                <div className="space-y-1">
                                    {fields.map(([key, value]) => {
                                        let displayValue: React.ReactNode; 

                                        if (value instanceof File) {
                                            displayValue = `[File Uploaded: ${value.name}]`;
                                        } else if (Array.isArray(value)) {
                                            displayValue = value.length > 0 ? value.join(', ') : <span className="text-gray-500 italic">Not Selected</span>;
                                        } else if (value === true) {
                                            displayValue = <span className="text-green-600 font-bold">Yes (Accepted)</span>;
                                        } else if (value === false) {
                                            displayValue = <span className="text-red-600 font-bold">No (Rejected)</span>;
                                        } else if (value === null || value === undefined || value === "") {
                                            displayValue = <span className="text-gray-500 italic">Not Provided</span>;
                                        } else {
                                            displayValue = String(value);
                                        }
                                        
                                        if (key === 'profilePhoto') {
                                            if (typeof value === 'string') {
                                                // The image is already handled in the header if photoImageUrl is set,
                                                // but for the data row, we show a link/label.
                                                displayValue = <span className="text-blue-600 font-medium">Image Path Available (Displayed Above)</span>;
                                            } else {
                                                displayValue = <span className="text-gray-500 italic">Not Provided</span>;
                                            }
                                        }


                                        if (typeof displayValue === 'object' && React.isValidElement(displayValue) && (displayValue as any).props.children === 'Not Provided') {
                                            return <DataRow key={key} label={formatKey(key)} value={displayValue} />;
                                        }

                                        return <DataRow key={key} label={formatKey(key)} value={displayValue} />;
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <footer className="mt-12 pt-4 border-t border-gray-300 text-center">
                        <p className="text-xs text-gray-500">
                            This report is an official snapshot of the data submitted by {submission.data.fullName || 'the user'} and is generated automatically.
                        </p>
                    </footer>

                </div>
            </div>
        </div>
    );
}