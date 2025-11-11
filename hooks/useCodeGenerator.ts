import { useState, useCallback } from 'react';
import { BlocklyGeneratorService } from '@/services/BlocklyGeneratorService';
import { generateFinalCode, extractImports, extractSetupCode } from '@/utils/GenerateFinalCode';

// Note: Blockly imports are commented out as they may not be available in React Native
// You'll need to install blockly or use a React Native compatible version
// import { pythonGenerator } from 'blockly/python';
// import * as Blockly from 'blockly';

interface CodeGeneratorOptions {
  indentSize?: number;
  includeComments?: boolean;
  addImports?: boolean;
}

export interface BlockData {
  type: string;
  id: string;
  params?: Record<string, any>;
  children?: BlockData[];
}

interface UseCodeGeneratorReturn {
  generateCode: (blocks: BlockData[], options?: CodeGeneratorOptions) => string;
  generateBlockCode: (block: BlockData, indentLevel?: number) => string;
  formatCode: (code: string) => string;
  addImports: (code: string) => string;
  addComments: (code: string, blocks: BlockData[]) => string;
}

export const useCodeGenerator = (): UseCodeGeneratorReturn => {
  const [generatedCode, setGeneratedCode] = useState<string>('');

  const generateCode = useCallback(
    (blocks: BlockData[], options: CodeGeneratorOptions = {}) => {
      const {
        indentSize = 4,
        includeComments = true,
        addImports = true,
      } = options;

      let code = '';

      if (addImports) {
        code += addImportsToCode('');
      }

      blocks.forEach((block) => {
        const blockCode = generateBlockCode(block, 0);
        if (blockCode) {
          code += blockCode + '\n';
        }
      });

      if (includeComments) {
        code = addCommentsToCode(code, blocks);
      }

      code = formatCode(code);
      
      // Process code using BlocklyGeneratorService
      const processedCode = BlocklyGeneratorService.processPythonCode(code);
      
      setGeneratedCode(processedCode);
      return processedCode;
    },
    []
  );

  const generateBlockCode = useCallback(
    (block: BlockData, indentLevel: number = 0): string => {
      const indent = ' '.repeat(indentLevel * 4);
      const indentChild = ' '.repeat((indentLevel + 1) * 4);
      const childrenCode =
        block.children
          ?.map((child) => generateBlockCode(child, indentLevel + 1))
          .join('\n') || 'pass';

      switch (block.type) {
        case 'print':
          return `${indent}print("${block.params?.text || 'Hello World'}")`;
        case 'variable':
          return `${indent}${block.params?.name || 'var'} = ${block.params?.value || '0'}`;
        case 'function':
          return `${indent}def ${block.params?.name || 'function'}():\n${indentChild}${block.params?.body || childrenCode}`;
        case 'if':
          return `${indent}if ${block.params?.condition || 'True'}:\n${indentChild}${block.params?.body || childrenCode}`;
        case 'else':
          return `${indent}else:\n${indentChild}${block.params?.body || childrenCode}`;
        case 'elif':
          return `${indent}elif ${block.params?.condition || 'True'}:\n${indentChild}${block.params?.body || childrenCode}`;
        case 'for':
          return `${indent}for ${block.params?.variable || 'i'} in range(${block.params?.start || 0}, ${block.params?.end || 10}):\n${indentChild}${block.params?.body || childrenCode}`;
        case 'while':
          return `${indent}while ${block.params?.condition || 'True'}:\n${indentChild}${block.params?.body || childrenCode}`;
        case 'show_text':
          return `${indent}display.show_text("${block.params?.text || 'Hello'}")`;
        case 'connect_wifi':
          return `${indent}wifi.connect("${block.params?.ssid || 'network'}", "${block.params?.password || 'password'}")`;
        case 'read_rfid':
          return `${indent}card_id = rfid.read()`;
        case 'move_forward':
          return `${indent}robot.move_forward(${block.params?.distance || 100})`;
        case 'turn_left':
          return `${indent}robot.turn_left(${block.params?.angle || 90})`;
        case 'turn_right':
          return `${indent}robot.turn_right(${block.params?.angle || 90})`;
        case 'comment':
          return `${indent}# ${block.params?.text || ''}`;
        default:
          return '';
      }
    },
    []
  );

  const formatCode = useCallback((code: string): string => {
    const lines = code.split('\n');
    let indentLevel = 0;
    const indentSize = 4;

    return lines
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed === '') return '';
        if (trimmed.startsWith('else:') || trimmed.startsWith('elif ')) {
          indentLevel = Math.max(0, indentLevel - 1);
        }
        const indented = ' '.repeat(indentLevel * indentSize) + trimmed;
        if (trimmed.endsWith(':') && !trimmed.startsWith('#')) {
          indentLevel++;
        }
        return indented;
      })
      .join('\n');
  }, []);

  const addImports = useCallback((code: string): string => {
    const imports = [
      'from time import sleep',
      'import random',
      'import math',
      'from xplorebot import Robot, Display, WiFi, Bluetooth, RFID',
    ];
    return imports.join('\n') + '\n\n' + code;
  }, []);

  const addComments = useCallback(
    (code: string, blocks: BlockData[]): string => {
      const lines = code.split('\n');
      const blockMap = new Map(blocks.map((b) => [b.id, b.type]));
      const commentedLines = lines.map((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        for (const [id, type] of blockMap) {
          if (line.includes(id)) {
            switch (type) {
              case 'print':
                return `${line}  # Print message`;
              case 'move_forward':
                return `${line}  # Move robot forward`;
              case 'if':
                return `${line}  # Conditional`;
              case 'for':
                return `${line}  # Loop`;
            }
          }
        }
        return line;
      });
      return commentedLines.join('\n');
    },
    []
  );

  const addImportsToCode = useCallback(
    (code: string): string => {
      return addImports(code);
    },
    [addImports]
  );

  const addCommentsToCode = useCallback(
    (code: string, blocks: BlockData[]): string => {
      return addComments(code, blocks);
    },
    [addComments]
  );

  return {
    generateCode,
    generateBlockCode,
    formatCode,
    addImports,
    addComments,
  };
};

