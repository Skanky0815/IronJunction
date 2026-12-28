import js from '@eslint/js';
import ts from 'typescript-eslint';
import globals from 'globals';

export const SIZE_LIMITS_ENFORCED = true;
const sizeSeverity = SIZE_LIMITS_ENFORCED ? 'error' : 'warn';
const directive = /^\s*(eslint-|@ts-|prettier-ignore|\/\s*<reference)/;

const codeRules = {
  rules: {
    'no-comments': {
      meta: {
        type: 'suggestion',
        messages: {
          comment:
            'Keine Kommentare im Code (AGENTS.md). Erklärungen gehören in Commits und docs/.',
        },
        schema: [],
      },
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments())
              if (!directive.test(comment.value))
                context.report({ loc: comment.loc, messageId: 'comment' });
          },
        };
      },
    },
  },
};

export default ts.config(
  {
    ignores: [
      'dist',
      'dist-e2e',
      'dist-server',
      'server',
      'node_modules',
      'playwright-report',
      'test-results',
      '.claude/worktrees',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.worker } },
  },
  {
    files: ['scripts/**/*.mjs', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    plugins: { code: codeRules },
    rules: { 'code/no-comments': 'error' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'max-lines': [sizeSeverity, { max: 400 }],
      'max-lines-per-function': [sizeSeverity, { max: 30, IIFEs: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/site/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(ImportDeclaration, ImportExpression, ExportNamedDeclaration, ExportAllDeclaration)[source.value=/\\/site\\//]',
          message:
            'Das Spiel importiert nichts aus src/site (docs/ARCHITECTURE.md).',
        },
      ],
    },
  },
);
