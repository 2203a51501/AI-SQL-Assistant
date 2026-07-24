/**
 * API client to connect to OpenAI and Google Gemini,
 * with a built-in mock generator for demo mode.
 */

// Formats database schema definition into text context for the prompt
function formatSchemaContext(schemas) {
  if (!schemas || schemas.length === 0) {
    return 'No custom database schema specified. Generate general standard SQL based on table/column names implied in the user\'s prompt.';
  }

  let text = 'Database Tables and Schema Context:\n';
  schemas.forEach(table => {
    text += `- Table: "${table.name}" (Description: ${table.description || 'No description'})\n`;
    text += '  Columns:\n';
    table.columns.forEach(col => {
      text += `    * ${col.name} (${col.type})${col.isPrimary ? ' [PRIMARY KEY]' : ''}${col.isNullable ? '' : ' [NOT NULL]'}${col.description ? ' - ' + col.description : ''}\n`;
    });
    if (table.relations && table.relations.length > 0) {
      text += '  Relationships:\n';
      table.relations.forEach(rel => {
        text += `    * Foreign key: ${rel.column} references ${rel.refTable}(${rel.refColumn})\n`;
      });
    }
    text += '\n';
  });
  return text;
}

// Generates response for Mock/Demo mode
function generateMockResponse(prompt, schemaContext) {
  const normalizedPrompt = prompt.toLowerCase();
  
  let sql = '';
  let explanation = '';
  let tablesUsed = [];

  // Match common SQL templates based on keywords
  if (normalizedPrompt.includes('signup') || normalizedPrompt.includes('spent') || normalizedPrompt.includes('spend')) {
    sql = `-- Generated in Demo Mode (Mock API)
SELECT 
  u.id AS user_id,
  u.name AS user_name,
  u.email,
  SUM(o.total_amount) AS total_spent,
  COUNT(o.id) AS order_count
FROM users u
INNER JOIN orders o ON u.id = o.user_id
WHERE u.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY u.id, u.name, u.email
HAVING total_spent > 100.00
ORDER BY total_spent DESC;`;

    explanation = `This query retrieves customers who signed up in the last 30 days and spent over $100:
1. **INNER JOIN**: Joins the \`users\` table (aliased as \`u\`) with \`orders\` (aliased as \`o\`) using the primary-foreign key relationship \`u.id = o.user_id\`.
2. **WHERE Filter**: Restricts users to those created within the last 30 days (\`u.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)\`).
3. **Aggregation (GROUP BY)**: Groups rows by user details to compute aggregate functions.
4. **SUM & COUNT**: Calculates the total spent (\`SUM(o.total_amount)\`) and order count (\`COUNT(o.id)\`) per user.
5. **HAVING Filter**: Filters aggregated results, ensuring only users with \`total_spent > 100.00\` are returned.
6. **ORDER BY**: Sorts the list showing the highest spenders first.`;
    tablesUsed = ['users', 'orders'];
  } else if (normalizedPrompt.includes('average') || normalizedPrompt.includes('product') || normalizedPrompt.includes('category')) {
    sql = `-- Generated in Demo Mode (Mock API)
SELECT 
  p.category,
  COUNT(p.id) AS product_count,
  AVG(p.price) AS average_price,
  MAX(p.price) AS max_price,
  SUM(oi.quantity) AS total_units_sold
FROM products p
LEFT JOIN order_items oi ON p.id = oi.product_id
GROUP BY p.category
ORDER BY total_units_sold DESC;`;

    explanation = `This query analyzes product category statistics and sales volume:
1. **LEFT JOIN**: Joins \`products\` (p) with \`order_items\` (oi) to include products even if they haven't been ordered yet.
2. **GROUP BY**: Groups statistics by product category.
3. **Aggregation Functions**:
   * \`COUNT(p.id)\`: Number of unique products in each category.
   * \`AVG(p.price)\`: Average retail price of products in that category.
   * \`MAX(p.price)\`: Most expensive item price in that category.
   * \`SUM(oi.quantity)\`: Total quantity of items sold.
4. **ORDER BY**: Orders results by top-selling categories based on unit volume.`;
    tablesUsed = ['products', 'order_items'];
  } else if (normalizedPrompt.includes('revenue') || normalizedPrompt.includes('month') || normalizedPrompt.includes('sales')) {
    sql = `-- Generated in Demo Mode (Mock API)
SELECT 
  DATE_FORMAT(o.created_at, '%Y-%m') AS sales_month,
  COUNT(DISTINCT o.id) AS total_orders,
  COUNT(DISTINCT o.user_id) AS unique_customers,
  SUM(o.total_amount) AS gross_revenue,
  AVG(o.total_amount) AS average_order_value
FROM orders o
WHERE o.status = 'completed'
GROUP BY DATE_FORMAT(o.created_at, '%Y-%m')
ORDER BY sales_month DESC
LIMIT 12;`;

    explanation = `This query computes monthly financial performance over the last 12 active months:
1. **DATE_FORMAT**: Formats the datetime \`o.created_at\` into a readable \`YYYY-MM\` string for grouping.
2. **Filter (WHERE)**: Only counts orders with a status of \`completed\`.
3. **Count Distinct**: Measures unique order volumes and customer participation.
4. **Revenue Aggregation**: Sums total revenue and finds the Average Order Value (AOV).
5. **LIMIT 12**: Constrains results to the most recent 12 months.`;
    tablesUsed = ['orders'];
  } else {
    // Dynamic General Query fallback based on prompt words
    const words = normalizedPrompt.match(/\b\w+\b/g) || ['data'];
    const inferredTable = words.find(w => !['find', 'show', 'list', 'select', 'where', 'and', 'all', 'the', 'who', 'with', 'spent', 'price'].includes(w)) || 'records';
    
    sql = `-- Generated in Demo Mode (Mock API)
-- Inferred target table: ${inferredTable}
SELECT 
  id,
  name,
  created_at,
  status
FROM ${inferredTable}
WHERE status = 'active'
ORDER BY created_at DESC
LIMIT 50;`;

    explanation = `This is a generic query dynamically generated for the table **${inferredTable}**:
1. **Projection**: Selects the \`id\`, \`name\`, \`created_at\`, and \`status\` columns.
2. **Filter**: Restricts records to those where \`status = 'active'\`.
3. **Sorting**: Orders results in descending order by creation date.
4. **Paging**: Limits results to the top 50 records.

*Note: Enter your Gemini or OpenAI API Key in settings to generate complex queries customized for your specific schemas!*`;
    tablesUsed = [inferredTable];
  }

  return { sql, explanation, tablesUsed };
}

