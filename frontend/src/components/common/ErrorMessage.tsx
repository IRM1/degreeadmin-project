// src/components/common/ErrorMessage.tsx
import React from "react";
import "./ErrorMessage.css";

interface ErrorMessageProps {
  error: string | null;
  onRetry?: () => void;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  error,
  onRetry,
  className = "",
}) => {
  if (!error) return null;

  return (
    <div className={`error-message ${className}`}>
      <div className="error-content">
        <div className="error-icon">⚠️</div>
        <div className="error-text">
          <p>{error}</p>
        </div>
        {onRetry && (
          <button
            className="btn btn-sm btn-outline retry-button"
            onClick={onRetry}
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
