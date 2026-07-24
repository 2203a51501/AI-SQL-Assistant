import React, { useState, useEffect } from 'react';
import { Copy, Check, Info, FileCode, AlertCircle, RefreshCw } from 'lucide-react';
import { highlightSQL } from '../utils/sqlHighlighter';

export default function SQLOutput({ sql, explanation, error, dialect, onRegenerate }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = () => {
    if (!sql) return;
    navigator.clipboard.writeText(sql);
    setCopied(true);
  };

  if (error) {
    return (
      <div className="sql-output-card error-card glass-panel float-2">
        <div className="error-header">
          <AlertCircle className="icon-error animate-pulse" size={20} />
          <h3>Generation Failed</h3>
        </div>
        <div className="error-body">
          <p>{error.message || 'An unexpected error occurred. Please check your API settings and connectivity.'}</p>
          <button className="btn-secondary hover-lift" onClick={onRegenerate} style={{ marginTop: '12px' }}>
            <RefreshCw size={14} className="icon-spin-once" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  if (!sql) {
    return (
      <div className="sql-output-card empty-card glass-panel float-2">
        <div className="empty-output-state">
          <FileCode size={40} className="icon-muted" />
          <h3>Waiting for instructions</h3>
          <p>Describe your database request above, and your optimized SQL query will appear here weightlessly.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sql-output-card glass-panel float-2">
      <div className="card-header-inner">
        <div className="card-title-group">
          <FileCode size={18} className="icon-cyan" />
          <h2>Generated SQL Output</h2>
          <span className="dialect-badge">{dialect}</span>
        </div>
        <button
          className={`btn-copy hover-lift ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          disabled={!sql}
          title="Copy SQL to Clipboard"
          aria-label="Copy SQL to clipboard"
        >
          {copied ? (
            <>
              <Check size={14} className="icon-success" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy SQL</span>
            </>
          )}
        </button>
      </div>

      <div className="sql-code-block-wrapper">
        <pre className="sql-code-pre">
          <code 
            className="sql-code"
            dangerouslySetInnerHTML={{ __html: highlightSQL(sql) }}
          />
        </pre>
      </div>

      {explanation && (
        <div className="sql-explanation-section">
          <div className="explanation-header">
            <Info size={16} className="icon-purple" />
            <h3>Execution Logic</h3>
          </div>
          <div className="explanation-body">
            {explanation.split('\n').map((line, idx) => {
              // Custom list rendering for bullet points (handles markdown formatting like * or 1. or `code`)
              const isBullet = line.trim().startsWith('*') || line.trim().startsWith('-') || /^\d+\./.test(line.trim());
              const cleanedLine = line.replace(/^[\s*-]+|^\d+\.\s*/, '');
              
              // Render inline code tags in explanation
              const renderLineWithCode = (text) => {
                const parts = text.split(/`([^`]+)`/g);
                return parts.map((part, i) => 
                  i % 2 === 1 ? <code key={i} className="inline-code">{part}</code> : part
                );
              };

              if (isBullet && cleanedLine.trim() !== '') {
                return (
                  <div key={idx} className="explanation-bullet">
                    <span className="bullet-dot"></span>
                    <p>{renderLineWithCode(cleanedLine)}</p>
                  </div>
                );
              }

              return cleanedLine.trim() !== '' ? (
                <p key={idx} className="explanation-paragraph">
                  {renderLineWithCode(cleanedLine)}
                </p>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
