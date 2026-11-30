import globals from 'globals';
import react from 'eslint-plugin-react';

export default [
  {
    ignores: [
      'dist/**',
      'client/dist/**',
      'coverage/**',
      'checks/**',
      '**/.cache/**',
    ],
  },
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { react },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none' }],
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
    },
  },
];
