/**
 * Custom light-weight SQL syntax highlighter.
 * Escapes HTML and tokenizes keywords, functions, comments, strings, and numbers.
 */
export function highlightSQL(code) {
  if (!code) return '';
  
  // 1. Escape HTML first to prevent XSS issues
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. Tokenize SQL using regex capture groups
  // Group 1: String quotes
  // Group 2: Numbers
  // Group 3: Keywords
  // Group 4: Functions
  const tokenRegex = /(?:\/\*[\s\S]*?\*\/|--[^\n]*)|(["'`])(?:\\.|[^\\])*?\1|(-?\b\d+(?:\.\d+)?\b)|(\b(?:SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|OUTER|ON|GROUP\s+BY|ORDER\s+BY|HAVING|LIMIT|AND|OR|NOT|IN|AS|IS|NULL|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|WITH|UNION|ALL|OVER|PARTITION|BY|ROW_NUMBER|RANK|DENSE_RANK)\b)|(\b(?:COUNT|SUM|AVG|MIN|MAX|COALESCE|CONCAT|NOW|DATE|DATE_SUB|DATE_ADD|EXTRACT|ROUND|CAST|IFNULL|NVL|UPPER|LOWER)\b)/gi;

  html = html.replace(tokenRegex, (match, quote, num, keyword, func) => {
    if (match.startsWith('--') || match.startsWith('/*')) {
      return `<span class="sql-comment">${match}</span>`;
    }
    if (quote) {
      return `<span class="sql-string">${match}</span>`;
    }
    if (num) {
      return `<span class="sql-number">${match}</span>`;
    }
    if (keyword) {
      return `<span class="sql-keyword">${match.toUpperCase()}</span>`;
    }
    if (func) {
      return `<span class="sql-function">${match.toUpperCase()}</span>`;
    }
    return match;
  });

  return html;
}
