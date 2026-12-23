const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const jsxContentNewline = {
  meta: { type: 'layout', fixable: 'whitespace', schema: [] },
  create(context) {
    const source = context.sourceCode;
    const check = node => {
      const opening = node.openingElement ?? node.openingFragment;
      const closing = node.closingElement ?? node.closingFragment;
      if (!closing) return;
      const content = source.text.slice(opening.range[1], closing.range[0]);
      const firstContent = content.search(/\S/);
      const lastContent = content.trimEnd().length;
      const preserveSpaces = fixer => node.children
        .filter(child => child.type === 'JSXText'
          && !source.getText(child).includes('\n')
          && /(^\s|\s$)/.test(child.value))
        .map(child => fixer.replaceText(child, `{${JSON.stringify(child.value)}}`));
      if (firstContent >= 0 && source.getLocFromIndex(opening.range[1] + firstContent).line === opening.loc.end.line) {
        context.report({
          node,
          message: 'Place JSX content below the opening tag.',
          fix: fixer => [...preserveSpaces(fixer), fixer.insertTextAfter(opening, '\n')],
        });
      }
      if (source.getLocFromIndex(opening.range[1] + lastContent).line === closing.loc.start.line) {
        context.report({
          node: closing,
          message: 'Place the JSX closing tag on its own line.',
          fix: fixer => [...preserveSpaces(fixer), fixer.insertTextBefore(closing, '\n')],
        });
      }
    };
    return { JSXElement: check, JSXFragment: check };
  },
};

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'SaveCue-Android-main/**', 'SaveCue-feature-metadata-api-ci/**'],
  },
  {
    files: ['**/*.tsx', '**/*.jsx'],
    plugins: { savecue: { rules: { 'jsx-content-newline': jsxContentNewline } } },
    rules: {
      'savecue/jsx-content-newline': 'error',
      'react/jsx-max-props-per-line': ['error', { maximum: 1, when: 'always' }],
      'react/jsx-first-prop-new-line': ['error', 'multiprop'],
      'react/jsx-closing-bracket-location': ['error', 'tag-aligned'],
      'react/jsx-closing-tag-location': 'error',
      'react/jsx-one-expression-per-line': ['error', { allow: 'non-jsx' }],
      'react/jsx-indent': ['error', 4, { indentLogicalExpressions: true }],
      'react/jsx-indent-props': ['error', 4],
      'react/jsx-wrap-multilines': ['error', {
        declaration: 'parens-new-line',
        assignment: 'parens-new-line',
        return: 'parens-new-line',
        arrow: 'parens-new-line',
        condition: 'parens-new-line',
        logical: 'parens-new-line',
        prop: 'parens-new-line',
      }],
    },
  },
]);
