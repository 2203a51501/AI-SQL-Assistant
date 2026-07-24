import React, { useState } from 'react';
import { Database, Plus, Trash2, ChevronDown, ChevronUp, Columns, Key, HelpCircle } from 'lucide-react';

export default function SchemaManager({ schemas, onUpdateSchemas }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTableId, setActiveTableId] = useState(null);
  
  // States for adding a new table
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableDesc, setNewTableDesc] = useState('');
  const [newColumns, setNewColumns] = useState([
    { name: 'id', type: 'INTEGER', isPrimary: true, isNullable: false, description: 'Primary auto-incrementing key' }
  ]);

  const addColumnField = () => {
    setNewColumns([...newColumns, { name: '', type: 'VARCHAR', isPrimary: false, isNullable: true, description: '' }]);
  };

  const removeColumnField = (index) => {
    const cols = [...newColumns];
    cols.splice(index, 1);
    setNewColumns(cols);
  };

  const updateColumnValue = (index, field, value) => {
    const cols = [...newColumns];
    cols[index][field] = value;
    setNewColumns(cols);
  };

  const handleAddTable = (e) => {
    e.preventDefault();
    if (!newTableName.trim()) return;

    // Validate column names
    const filteredCols = newColumns.filter(c => c.name.trim() !== '');
    if (filteredCols.length === 0) return;

    const newTable = {
      id: Date.now().toString(),
      name: newTableName.trim().toLowerCase(),
      description: newTableDesc.trim(),
      columns: filteredCols,
      relations: []
    };

    onUpdateSchemas([...schemas, newTable]);
    
    // Reset state
    setNewTableName('');
    setNewTableDesc('');
    setNewColumns([{ name: 'id', type: 'INTEGER', isPrimary: true, isNullable: false, description: 'Primary key' }]);
    setIsAddingTable(false);
  };

  const handleDeleteTable = (id, e) => {
    e.stopPropagation();
    onUpdateSchemas(schemas.filter(table => table.id !== id));
    if (activeTableId === id) setActiveTableId(null);
  };

  const loadDefaultSchema = () => {
    const defaults = [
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
    onUpdateSchemas(defaults);
  };

  const clearSchemas = () => {
    onUpdateSchemas([]);
  };

  return (
    <div className="schema-manager glass-panel float-2">
      <div className="schema-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="schema-title">
          <Database className="icon-cyan" size={20} />
          <h3>Database Schema Context</h3>
          <span className="schema-badge">{schemas.length} tables active</span>
        </div>
        <div className="schema-toggle">
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>

      {isExpanded && (
        <div className="schema-body">
          <p className="schema-intro">
            Defining tables below appends column-level context to your AI prompts. 
            This forces the AI to output queries that match your exact schema perfectly.
          </p>

          <div className="schema-controls">
            <button className="btn-action-cyan" onClick={() => setIsAddingTable(!isAddingTable)}>
              <Plus size={16} /> Add Custom Table
            </button>
            {schemas.length === 0 && (
              <button className="btn-secondary" onClick={loadDefaultSchema}>
                Load E-Commerce Demo Schema
              </button>
            )}
            {schemas.length > 0 && (
              <button className="btn-danger-outline" onClick={clearSchemas}>
                Clear All
              </button>
            )}
          </div>

          {isAddingTable && (
            <form onSubmit={handleAddTable} className="add-table-form glass-panel">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label htmlFor="tbl-name">Table Name</label>
                  <input
                    id="tbl-name"
                    type="text"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="e.g. users, subscriptions"
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group flex-2">
                  <label htmlFor="tbl-desc">Description</label>
                  <input
                    id="tbl-desc"
                    type="text"
                    value={newTableDesc}
                    onChange={(e) => setNewTableDesc(e.target.value)}
                    placeholder="Describe what this table stores..."
                    className="form-input"
                  />
                </div>
              </div>

              <div className="column-fields-header">
                <h4>Columns</h4>
                <button type="button" className="btn-secondary-sm" onClick={addColumnField}>
                  <Plus size={14} /> Add Column
                </button>
              </div>

              {newColumns.map((col, index) => (
                <div key={index} className="column-field-row">
                  <input
                    type="text"
                    value={col.name}
                    onChange={(e) => updateColumnValue(index, 'name', e.target.value)}
                    placeholder="column_name"
                    className="form-input-sm flex-2"
                    required
                  />
                  <select
                    value={col.type}
                    onChange={(e) => updateColumnValue(index, 'type', e.target.value)}
                    className="form-select-sm flex-1"
                  >
                    <option value="INTEGER">INTEGER</option>
                    <option value="VARCHAR(255)">VARCHAR(255)</option>
                    <option value="TEXT">TEXT</option>
                    <option value="DECIMAL(10,2)">DECIMAL</option>
                    <option value="TIMESTAMP">TIMESTAMP</option>
                    <option value="BOOLEAN">BOOLEAN</option>
                  </select>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={col.isPrimary}
                      onChange={(e) => updateColumnValue(index, 'isPrimary', e.target.checked)}
                    />
                    PK
                  </label>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={col.isNullable}
                      onChange={(e) => updateColumnValue(index, 'isNullable', e.target.checked)}
                    />
                    Null
                  </label>

                  <input
                    type="text"
                    value={col.description}
                    onChange={(e) => updateColumnValue(index, 'description', e.target.value)}
                    placeholder="Short details..."
                    className="form-input-sm flex-2"
                  />

                  {newColumns.length > 1 && (
                    <button
                      type="button"
                      className="btn-icon-danger"
                      onClick={() => removeColumnField(index)}
                      aria-label="Remove column"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsAddingTable(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Table
                </button>
              </div>
            </form>
          )}

          <div className="tables-list">
            {schemas.map((table) => {
              const isActive = activeTableId === table.id;
              return (
                <div key={table.id} className={`table-item glass-panel ${isActive ? 'active-table' : ''}`}>
                  <div className="table-item-header" onClick={() => setActiveTableId(isActive ? null : table.id)}>
                    <div className="table-item-name">
                      <Columns size={16} className="icon-purple" />
                      <span>{table.name}</span>
                      {table.description && <span className="table-desc-inline">- {table.description}</span>}
                    </div>
                    <div className="table-item-actions">
                      <button
                        className="btn-icon-danger"
                        onClick={(e) => handleDeleteTable(table.id, e)}
                        title="Delete Table"
                        aria-label={`Delete table ${table.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isActive && (
                    <div className="table-columns-details">
                      <table className="schema-table">
                        <thead>
                          <tr>
                            <th>Column Name</th>
                            <th>Data Type</th>
                            <th>Attributes</th>
                            <th>Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {table.columns.map((col, idx) => (
                            <tr key={idx}>
                              <td className="col-name-cell">
                                {col.isPrimary && <Key size={12} className="key-icon-amber" />}
                                {col.name}
                              </td>
                              <td className="col-type-cell"><code>{col.type}</code></td>
                              <td className="col-attr-cell">
                                {col.isPrimary && <span className="badge-primary">PRIMARY KEY</span>}
                                {!col.isNullable && <span className="badge-secondary">NOT NULL</span>}
                                {col.isNullable && <span className="badge-muted">NULL</span>}
                              </td>
                              <td className="col-desc-cell">{col.description || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}

            {schemas.length === 0 && (
              <div className="empty-schema-state">
                <Database size={36} className="icon-muted animate-pulse" />
                <p>No schemas configured. The AI will output general database queries.</p>
                <button className="btn-secondary-sm" style={{ marginTop: '10px' }} onClick={loadDefaultSchema}>
                  Quick Load Demo Schema
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
