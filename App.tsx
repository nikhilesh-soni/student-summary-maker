import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import SummaryDisplay from './components/SummaryDisplay';
import SpinnerIcon from './components/icons/SpinnerIcon';
import { generateStudentSummary } from './services/geminiService';

const App: React.FC = () => {
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [passportFile, setPassportFile] = useState<File | null>(null);
    const [academicDocs, setAcademicDocs] = useState<File[]>([]);
    const [summary, setSummary] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleGenerateSummary = useCallback(async () => {
        if (!cvFile && !passportFile && academicDocs.length === 0) {
            setError('Please upload at least one document.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSummary('');

        try {
            const result = await generateStudentSummary({ cvFile, passportFile, academicDocs });
            setSummary(result);
        } catch (e) {
            console.error(e);
            setError('Failed to generate summary. Please check the console for details.');
        } finally {
            setIsLoading(false);
        }
    }, [cvFile, passportFile, academicDocs]);

    const canGenerate = (cvFile || passportFile || academicDocs.length > 0) && !isLoading;

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
                        Nikhil's AI: Student Summary Maker
                    </h1>
                    <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
                        Upload any available documents to instantly generate a formatted summary.
                    </p>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Section */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <h2 className="text-2xl font-bold mb-6 border-b pb-3 border-gray-200 dark:border-gray-600">Upload Documents</h2>
                        <div className="space-y-6">
                            <FileUpload
                                id="cv-upload"
                                label="Upload Student CV (Optional)"
                                acceptedTypes=".pdf,.doc,.docx"
                                onFileSelect={(files) => setCvFile(files[0] || null)}
                            />
                            <FileUpload
                                id="passport-upload"
                                label="Upload Passport (Optional)"
                                acceptedTypes="image/jpeg,image/png,.pdf"
                                onFileSelect={(files) => setPassportFile(files[0] || null)}
                            />
                            <FileUpload
                                id="academic-docs-upload"
                                label="Upload Academic Documents (Optional)"
                                acceptedTypes="image/jpeg,image/png,.pdf,.doc,.docx"
                                onFileSelect={setAcademicDocs}
                                multiple
                            />
                        </div>
                        <div className="mt-8">
                            <button
                                onClick={handleGenerateSummary}
                                disabled={!canGenerate}
                                className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
                            >
                                {isLoading ? (
                                    <>
                                        <SpinnerIcon />
                                        Generating...
                                    </>
                                ) : (
                                    'Generate Summary'
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Output Section */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                        <h2 className="text-2xl font-bold mb-6 border-b pb-3 border-gray-200 dark:border-gray-600">Generated Summary</h2>
                        {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg">{error}</p>}
                        
                        <div className="mt-4">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center h-64">
                                    <SpinnerIcon />
                                    <p className="mt-4 text-gray-500 dark:text-gray-400">Extracting details... this may take a moment.</p>
                                </div>
                            ) : summary ? (
                                <SummaryDisplay summaryText={summary} />
                            ) : (
                                <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <p className="text-gray-500 dark:text-gray-400 text-center">Your summary will appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;