import { useMemo } from 'react';

const CODE_PATTERNS = [
  { language: 'javascript', patterns: [/\bfunction\s+\w+\s*\(/, /\bconst\s+\w+\s*=/, /\blet\s+\w+\s*=/, /\bvar\s+\w+\s*=/, /=>\s*\{/, /console\.log\(/, /\.then\(/, /\.catch\(/] },
  { language: 'typescript', patterns: [/:\s*(string|number|boolean|any)\b/, /interface\s+\w+/, /type\s+\w+\s*=/, /<[A-Z]\w*>/, /:\s*\w+\[\]/, /as\s+\w+/] },
  { language: 'python', patterns: [/\bdef\s+\w+\s*\(/, /\bclass\s+\w+:/, /\bimport\s+\w+/, /\bfrom\s+\w+\s+import/, /\bprint\s*\(/, /\bif\s+__name__\s*==/, /:\s*$/m] },
  { language: 'java', patterns: [/\bpublic\s+(class|void|static)/, /\bprivate\s+\w+/, /System\.out\.print/, /\bimport\s+java\./, /\@Override/] },
  { language: 'cpp', patterns: [/#include\s*</, /\bstd::/, /\bint\s+main\s*\(/, /\bcout\s*<</, /\bcin\s*>>/] },
  { language: 'c', patterns: [/#include\s*<stdio\.h>/, /\bprintf\s*\(/, /\bscanf\s*\(/, /\bint\s+main\s*\(/] },
  { language: 'html', patterns: [/<html/, /<head>/, /<body/, /<div/, /<\/\w+>/, /<!DOCTYPE/i] },
  { language: 'css', patterns: [/\{\s*[\w-]+\s*:/, /@media/, /@import/, /\.[\w-]+\s*\{/, /#[\w-]+\s*\{/] },
  { language: 'sql', patterns: [/\bSELECT\s+/i, /\bINSERT\s+INTO/i, /\bUPDATE\s+\w+\s+SET/i, /\bDELETE\s+FROM/i, /\bCREATE\s+TABLE/i] },
  { language: 'json', patterns: [/^\s*\{[\s\S]*"[\w]+"\s*:/, /^\s*\[[\s\S]*\{/] },
  { language: 'bash', patterns: [/^#!/, /\becho\s+/, /\bsudo\s+/, /\|\s*grep/, /\$\(.*\)/, /\$\{.*\}/] },
];

export function useCodeDetection() {
  const detectLanguage = useMemo(() => {
    return (text: string): { isCode: boolean; language: string | null } => {
      const trimmedText = text.trim();
      
      // Check for code block markers
      if (trimmedText.startsWith('```') || trimmedText.startsWith('~~~')) {
        const langMatch = trimmedText.match(/^```(\w+)/);
        return { isCode: true, language: langMatch?.[1] || 'plaintext' };
      }

      // Check for common code indicators
      const hasMultipleLines = (trimmedText.match(/\n/g) || []).length >= 2;
      const hasIndentation = /^\s{2,}/m.test(trimmedText);
      const hasBraces = /[{}\[\]()]+/.test(trimmedText);
      const hasSemicolons = /;\s*$/m.test(trimmedText);
      
      // Score-based detection
      let codeScore = 0;
      if (hasMultipleLines) codeScore += 1;
      if (hasIndentation) codeScore += 2;
      if (hasBraces) codeScore += 1;
      if (hasSemicolons) codeScore += 1;

      // Pattern matching for language detection
      for (const { language, patterns } of CODE_PATTERNS) {
        const matchCount = patterns.filter(p => p.test(trimmedText)).length;
        if (matchCount >= 2) {
          return { isCode: true, language };
        }
        if (matchCount >= 1) {
          codeScore += 2;
        }
      }

      if (codeScore >= 3) {
        // Try to identify the language
        for (const { language, patterns } of CODE_PATTERNS) {
          if (patterns.some(p => p.test(trimmedText))) {
            return { isCode: true, language };
          }
        }
        return { isCode: true, language: 'plaintext' };
      }

      return { isCode: false, language: null };
    };
  }, []);

  return { detectLanguage };
}
