import React, { useState } from 'react';
import { Send, Sparkles, Terminal, Keyboard } from 'lucide-react';

const SUGGESTIONS = [
  {
    label: "New Spenders",
    text: "Find all users who signed up in the last 30 days and spent more than $100 total."
  },
  {
    label: "Category Sales",
    text: "Calculate average product prices and total items sold, grouped by department."
  },
  {
    label: "Low Stock Alert",
    text: "Find the top 5 products with stock quantity below 20, sorted by remaining inventory."
  }
];

export default function SQLGenerator({ onGenerate, isLoading, schemaActive }) {
  const [prompt, setPrompt] = useState('');
  const [dialect, setDialect] = useState('Standard SQL');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onGenerate({ prompt: prompt.trim(), dialect });
  };

  const handleSuggestionClick = (suggestionText) => {
    if (isLoading) return;
    setPrompt(suggestionText);
  };

  const handleKeyDown = (e) => {
    // Cmd/Ctrl + Enter triggers generation
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  };

  return (
    <div className="sql-generator-card glass-panel float-1">
      <div className="card-header-inner">
        <div className="card-title-group">
          <Terminal size={18} className="icon-purple" />
          <h2>Describe your query</h2>
        </div>
        <div className="dialect-select-wrapper">
          <label htmlFor="dialect-select" className="sr-only">SQL Dialect</label>
          <select
            id="dialect-select"
            value={dialect}
            onChange={(e) => setDialect(e.target.value)}
            className="dialect-select"
            disabled={isLoading}
          >
            <option value="Standard SQL">Standard SQL</option>
            <option value="PostgreSQL">PostgreSQL</option>
            <option value="MySQL">MySQL</option>
            <option value="SQLite">SQLite</option>
            <option value="Microsoft SQL Server">SQL Server</option>
          </select>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="generator-form">
        <div className="input-textarea-wrapper">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              schemaActive
                ? "Type a query in plain English (e.g. 'Show orders from today exceeding $50'). Custom database tables will be injected automatically..."
                : "Type a query in plain English (e.g. 'Find users who signed up last month and spent over $100')..."
            }
            className="prompt-textarea"
            disabled={isLoading}
            required
            rows={4}
          />
          <div className="textarea-footer">
            <span className="kb-hint">
              <Keyboard size={12} />
              <span>Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to generate</span>
            </span>
            <span className="char-count">{prompt.length} chars</span>
          </div>
        </div>

        <div className="suggestions-row">
          <span className="suggestions-label">Try templates:</span>
          <div className="suggestions-list">
            {SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                type="button"
                className="suggestion-chip hover-lift"
                onClick={() => handleSuggestionClick(sug.text)}
                disabled={isLoading}
              >
                {sug.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className={`btn-generate hover-lift ${isLoading ? 'loading' : ''}`}
          disabled={isLoading || !prompt.trim()}
        >
          {isLoading ? (
            <>
              <div className="spinner"></div>
              <span>Formulating SQL...</span>
            </>
          ) : (
            <>
              <Sparkles size={16} className="btn-sparkle" />
              <span>Generate SQL Query</span>
              <Send size={14} className="btn-send-icon" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
