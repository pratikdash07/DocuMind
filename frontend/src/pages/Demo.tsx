
import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import ProcessingResults from '../components/ProcessingResults';

interface ProcessingResult {
  classification?: {
    format: string;
    intent: string;
  };
  agent_processing?: {
    fields: Record<string, any>;
    flags: string[];
    anomalies: string[];
  };
  action_router?: {
    status: string;
    endpoint: string;
    response: any;
  };
  full_trace?: string[];
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Demo = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const acceptedTypes = ['.json', '.pdf', '.eml', '.txt'];
  const maxFileSize = 10 * 1024 * 1024; // 10MB

  const validateFile = (file: File): string | null => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `Please upload a valid file type: ${acceptedTypes.join(', ')}`;
    }
    if (file.size > maxFileSize) {
      return 'File size must be less than 10MB';
    }
    return null;
  };

  const processFile = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      console.log('Processing file:', file.name, 'Size:', file.size, 'bytes');
      
      const response = await fetch(`${API_URL}/process-file`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error occurred' }));
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Processing result:', data);
      setResult(data);
    } catch (err) {
      console.error('Processing error:', err);
      setError(err instanceof Error ? err.message : 'Failed to process file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetUpload = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header with Back Button */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Document Processing Demo
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Upload your files (Email, PDF, or JSON) and get detailed analysis including classification, 
              processing results, and routing information.
            </p>
          </div>
        </div>

        {/* Upload Section */}
        <FileUpload
          onFileProcess={processFile}
          loading={loading}
          error={error}
          onReset={resetUpload}
          result={result}
        />

        {/* Results Section */}
        {result && <ProcessingResults result={result} />}
      </div>
    </div>
  );
};

export default Demo;
