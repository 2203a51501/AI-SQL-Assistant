import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SQLGenerator from './components/SQLGenerator';
import SQLOutput from './components/SQLOutput';
import SchemaManager from './components/SchemaManager';
import HistoryPanel from './components/HistoryPanel';
import SettingsModal from './components/SettingsModal';
import { generateSQLQuery } from './utils/ai';
import { Sparkles, Command } from 'lucide-react';
import './styles/App.css';

// Default E-commerce schema
const DEFAULT_SCHEMAS = [
  {
    id: '1',
    name: 'users',
    description: 'User registration profiles and sign-up metrics',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimary: true, isNullable: false, description: 'Unique user identifier' },
      { name: 'name', type: 'VARCHAR(255)', isPrimary: false, isNullable: false, description: 'User full name' },
      { name: 'email', type: 'VARCHAR(255)', isPrimary: false, isNullable: false, description: 'Verified email address' },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false, description: 'Timestamp of registration' }
    ]
  },
  {
    id: '2',
    name: 'orders',
    description: 'Customer transaction records and checkouts',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimary: true, isNullable: false, description: 'Unique order identifier' },
      { name: 'user_id', type: 'INTEGER', isPrimary: false, isNullable: false, description: 'Foreign key references users.id' },
      { name: 'total_amount', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false, description: 'Gross order amount in USD' },
      { name: 'status', type: 'VARCHAR(50)', isPrimary: false, isNullable: false, description: 'Status: pending, completed, cancelled' },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false, description: 'Timestamp of purchase completion' }
    ],
    relations: [
      { column: 'user_id', refTable: 'users', refColumn: 'id' }
    ]
  },
  {
    id: '3',
    name: 'products',
    description: 'Inventory items, catalogs, and pricing configurations',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimary: true, isNullable: false, description: 'Unique catalog product identifier' },
      { name: 'title', type: 'VARCHAR(255)', isPrimary: false, isNullable: false, description: 'Display name of product' },
      { name: 'category', type: 'VARCHAR(100)', isPrimary: false, isNullable: false, description: 'Department or category tagging' },
      { name: 'price', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false, description: 'Retail price in USD' },
      { name: 'stock_quantity', type: 'INTEGER', isPrimary: false, isNullable: false, description: 'Remaining physical units in warehouse' }
    ]
  }
];

export default function App() {
  // Config state
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('ai-sql-config');
    return saved ? JSON.parse(saved) : { provider: 'mock', apiKey: '', model: '' };
  });

  // Schema state
  const [schemas, setSchemas] = useState(() => {
    const saved = localStorage.getItem('ai-sql-schemas');
    return saved ? JSON.parse(saved) : DEFAULT_SCHEMAS;
  });

  // History state
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ai-sql-history');
    return saved ? JSON.parse(saved) : [];
  });

  // UI state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [outputSql, setOutputSql] = useState('');
  const [outputExplanation, setOutputExplanation] = useState('');
  const [activeDialect, setActiveDialect] = useState('Standard SQL');
  const [error, setError] = useState(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('ai-sql-config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('ai-sql-schemas', JSON.stringify(schemas));
  }, [schemas]);

  useEffect(() => {
    localStorage.setItem('ai-sql-history', JSON.stringify(history));
  }, [history]);

  // If user opens app for the first time and provider is mock, show a friendly status update
  useEffect(() => {
    if (config.provider === 'mock' && history.length === 0) {
      setOutputSql(`-- Welcome to AI SQL Assistant!
-- Currently operating in Demo Mode.
-- Go to config in the top right to insert your Gemini or OpenAI API Key!

SELECT 
  u.name, 
  o.total_amount 
FROM users u
JOIN orders o ON u.id = o.user_id;`);
      setOutputExplanation("Try typing in the generator card on the left (e.g. 'Find monthly sales revenue') or configure your API Key to build database-specific queries.");
    }
  }, []);

  const handleGenerate = async ({ prompt, dialect }) => {
    setIsLoading(true);
    setError(null);
    setActiveDialect(dialect);

    try {
      const result = await generateSQLQuery({
        prompt: `Dialect: ${dialect}\nRequest: ${prompt}`,
        schemaContext: schemas,
        apiProvider: config.provider,
        apiKey: config.apiKey,
        selectedModel: config.model
      });

      setOutputSql(result.sql);
      setOutputExplanation(result.explanation);

      // Save to history
      const newHistoryItem = {
        id: Date.now().toString(),
        prompt,
        sql: result.sql,
        explanation: result.explanation,
        dialect,
        provider: config.provider,
        timestamp: new Date().toISOString()
      };

      setHistory(prev => [newHistoryItem, ...prev].slice(0, 30)); // limit to 30 items
    } catch (err) {
      console.error(err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistoryItem = (item) => {
    setOutputSql(item.sql);
    setOutputExplanation(item.explanation);
    setActiveDialect(item.dialect);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="app-container">
      {/* Background Decorative Planets / Anti-Gravity Dust */}
      <div className="cosmic-dust position-1 float-2"></div>
      <div className="cosmic-dust position-2 float-1"></div>
      <div className="cosmic-dust position-3 float-3"></div>

      <div className="app-content-wrapper">
        <Header
          config={config}
          schemaCount={schemas.length}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <main className="app-main-grid">
          <div className="grid-left-column">
            <SQLGenerator
              onGenerate={handleGenerate}
              isLoading={isLoading}
              schemaActive={schemas.length > 0}
            />

            <SchemaManager
              schemas={schemas}
              onUpdateSchemas={setSchemas}
            />
          </div>

          <div className="grid-right-column">
            <SQLOutput
              sql={outputSql}
              explanation={outputExplanation}
              error={error}
              dialect={activeDialect}
              onRegenerate={() => {
                // If there's an error, we can trigger the last prompt (if saved in history or local var)
                // For simplicity, we just clear error and let user hit generate again or fix configs
                setError(null);
              }}
            />

            <HistoryPanel
              history={history}
              onSelectHistoryItem={handleSelectHistoryItem}
              onClearHistory={handleClearHistory}
            />
          </div>
        </main>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={setConfig}
        config={config}
      />
    </div>
  );
}
