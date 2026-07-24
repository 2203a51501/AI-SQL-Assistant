import React from 'react';
import { History, Copy, ArrowRight, CornerDownLeft, Trash2 } from 'lucide-react';

export default function HistoryPanel({ history, onSelectHistoryItem, onClearHistory }) {
  const handleCopy = (sql, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(sql);
    // Simple alert or toast could go here, but copying is silent and direct
  };

  const getRelativeTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="history-panel glass-panel float-1">
      <div className="history-header">
        <div className="history-title">
          <History className="icon-purple" size={18} />
          <h3>Query History</h3>
        </div>
        {history.length > 0 && (
          <button className="btn-icon-danger" onClick={onClearHistory} title="Clear history" aria-label="Clear history">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="history-body">
        {history.map((item, index) => (
          <div
            key={item.id || index}
            className="history-item glass-panel-hover"
            onClick={() => onSelectHistoryItem(item)}
            title="Click to reload this query"
          >
            <div className="history-item-top">
              <span className="history-time">{getRelativeTime(item.timestamp)}</span>
              <button
                className="btn-icon-secondary-sm"
                onClick={(e) => handleCopy(item.sql, e)}
                title="Copy generated SQL"
                aria-label="Copy generated SQL"
              >
                <Copy size={12} />
              </button>
            </div>
            
            <p className="history-prompt">{item.prompt}</p>
            
            <div className="history-item-actions">
              <span className="history-provider-badge">
                {item.provider === 'mock' ? 'demo' : item.provider}
              </span>
              <div className="load-action-hint">
                <span>Reload</span>
                <CornerDownLeft size={12} className="icon-cyan" />
              </div>
            </div>
          </div>
        ))}

        {history.length === 0 && (
          <div className="empty-history-state">
            <History size={32} className="icon-muted" />
            <p>Your history is empty.</p>
            <span>Generated queries will appear here.</span>
          </div>
        )}
      </div>
    </div>
  );
}