// System prompt instructing the model on response structure
const SYSTEM_PROMPT = `You are an expert SQL Developer and DBA. 
Your goal is to write clean, syntactically correct, optimized, and secure SQL queries matching the user's natural language request.

CRITICAL RULES:
1. You MUST enclose your outputs in specific XML-like tags:
   - The raw SQL query MUST be enclosed within <SQL>...</SQL> tags.
   - The brief, step-by-step description of how the query works MUST be enclosed within <EXPLANATION>...</EXPLANATION> tags.
2. Inside <SQL> tags, output ONLY the raw, clean SQL query text. Do NOT wrap the query in markdown code blocks (such as \`\`\`sql) inside the tags.
3. If database schema context is provided, you MUST restrict your SQL query to the tables, columns, and relations defined in that schema. Do not invent columns.
4. Choose the appropriate SQL dialect (Standard SQL / PostgreSQL / MySQL) matching the request. If unspecified, assume general Standard ANSI SQL.
5. If the request is impossible based on the provided schemas, explain why within the <EXPLANATION> tag and output a comment inside the <SQL> tag explaining the schema mismatch.`;

export async function generateSQLQuery({
  prompt,
  schemaContext = [],
  apiProvider = 'mock',
  apiKey = '',
  selectedModel = ''
}) {
  if (apiProvider === 'mock') {
    // Simulate network delay for realistic visual experience
    await new Promise(resolve => setTimeout(resolve, 1500));
    return generateMockResponse(prompt, schemaContext);
  }

  if (!apiKey) {
    throw new Error('API Key is required to call the AI service.');
  }

  const schemaContextText = formatSchemaContext(schemaContext);
  const fullPromptText = `${schemaContextText}\n\nUser natural language request: "${prompt}"`;

  try {
    if (apiProvider === 'gemini') {
      const modelName = selectedModel || 'gemini-1.5-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\n\n${fullPromptText}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 2048,
          }
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const errMsg = errJson?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(`Gemini API Error: ${errMsg}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return parseAIResponse(rawText);
    } 
    
    if (apiProvider === 'openai') {
      const modelName = selectedModel || 'gpt-4o-mini';
      const endpoint = 'https://api.openai.com/v1/chat/completions';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: fullPromptText }
          ],
          temperature: 0.1,
          max_tokens: 2048
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const errMsg = errJson?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        throw new Error(`OpenAI API Error: ${errMsg}`);
      }

      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content || '';
      return parseAIResponse(rawText);
    }

    throw new Error(`Unsupported API Provider: ${apiProvider}`);
  } catch (error) {
    console.error('Error generating SQL:', error);
    throw error;
  }
}

// Parses response content containing <SQL> and <EXPLANATION> tags
function parseAIResponse(text) {
  let sql = '';
  let explanation = '';

  // Extract SQL using XML Tag match
  const sqlMatch = text.match(/<SQL>([\s\S]*?)<\/SQL>/i);
  if (sqlMatch) {
    sql = sqlMatch[1].trim();
  } else {
    // Fallback: search for markdown code block
    const mdMatch = text.match(/```sql([\s\S]*?)```/i) || text.match(/```([\s\S]*?)```/i);
    sql = mdMatch ? mdMatch[1].trim() : text;
  }

  // Strip any accidental markdown formatting the model might have put inside the XML tags
  if (sql.startsWith('```sql')) {
    sql = sql.replace(/^```sql\n?/i, '').replace(/\n?```$/, '');
  } else if (sql.startsWith('```')) {
    sql = sql.replace(/^```\n?/, '').replace(/\n?```$/, '');
  }

  // Extract explanation
  const expMatch = text.match(/<EXPLANATION>([\s\S]*?)<\/EXPLANATION>/i);
  if (expMatch) {
    explanation = expMatch[1].trim();
  } else {
    // Fallback: exclude SQL tags and return remaining
    explanation = text.replace(/<SQL>[\s\S]*?<\/SQL>/gi, '').trim();
  }

  return {
    sql,
    explanation,
    tablesUsed: []
  };
}
