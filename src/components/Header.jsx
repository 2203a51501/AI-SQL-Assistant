import React from 'react';
import { Settings, Sparkles, Database, DatabaseZap } from 'lucide-react';

export default function Header({ config, schemaCount, onOpenSettings }) {
  const getProviderLabel = () => {
    switch (config.provider) {
      case 'gemini':
        return `Google Gemini (${config.model})`;
      case 'openai':
        return `OpenAI (${config.model})`;
      default:
        return 'Demo Mode (Mock API)';
    }
  };

  const getStatusClass = () => {
    return config.provider === 'mock' ? 'status-mock' : 'status-api';
  };

  return (
    <header className="app-header glass-panel float-3">
      <div className="header-logo-section">
        <div className="logo-glow-wrapper">
          <DatabaseZap className="logo-icon spin-slow" size={28} />
          <div className="logo-aura"></div>
        </div>
        <div className="title-text-group">
          <h1>
            AI <span className="text-gradient-neon">SQL Assistant</span>
          </h1>
          <span className="subtitle">Zero-Gravity Query Engine</span>
        </div>
      </div>

      <div className="header-status-section">
        <div className={`status-badge glass-panel ${getStatusClass()}`}>
          <span className="status-dot"></span>
          <span className="status-label">{getProviderLabel()}</span>
        </div>

        {schemaCount > 0 && (
          <div className="status-badge glass-panel schema-active-badge">
            <Database size={14} className="icon-cyan" />
            <span>{schemaCount} Tables Active</span>
          </div>
        )}

        <button 
          className="btn-settings-trigger hover-lift"
          onClick={onOpenSettings}
          title="Configure API and Models"
          aria-label="Open settings"
        >
          <Settings size={18} className="spin-slow" />
          <span>Config</span>
        </button>
      </div>
    </header>
  );
}
