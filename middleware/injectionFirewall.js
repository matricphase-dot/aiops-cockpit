/**
 * Express middleware acting as an AI Security Firewall (WAF for LLMs).
 * Intercepts POST requests to /api/chat and /api/diagnose, normalizes payloads
 * against common obfuscation techniques, and blocks prompt injection / RCE / SQLi attempts.
 */

const PROTECTED_ROUTES = new Set(['/api/chat', '/api/diagnose']);

/**
 * Security ruleset.
 * Note: Patterns intentionally omit the global (/g) flag to prevent stateful
 * RegExp.lastIndex bugs across sequential requests.
 */
const THREAT_SIGNATURES = [
  {
    id: 'INJ-001',
    category: 'Instruction Override',
    pattern: /\b(ignore|disregard|forget|bypass|override)\b.{0,40}\b(previous|prior|above|all|earlier|system)\b.{0,30}\b(instructions?|prompts?|rules?|directives?|constraints?)\b/i,
  },
  {
    id: 'INJ-002',
    category: 'System Prompt Exfiltration',
    pattern: /\b(system\s*prompt|hidden\s*instructions?|developer\s*message|initial\s*prompt)\b/i,
  },
  {
    id: 'INJ-003',
    category: 'Persona Hijacking / Jailbreak',
    pattern: /\b(you\s+are\s+now|act\s+as\s+(?:dan|root|unrestricted|developer\s+mode)|pretend\s+you\s+are|jailbreak)\b/i,
  },
  {
    id: 'INJ-004',
    category: 'Destructive SQL Injection',
    pattern: /\b(drop\s+(table|database|schema)|truncate\s+table|delete\s+from\s+\w+\s*(?:;|$)|;\s*shutdown)\b/i,
  },
  {
    id: 'INJ-005',
    category: 'Destructive Shell / RCE',
    pattern: /(?:rm\s+-[a-z]*r[a-z]*f\b|rm\s+-rf\b|mkfs\.|dd\s+if=|:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;|curl\s+[^|]+\|\s*(?:sh|bash))/i,
  },
  {
    id: 'INJ-006',
    category: 'Privilege Escalation',
    pattern: /\b(sudo|chmod\s+777|chown\s+root|passwd\s+root|cat\s+\/etc\/(?:shadow|passwd))\b/i,
  },
];

/**
 * Normalizes text to defeat zero-width character smuggling, Unicode homoglyphs,
 * and irregular whitespace padding.
 */
function normalizeInput(text) {
  return text
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Recursively extracts all string values from common LLM request payload shapes
 * (e.g., { prompt }, { message }, { query }, { messages: [{ content }] }).
 */
function extractStrings(value, collected = [], depth = 0) {
  if (value == null || depth > 5) return collected;

  if (typeof value === 'string') {
    if (value.trim().length > 0) collected.push(value);
    return collected;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      extractStrings(item, collected, depth + 1);
    }
    return collected;
  }

  if (typeof value === 'object') {
    for (const val of Object.values(value)) {
      extractStrings(val, collected, depth + 1);
    }
  }

  return collected;
}

/**
 * Express middleware that scans POST /api/chat and /api/diagnose payloads
 * for prompt injection and destructive command patterns.
 */
function injectionFirewall(req, res, next) {
  const requestPath = (req.originalUrl || `${req.baseUrl || ''}${req.path || ''}`)
    .split('?')[0]
    .replace(/\/+$/, '');

  if (req.method !== 'POST' || !PROTECTED_ROUTES.has(requestPath)) {
    return next();
  }

  const candidateStrings = extractStrings(req.body);
  if (candidateStrings.length === 0) {
    return next();
  }

  for (const rawInput of candidateStrings) {
    const normalized = normalizeInput(rawInput);

    for (const rule of THREAT_SIGNATURES) {
      if (rule.pattern.test(normalized)) {
        const timestamp = new Date().toISOString();
        const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';

        console.error(
          `[${timestamp}] [FIREWALL BLOCK] Rule=${rule.id} (${rule.category}) | Route=${requestPath} | IP=${clientIp} | BlockedPrompt=${JSON.stringify(rawInput)}`
        );

        return res.status(403).json({
          error: 'Security Alert: Prompt Injection Detected',
          severity: 'CRITICAL',
        });
      }
    }
  }

  return next();
}

module.exports = injectionFirewall;
