import React, { useState, useEffect } from 'react';
import { Settings, X, Eye, EyeOff, ShieldCheck, HelpCircle } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, onSave, config }) {
  const [provider, setProvider] = useState(config.provider || 'mock');
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [model, setModel] = useState(config.model || '');
  const [showKey, setShowKey] = useState(false);

  // Set default model when provider changes
  useEffect(() => {
    if (provider === 'gemini') {
      setModel(prev => (prev.startsWith('gemini') ? prev : 'gemini-1.5-flash'));
    } else if (provider === 'openai') {
      setModel(prev => (prev.startsWith('gpt') ? prev : 'gpt-4o-mini'));
    } else {
      setModel('mock-model');
    }
  }, [provider]);

  // Sync state with incoming config when opened
  useEffect(() => {
    if (isOpen) {
      setProvider(config.provider || 'mock');
      setApiKey(config.apiKey || '');
      setModel(config.model || '');
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ provider, apiKey, model });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel float-3">
        <div className="modal-header">
          <div className="header-title-wrapper">
            <Settings className="icon-purple spin-slow" size={22} />
            <h2>API Configuration</h2>
          </div>
          <button className="btn-close" onClick={onClose} aria-label="Close settings">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="info-banner">
            <ShieldCheck size={18} className="icon-cyan" />
            <p>Your API key is stored securely in your browser's local storage and is sent directly to the selected API provider. It never touches our servers.</p>
          </div>

          <div className="form-group">
            <label htmlFor="provider-select">API Provider</label>
            <select
              id="provider-select"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="form-select"
            >
              <option value="mock">Demo Mode (Free Mock Queries)</option>
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI API</option>
            </select>
          </div>

          {provider !== 'mock' && (
            <>
              <div className="form-group">
                <label htmlFor="api-key-input">API Key</label>
                <div className="api-key-input-wrapper">
                  <input
                    id="api-key-input"
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={provider === 'gemini' ? 'Enter Gemini API key...' : 'Enter OpenAI API key (sk-...)'}
                    className="form-input"
                    required
                  />
                  <button
                    type="button"
                    className="btn-toggle-visibility"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="model-select">AI Model</label>
                {provider === 'gemini' ? (
                  <select
                    id="model-select"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="form-select"
                  >
                    <option value="gemini-1.5-flash">gemini-1.5-flash (Fast & Optimized)</option>
                    <option value="gemini-1.5-pro">gemini-1.5-pro (Highly Logical)</option>
                    <option value="gemini-2.0-flash-exp">gemini-2.0-flash-exp (Experimental)</option>
                  </select>
                ) : (
                  <select
                    id="model-select"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="form-select"
                  >
                    <option value="gpt-4o-mini">gpt-4o-mini (Cost-effective & Fast)</option>
                    <option value="gpt-4o">gpt-4o (Premium Reasoner)</option>
                  </select>
                )}
              </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
