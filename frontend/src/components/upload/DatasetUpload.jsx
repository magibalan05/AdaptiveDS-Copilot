import React, { useState, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, File, X, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

const DatasetUpload = ({ onUploadComplete }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError(null);
    if (!selectedFile) return false;
    
    if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith('.csv')) {
      setError("Please upload a valid CSV file.");
      return false;
    }
    
    // Max 50MB for now
    if (selectedFile.size > 50 * 1024 * 1024) {
      setError("File size exceeds 50MB limit.");
      return false;
    }
    
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onUploadClick = () => {
    inputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      // Assuming FastAPI runs on 8000
      const response = await axios.post('http://localhost:8000/api/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setTimeout(() => {
        setIsUploading(false);
        if (onUploadComplete) {
          onUploadComplete(response.data);
        }
      }, 500); // small delay for animation
      
    } catch (err) {
      setIsUploading(false);
      setError(err.response?.data?.detail || "An error occurred during upload. Is the backend running?");
    }
  };

  return (
    <div className="w-full">
      {!file ? (
        <div 
          className={`relative flex flex-col items-center justify-center w-full p-12 border-2 border-dashed rounded-xl transition-all duration-200 ease-in-out ${
            dragActive 
              ? 'border-primary-500 bg-primary-50 scale-[1.02]' 
              : 'border-gray-300 bg-white hover:bg-gray-50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={onUploadClick}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".csv"
            onChange={handleChange}
          />
          
          <div className="flex flex-col items-center justify-center space-y-4 text-center cursor-pointer">
            <div className={`p-4 rounded-full ${dragActive ? 'bg-primary-100' : 'bg-gray-100'}`}>
              <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-primary-600' : 'text-gray-500'}`} />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-700">
                <span className="text-primary-600 hover:text-primary-500">Click to upload</span> or drag and drop
              </p>
              <p className="text-sm text-gray-500 mt-1">CSV (max 50MB)</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm transition-all duration-300">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-50 rounded-lg">
                <File className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 truncate max-w-xs">{file.name}</h4>
                <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>
            {!isUploading && (
              <button 
                onClick={removeFile}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md flex items-start text-sm">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={isUploading}
              className={`flex items-center justify-center px-6 py-2.5 rounded-lg text-sm font-medium text-white transition-all ${
                isUploading 
                  ? 'bg-primary-400 cursor-not-allowed' 
                  : 'bg-primary-600 hover:bg-primary-700 shadow-sm hover:shadow-md'
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Analyze Dataset
                </>
              )}
            </button>
          </div>
        </div>
      )}
      
      {error && !file && (
        <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md flex items-center text-sm max-w-max mx-auto">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}
    </div>
  );
};

export default DatasetUpload;
