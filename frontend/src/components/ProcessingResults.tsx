
import React from 'react';
import ResultCard from './ResultCard';

interface ProcessingResult {
  classification?: {
    format: string;
    intent: string;
    tone?: string;
    urgency?: string;
    confidence?: number;
    file_size?: number;
    processing_time?: number;
    language?: string;
    document_type?: string;
  };
  processing_result?: {
    sender?: string;
    subject?: string;
    urgency?: string;
    tone?: string;
    body?: string;
    text?: string;
    action?: string;
    issue?: string;
    [key: string]: any;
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
  action_router_result?: {
    status: string;
    endpoint: string;
    response: any;
  };
  full_trace?: string[] | Record<string, any>;
}

interface ProcessingResultsProps {
  result: ProcessingResult;
}

const ProcessingResults: React.FC<ProcessingResultsProps> = ({ result }) => {
  const formatValue = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatProcessingTime = (ms?: number): string => {
    if (!ms) return 'Unknown';
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getUrgencyColor = (urgency?: string): string => {
    switch (urgency?.toLowerCase()) {
      case 'high':
      case 'urgent':
        return 'text-red-800 bg-red-100';
      case 'medium':
      case 'moderate':
        return 'text-orange-800 bg-orange-100';
      case 'low':
        return 'text-green-800 bg-green-100';
      default:
        return 'text-blue-800 bg-blue-100';
    }
  };

  const getToneColor = (tone?: string): string => {
    switch (tone?.toLowerCase()) {
      case 'positive':
      case 'friendly':
        return 'text-green-800 bg-green-100';
      case 'negative':
      case 'angry':
      case 'escalation':
        return 'text-red-800 bg-red-100';
      case 'neutral':
        return 'text-gray-800 bg-gray-100';
      case 'formal':
        return 'text-blue-800 bg-blue-100';
      default:
        return 'text-purple-800 bg-purple-100';
    }
  };

  // Merge data from classification and processing_result
  const mergedData = {
    format: result.classification?.format,
    intent: result.classification?.intent,
    tone: result.classification?.tone || result.processing_result?.tone,
    urgency: result.classification?.urgency || result.processing_result?.urgency,
    confidence: result.classification?.confidence,
    file_size: result.classification?.file_size,
    processing_time: result.classification?.processing_time,
    language: result.classification?.language,
    document_type: result.classification?.document_type,
    sender: result.processing_result?.sender,
    subject: result.processing_result?.subject,
    action: result.processing_result?.action,
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">
        Processing Results
      </h2>

      {/* Enhanced Classification Results */}
      {result.classification && (
        <ResultCard
          title="Document Classification & Analysis"
          icon="📋"
          headerColor="bg-gradient-to-r from-blue-500 to-blue-600"
        >
          <div className="space-y-6">
            {/* Primary Classification */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Format</h4>
                <p className="text-blue-800 font-medium">{mergedData.format}</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">Intent</h4>
                <p className="text-blue-800 font-medium">{mergedData.intent}</p>
              </div>
            </div>

            {/* Enhanced Details Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {mergedData.tone && (
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm">Tone</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getToneColor(mergedData.tone)}`}>
                    {mergedData.tone}
                  </span>
                </div>
              )}

              {mergedData.urgency && (
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm">Urgency</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(mergedData.urgency)}`}>
                    {mergedData.urgency}
                  </span>
                </div>
              )}

              {mergedData.file_size && (
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm">File Size</h4>
                  <p className="text-gray-800 font-medium">{formatFileSize(mergedData.file_size)}</p>
                </div>
              )}

              {mergedData.processing_time && (
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm">Processing Time</h4>
                  <p className="text-gray-800 font-medium">{formatProcessingTime(mergedData.processing_time)}</p>
                </div>
              )}

              {mergedData.action && (
                <div className="bg-white p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-gray-700 mb-2 text-sm">Action</h4>
                  <span className="px-3 py-1 rounded-full text-sm font-medium text-purple-800 bg-purple-100">
                    {mergedData.action}
                  </span>
                </div>
              )}
            </div>

            {/* Additional Details */}
            {(mergedData.language || mergedData.document_type || mergedData.confidence || mergedData.sender || mergedData.subject) && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mergedData.language && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2 text-sm">Language</h4>
                    <p className="text-blue-800">{mergedData.language}</p>
                  </div>
                )}

                {mergedData.document_type && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2 text-sm">Document Type</h4>
                    <p className="text-blue-800">{mergedData.document_type}</p>
                  </div>
                )}

                {mergedData.confidence && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2 text-sm">Confidence</h4>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-blue-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${mergedData.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-blue-800 font-medium text-sm">
                        {(mergedData.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}

                {mergedData.sender && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2 text-sm">Sender</h4>
                    <p className="text-blue-800 text-sm">{mergedData.sender}</p>
                  </div>
                )}

                {mergedData.subject && (
                  <div className="bg-blue-50 p-4 rounded-lg md:col-span-2">
                    <h4 className="font-semibold text-blue-900 mb-2 text-sm">Subject</h4>
                    <p className="text-blue-800 text-sm">{mergedData.subject}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </ResultCard>
      )}

      {/* Agent Processing Results */}
      {(result.agent_processing || result.processing_result) && (
        <ResultCard
          title="Agent Processing Results"
          icon="🤖"
          headerColor="bg-gradient-to-r from-green-500 to-green-600"
        >
          <div className="space-y-4">
            {result.processing_result && Object.keys(result.processing_result).length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-3">Extracted Fields</h4>
                <div className="space-y-2">
                  {Object.entries(result.processing_result).map(([key, value]) => (
                    <div key={key} className="flex flex-col sm:flex-row sm:items-start gap-2">
                      <span className="font-medium text-green-800 min-w-0 sm:min-w-[120px]">
                        {key}:
                      </span>
                      <pre className="text-green-700 text-sm bg-white p-2 rounded border flex-1 overflow-x-auto">
                        {formatValue(value)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.agent_processing?.fields && Object.keys(result.agent_processing.fields).length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-3">Additional Agent Fields</h4>
                <div className="space-y-2">
                  {Object.entries(result.agent_processing.fields).map(([key, value]) => (
                    <div key={key} className="flex flex-col sm:flex-row sm:items-start gap-2">
                      <span className="font-medium text-green-800 min-w-0 sm:min-w-[120px]">
                        {key}:
                      </span>
                      <pre className="text-green-700 text-sm bg-white p-2 rounded border flex-1 overflow-x-auto">
                        {formatValue(value)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.agent_processing?.flags && result.agent_processing.flags.length > 0 && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-3">Flags</h4>
                <ul className="space-y-1">
                  {result.agent_processing.flags.map((flag, index) => (
                    <li key={index} className="text-yellow-800 flex items-center gap-2">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.agent_processing?.anomalies && result.agent_processing.anomalies.length > 0 && (
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-900 mb-3">Anomalies</h4>
                <ul className="space-y-1">
                  {result.agent_processing.anomalies.map((anomaly, index) => (
                    <li key={index} className="text-red-800 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      {anomaly}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ResultCard>
      )}

      {/* Action Router Results */}
      {(result.action_router || result.action_router_result) && (
        <ResultCard
          title="Action Router Result"
          icon="🔀"
          headerColor="bg-gradient-to-r from-purple-500 to-purple-600"
        >
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Status</h4>
              <p className="text-purple-800">{result.action_router?.status || result.action_router_result?.status}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg md:col-span-2">
              <h4 className="font-semibold text-purple-900 mb-2">Endpoint</h4>
              <p className="text-purple-800 font-mono text-sm">{result.action_router?.endpoint || result.action_router_result?.endpoint}</p>
            </div>
          </div>
          
          {(result.action_router?.response || result.action_router_result?.response) && (
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-3">Response</h4>
              <pre className="text-purple-700 text-sm bg-white p-3 rounded border overflow-x-auto">
                {formatValue(result.action_router?.response || result.action_router_result?.response)}
              </pre>
            </div>
          )}
        </ResultCard>
      )}

      {/* Full Trace */}
      {result.full_trace && (
        <ResultCard
          title="Full Trace"
          icon="📋"
          headerColor="bg-gradient-to-r from-gray-600 to-gray-700"
        >
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {Array.isArray(result.full_trace) ? (
                result.full_trace.map((log, index) => (
                  <div key={index} className="text-sm text-gray-700 font-mono bg-white p-2 rounded border">
                    {log}
                  </div>
                ))
              ) : (
                <pre className="text-sm text-gray-700 font-mono bg-white p-3 rounded border overflow-x-auto">
                  {formatValue(result.full_trace)}
                </pre>
              )}
            </div>
          </div>
        </ResultCard>
      )}
    </div>
  );
};

export default ProcessingResults;
