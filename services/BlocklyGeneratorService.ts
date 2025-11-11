/**
 * Blockly Generator Service
 * Adapted for React Native WebView implementation
 * Since Blockly runs in a WebView, code generation happens there
 * This service provides utilities for processing generated code
 */

export class BlocklyGeneratorService {
  /**
   * Process Python code generated from Blockly workspace
   * Adds default imports and cleans up the code
   */
  static processPythonCode(rawCode: string): string {
    try {
      // Step 1: Clean up the code
      const cleanedCode = rawCode.trim();

      // Step 2: Check if default imports already exist
      const hasTimeImport = cleanedCode.includes('from time import sleep');
      const defaultImports = hasTimeImport ? '' : `from time import sleep\n`;

      // Step 3: Return combined output
      if (!cleanedCode || cleanedCode === '# No code generated') {
        return defaultImports + '# No code generated\npass';
      }

      return defaultImports + cleanedCode;
    } catch (error) {
      console.error('Error processing Python code:', error);
      return `# Error generating code\nfrom time import sleep\nprint("Error occurred")`;
    }
  }

  /**
   * Validate generated code
   */
  static validateCode(code: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!code || code.trim().length === 0) {
      errors.push('Code is empty');
    }

    // Basic syntax checks
    const openBraces = (code.match(/\{/g) || []).length;
    const closeBraces = (code.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push('Mismatched braces');
    }

    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push('Mismatched parentheses');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Format code with proper indentation
   */
  static formatCode(code: string): string {
    const lines = code.split('\n');
    let indentLevel = 0;
    const indentSize = 4;

    return lines
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed === '') return '';

        // Decrease indent for certain keywords
        if (
          trimmed.startsWith('else:') ||
          trimmed.startsWith('elif ') ||
          trimmed.startsWith('except') ||
          trimmed.startsWith('finally')
        ) {
          indentLevel = Math.max(0, indentLevel - 1);
        }

        const indented = ' '.repeat(indentLevel * indentSize) + trimmed;

        // Increase indent after certain keywords
        if (
          trimmed.endsWith(':') &&
          !trimmed.startsWith('#') &&
          !trimmed.startsWith('"""') &&
          !trimmed.startsWith("'''")
        ) {
          indentLevel++;
        }

        return indented;
      })
      .join('\n');
  }
}

