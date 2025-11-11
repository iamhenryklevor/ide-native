/**
 * Generate Final Code Utility
 * Organizes code into imports, setup, and main sections
 */

export interface CodeDefinitions {
  [key: string]: string;
}

export function generateFinalCode(
  definitions: CodeDefinitions,
  mainCode: string
): string {
  const importLines: string[] = [];
  const setupLines: string[] = [];

  // Sort definitions into imports and setup
  for (const key in definitions) {
    const line = definitions[key].trim();
    if (!line) continue;

    if (key.startsWith('import_')) {
      if (!importLines.includes(line)) importLines.push(line);
    } else {
      if (!setupLines.includes(line)) setupLines.push(line);
    }
  }

  // Clean up and trim code sections
  const trimmedMainCode = mainCode.trim();

  // Build final output
  const finalSections: string[] = [];

  if (importLines.length > 0) {
    finalSections.push(
      '# ------------------ Imports ------------------',
      ...importLines,
      ''
    );
  }

  if (setupLines.length > 0) {
    finalSections.push(
      '# ----------- Setup & Pin Definitions -----------',
      ...setupLines,
      ''
    );
  }

  finalSections.push(
    '# ------------------ Main Program ------------------',
    trimmedMainCode || 'pass' // Avoid empty main
  );

  return finalSections.join('\n');
}

/**
 * Extract imports from code
 */
export function extractImports(code: string): string[] {
  const lines = code.split('\n');
  const imports: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.startsWith('import ') ||
      trimmed.startsWith('from ') ||
      trimmed.startsWith('# import')
    ) {
      imports.push(trimmed);
    }
  }

  return imports;
}

/**
 * Extract setup code (pin definitions, etc.)
 */
export function extractSetupCode(code: string): string[] {
  const lines = code.split('\n');
  const setup: string[] = [];
  let inSetup = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.includes('# Setup') || trimmed.includes('# Pin')) {
      inSetup = true;
    }
    if (inSetup && trimmed && !trimmed.startsWith('#')) {
      setup.push(trimmed);
    }
    if (trimmed.includes('# Main') || trimmed.includes('def main')) {
      inSetup = false;
    }
  }

  return setup;
}

