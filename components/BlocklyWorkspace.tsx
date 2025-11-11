import { createCustomTheme } from '@/constants/BlocklyTheme';
import { useSerialMonitor } from '@/hooks/useSerialMonitor';
import { BlocklyGeneratorService } from '@/services/BlocklyGeneratorService';
import { getToolboxForBlockly } from '@/utils/toolboxLoader';
import { generateBlocklyBlocksJS } from '@/utils/blocklyBlocks';
import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import MonacoEditor, { MonacoEditorHandle } from './MonacoEditor';
import Navbar from './Navbar';
import SerialMonitor from './SerialMonitor';

interface BlocklyWorkspaceProps {
  onWorkspaceChange?: (workspace: any) => void;
  onCodeGenerated?: (code: string) => void;
}

export interface BlocklyWorkspaceHandle {
  toggleMonacoEditor: () => void;
  getCurrentCode: () => string;
  refreshCodeGeneration: () => string | null;
  getWorkspace: () => any;
  getBlockCount: () => number;
}

// Generate HTML content for Blockly WebView
const generateBlocklyHTML = (
  themeConfig: ReturnType<typeof createCustomTheme>,
  toolboxXML: string
) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Blockly Workspace</title>
  <script src="https://unpkg.com/blockly@10.0.0/blockly.min.js"></script>
  <script src="https://unpkg.com/blockly@10.0.0/blocks_compressed.js"></script>
  <script src="https://unpkg.com/blockly@10.0.0/python_compressed.js"></script>
  <script src="https://unpkg.com/blockly@10.0.0/msg/en.js"></script>
  <script src="https://unpkg.com/@blockly/field-colour@10.0.0/dist/index.js"></script>
  <style>
    body {
      margin: 0;
      padding: 0;
      overflow: hidden;
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      background-color: #f5f5f5;
    }
    #blocklyDiv {
      width: 100% !important;
      height: 100vh !important;
      background-color: #f5f5f5 !important;
      position: relative !important;
      overflow: visible !important;
    }
    .blocklyMainWorkspaceScrollbar {
      z-index: 30 !important;
    }
    .blocklyToolboxDiv svg {
      overflow: visible !important;
    }
    .blocklyFlyoutSVG {
      z-index: 50 !important;
      position: absolute !important;
      visibility: visible !important;
      display: block !important;
    }
    .blocklyFlyout {
      z-index: 50 !important;
    }
    .blocklyWorkspace {
      overflow: visible !important;
    }
    .blocklyBlockCanvas {
      overflow: visible !important;
    }
    .blocklyMainBackground {
      stroke: #ddd;
      stroke-width: 1;
      fill: #fff;
    }
    .blocklyGridPattern {
      stroke: #e0e0e0;
      stroke-width: 1;
    }
    .blocklyBlockSvg {
      filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.1));
    }
    .blocklyBlockSvg .blocklyPath {
      stroke-width: 2;
    }
    .blocklyText {
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      font-size: 14px;
      font-weight: 500;
    }
    .blocklyEditableText {
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      font-size: 14px;
    }
    .blocklyDropdownText {
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      font-size: 14px;
    }
    .blocklyNumberInput {
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      font-size: 14px;
      border-radius: 4px;
    }
    .blocklyFlyout {
      background-color: #f9f9f9 !important;
      border-radius: 8px !important;
      box-shadow: 2px 2px 8px rgba(0,0,0,0.1) !important;
      z-index: 50 !important;
      position: absolute !important;
      visibility: visible !important;
      display: block !important;
      overflow: visible !important;
    }
    .blocklyFlyoutBackground {
      fill: #f9f9f9 !important;
      stroke: #ddd !important;
      stroke-width: 1 !important;
    }
    .blocklyFlyoutButton {
      fill: #fff !important;
      stroke: #ccc !important;
    }
    .blocklyFlyoutButton:hover {
      fill: #e0e0e0 !important;
    }
    .blocklyScrollbarVertical, .blocklyScrollbarHorizontal {
      background-color: #f0f0f0;
      border-radius: 10px;
    }
    .blocklyScrollbarHandle {
      fill: #c0c0c0;
      border-radius: 5px;
    }
    .blocklyZoom {
      background-color: #fff;
      border-radius: 8px;
      box-shadow: 2px 2px 8px rgba(0,0,0,0.1);
    }
    .blocklyTrash {
      background-color: #fff;
      border-radius: 8px;
      box-shadow: 2px 2px 8px rgba(0,0,0,0.1);
    }
    .blocklyRenderedConnection {
      stroke-width: 2;
    }
    /* Toolbox styling from Toolbox.css */
    .blocklyToolboxDiv {
      width: 260px !important;
      background-color: #ffffff !important;
      border-right: 1px solid #e0e0e0 !important;
      overflow-y: auto !important;
      overflow-x: visible !important;
      font-family: "Segoe UI", "Helvetica Neue", sans-serif !important;
      z-index: 40 !important;
      position: relative !important;
      visibility: visible !important;
      display: block !important;
      color: #333 !important;
      user-select: none !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    .blocklyTreeRoot {
      padding: 0 !important;
      margin: 0 !important;
      list-style: none !important;
    }
    .blocklyTreeRow {
      display: flex !important;
      align-items: center !important;
      padding: 14px 10px !important;
      margin: 6px 10px !important;
      border-radius: 6px !important;
      box-sizing: border-box !important;
      cursor: pointer !important;
      user-select: none !important;
      transition: background-color 0.2s ease !important;
      gap: 10px !important;
      min-height: 48px !important;
      visibility: visible !important;
      overflow: visible !important;
    }
    .blocklyTreeRow.blocklyTreeSelected {
      background-color: #ffffff !important;
      border: 1px solid currentColor !important;
    }
    .blocklyToolboxCategoryLabel,
    .blocklyTreeLabel {
      font-size: 15px !important;
      font-weight: 500 !important;
      flex: 1 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      visibility: visible !important;
      display: block !important;
    }
    .blocklyLucideIcon {
      width: 20px !important;
      height: 20px !important;
      stroke: currentColor !important;
      color: inherit !important;
      display: inline-block !important;
      flex-shrink: 0 !important;
    }
    @media (max-width: 768px) {
      .blocklyToolboxDiv {
        width: 220px !important;
      }
      .blocklyTreeRow {
        padding: 12px 14px !important;
        gap: 8px !important;
      }
      .blocklyToolboxCategoryLabel {
        font-size: 14px !important;
      }
      .blocklyLucideIcon {
        width: 18px !important;
        height: 18px !important;
      }
    }
  </style>
</head>
<body>
  <div id="blocklyDiv"></div>
  <script>
    let workspace = null;
    let themeConfig = ${JSON.stringify(themeConfig)};

    // Icon map using Lucide SVGs (as raw strings)
    const iconMap = {
      'Circle': \`<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>\`,
      'Square': \`<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>\`,
      'Motion': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings-icon lucide-settings"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>\`,
      'List': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-icon lucide-list"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>\`,
      'Calculator': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calculator-icon lucide-calculator"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>\`,
      'ArrowLeftRight': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left-right-icon lucide-arrow-left-right"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>\`,
      'Repeat': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-repeat-icon lucide-repeat"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>\`,
      'Variable': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-variable-icon lucide-variable"><path d="M8 21s-4-3-4-9 4-9 4-9"/><path d="M16 3s4 3 4 9-4 9-4 9"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>\`,
      'Function': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-function-icon lucide-square-function"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3"/><path d="M9 11.2h5.7"/></svg>\`,
      'Display': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-smartphone-icon lucide-smartphone"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>\`,
      'Wifi': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-wifi-icon lucide-wifi"><path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/></svg>\`,
      'Bluetooth': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bluetooth-searching-icon lucide-bluetooth-searching"><path d="m7 7 10 10-5 5V2l5 5L7 17"/><path d="M20.83 14.83a4 4 0 0 0 0-5.66"/><path d="M18 12h.01"/></svg>\`,
      'RFID': \`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-scan-barcode-icon lucide-scan-barcode"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 7v10"/><path d="M12 7v10"/><path d="M17 7v10"/></svg>\`
    };

    // Custom Category class for styling toolbox categories
    class CustomCategory extends Blockly.ToolboxCategory {
      constructor(categoryDef, toolbox, opt_parent) {
        super(categoryDef, toolbox, opt_parent);
        this.iconDom_ = null;
      }

      createDom_() {
        const dom = super.createDom_();
        const label = dom.querySelector('.blocklyToolboxCategoryLabel');
        const row = this.rowDiv_;

        // Get icon key from category definition
        const iconKey = this.toolboxItemDef_?.icon || this.toolboxItemDef_?.name;

        if (row && label) {
          const iconSvgString = iconKey ? iconMap[iconKey] : undefined;
          if (iconSvgString) {
            const wrapper = document.createElement('span');
            wrapper.innerHTML = iconSvgString;
            const svg = wrapper.querySelector('svg');
            if (svg) {
              svg.style.marginRight = '8px';
              svg.classList.add('blocklyLucideIcon');
              svg.style.color = 'white'; // default icon color
              label.insertBefore(svg, label.firstChild);
              this.iconDom_ = svg;
            }
          }

          row.style.backgroundColor = this.colour_;
          row.style.borderRadius = '6px';
          row.style.border = 'none';
          row.style.boxSizing = 'border-box';

          label.style.color = 'white';
        }

        return dom;
      }

      addColourBorder_(colour) {
        if (this.rowDiv_) {
          this.rowDiv_.style.backgroundColor = colour;
          this.rowDiv_.style.borderRadius = '6px';
          this.rowDiv_.style.padding = '20px 16px';
          this.rowDiv_.style.margin = '6px 12px';
          this.rowDiv_.style.boxSizing = 'border-box';
          this.rowDiv_.style.display = 'flex';
          this.rowDiv_.style.alignItems = 'center';
          this.rowDiv_.style.gap = '8px';
        }
      }

      setSelected(isSelected) {
        if (!this.rowDiv_) return;

        const labelDom = this.rowDiv_.getElementsByClassName('blocklyToolboxCategoryLabel')[0];
        if (!labelDom) return;

        this.rowDiv_.style.borderRadius = '6px';
        this.rowDiv_.style.boxSizing = 'border-box';

        if (isSelected) {
          this.rowDiv_.style.backgroundColor = 'white';
          this.rowDiv_.style.border = \`1px solid \${this.colour_}\`;
          labelDom.style.color = this.colour_;
          if (this.iconDom_) this.iconDom_.style.color = this.colour_;
        } else {
          this.rowDiv_.style.backgroundColor = this.colour_;
          this.rowDiv_.style.border = 'none';
          labelDom.style.color = 'white';
          if (this.iconDom_) this.iconDom_.style.color = 'white';
        }

        if (this.htmlDiv_) {
          Blockly.utils.aria.setState(this.htmlDiv_, Blockly.utils.aria.State.SELECTED, isSelected);
        }
      }
    }

    // Load custom blocks
    ${generateBlocklyBlocksJS()}

    function initBlockly() {
      // Register the custom category with Blockly before creating workspace
      if (typeof Blockly !== 'undefined' && Blockly.registry) {
        try {
          Blockly.registry.register(
            Blockly.registry.Type.TOOLBOX_ITEM,
            Blockly.ToolboxCategory.registrationName,
            CustomCategory,
            true
          );
        } catch (e) {
          console.warn('Failed to register CustomCategory:', e);
        }
      }
      // Parse toolbox XML
      const toolboxXml = ${JSON.stringify(toolboxXML)};
      const parser = new DOMParser();
      const toolboxDoc = parser.parseFromString(toolboxXml, 'text/xml');
      const toolboxElement = toolboxDoc.documentElement;

      // Initialize Blockly
      workspace = Blockly.inject('blocklyDiv', {
        renderer: 'Zelos',
        theme: Blockly.Theme.defineTheme('customTheme', themeConfig),
        toolbox: toolboxElement,
        trashcan: true,
        grid: {
          spacing: 20,
          length: 3,
          colour: '#ccc',
          snap: true
        },
        zoom: {
          controls: true,
          wheel: true,
          startScale: 1.0,
          maxScale: 3,
          minScale: 0.3,
          scaleSpeed: 1.2
        },
        move: {
          scrollbars: {
            horizontal: true,
            vertical: true
          },
          drag: true,
          wheel: true
        },
        toolboxPosition: 'start',
        horizontalLayout: false
      });

      // Ensure toolbox and flyout are visible
      setTimeout(() => {
        const toolbox = workspace.getToolbox();
        if (toolbox) {
          const toolboxDiv = document.querySelector('.blocklyToolboxDiv');
          if (toolboxDiv) {
            toolboxDiv.style.visibility = 'visible';
            toolboxDiv.style.display = 'block';
            toolboxDiv.style.zIndex = '40';
          }
        }
        
        // Ensure flyout is visible when category is selected
        const flyout = workspace.getFlyout();
        if (flyout) {
          flyout.autoClose = false;
        }
      }, 100);

      // Add workspace change listener
      workspace.addChangeListener(() => {
        try {
          // Generate raw Python code
          let rawCode = Blockly.Python.workspaceToCode(workspace);
          
          // Process the code (add imports, format, etc.)
          // This mirrors BlocklyGeneratorService.processPythonCode
          const cleanedCode = rawCode.trim();
          const hasTimeImport = cleanedCode.includes('from time import sleep');
          const defaultImports = hasTimeImport ? '' : 'from time import sleep\\n';
          
          let processedCode = cleanedCode;
          if (!processedCode || processedCode === '# No code generated') {
            processedCode = defaultImports + '# No code generated\\npass';
          } else {
            processedCode = defaultImports + cleanedCode;
          }
          
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'codeGenerated',
            code: processedCode,
            rawCode: rawCode
          }));
        } catch (error) {
          console.error('Error generating code:', error);
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'codeGenerated',
            code: '# Error generating code\\nfrom time import sleep\\nprint("Error occurred")',
            rawCode: ''
          }));
        }
      });

      // Notify React Native that Blockly is ready
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'blocklyReady'
      }));
    }

    // Wait for Blockly to load
    if (typeof Blockly !== 'undefined') {
      initBlockly();
    } else {
      window.addEventListener('load', initBlockly);
    }

    // Handle messages from React Native
    window.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'getCode') {
          if (workspace) {
            const code = Blockly.Python.workspaceToCode(workspace);
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'code',
              code: code
            }));
          }
        }
      } catch (error) {
        console.error('Error handling message:', error);
      }
    });
  </script>
</body>
</html>
  `;
};

const BlocklyWorkspace = forwardRef<BlocklyWorkspaceHandle, BlocklyWorkspaceProps>(
  function BlocklyWorkspace({ onWorkspaceChange, onCodeGenerated }, ref) {
    const webViewRef = useRef<WebView>(null);
    const mountedRef = useRef(true);
  const [generatedCode, setGeneratedCode] = useState<string>(`# Welcome to XPLORE IDE!
# Add blocks to the workspace to generate Python code

from time import sleep

print("Ready to code!")`);
  const [showMonacoEditor, setShowMonacoEditor] = useState(false);
  const monacoEditorRef = useRef<MonacoEditorHandle>(null);

    // Serial connection state - shared between Navbar and SerialMonitor
    const {
      isConnected,
      connect,
      disconnect,
      runCode,
      stopCode,
      isRunning,
      error,
      clearError,
      messages,
      isAutoScroll,
    } = useSerialMonitor();

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    const handleWebViewMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        
        switch (data.type) {
          case 'blocklyReady':
            console.log('Blockly workspace ready');
            break;
          case 'codeGenerated':
            if (data.code) {
              // Process code using BlocklyGeneratorService
              const processedCode = BlocklyGeneratorService.processPythonCode(
                data.rawCode || data.code
              );
              setGeneratedCode(processedCode);
              if (onCodeGenerated) {
                onCodeGenerated(processedCode);
              }
            }
            break;
          case 'code':
            if (data.code) {
              const processedCode = BlocklyGeneratorService.processPythonCode(data.code);
              setGeneratedCode(processedCode);
            }
            break;
        }
      } catch (error) {
        console.error('Error parsing WebView message:', error);
      }
    };

    const toggleMonacoEditor = () => {
      setShowMonacoEditor(!showMonacoEditor);
      if (!showMonacoEditor && monacoEditorRef.current) {
        // Update Monaco editor with current code when showing
        monacoEditorRef.current.setValue(generatedCode);
      }
    };

    const getCurrentCode = () => {
      // If Monaco editor is open, get code from it
      if (showMonacoEditor && monacoEditorRef.current) {
        return monacoEditorRef.current.getValue();
      }
      return generatedCode;
    };

    const refreshCodeGeneration = () => {
      if (webViewRef.current) {
        webViewRef.current.postMessage(
          JSON.stringify({ type: 'getCode' })
        );
        return generatedCode;
      }
      return null;
    };

    const getWorkspace = () => {
      // In WebView implementation, workspace is not directly accessible
      // Return a proxy object or null
      return null;
    };

    const getBlockCount = () => {
      // Block count would need to be tracked via WebView messages
      return 0;
    };

    useImperativeHandle(ref, () => ({
      toggleMonacoEditor,
      getCurrentCode,
      refreshCodeGeneration,
      getWorkspace,
      getBlockCount,
    }));

    const themeConfig = createCustomTheme();
    const toolboxXML = getToolboxForBlockly();
    const htmlContent = generateBlocklyHTML(themeConfig, toolboxXML);

    return (
      <View style={styles.container}>
        <Navbar
          blocklyRef={ref as any}
          isConnected={isConnected}
          connect={connect}
          disconnect={disconnect}
          runCode={runCode}
          stopCode={stopCode}
          isRunning={isRunning}
          error={error}
          clearError={clearError}
        />
        <View style={styles.workspace}>
          <WebView
            ref={webViewRef}
            source={{ html: htmlContent }}
            style={styles.webview}
            onMessage={handleWebViewMessage}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['*']}
            mixedContentMode="always"
          />
        </View>
        <SerialMonitor
          isConnected={isConnected}
          connect={connect}
          disconnect={disconnect}
          isRunning={isRunning}
          error={error}
          clearError={clearError}
          messages={messages}
          isAutoScroll={isAutoScroll}
        />
        {/* Monaco Editor Panel */}
        {showMonacoEditor && (
          <View style={styles.monacoSection}>
            <MonacoEditor
              ref={monacoEditorRef}
              initialCode={generatedCode}
              onCodeChange={(code) => {
                setGeneratedCode(code);
                if (onCodeGenerated) {
                  onCodeGenerated(code);
                }
              }}
              readOnly={false}
              language="python"
              theme="vs-light"
            />
          </View>
        )}
      </View>
    );
  }
);

export default BlocklyWorkspace;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#f5f5f5',
  },
  workspace: {
    flex: 1,
    width: '100%',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  monacoSection: {
    position: 'absolute',
    top: 60,
    right: 0,
    height: '100%',
    width: '33.33%',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    borderLeftWidth: 1,
    borderLeftColor: '#d1d5db',
  },
});

