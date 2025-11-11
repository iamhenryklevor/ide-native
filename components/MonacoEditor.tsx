import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface MonacoEditorProps {
  initialCode?: string;
  onCodeChange?: (code: string) => void;
  readOnly?: boolean;
  language?: string;
  theme?: 'vs-light' | 'vs-dark' | 'hc-black';
}

export interface MonacoEditorHandle {
  getValue: () => string;
  setValue: (value: string) => void;
  focus: () => void;
}

// Generate HTML content for Monaco Editor WebView
const generateMonacoHTML = (
  initialCode: string,
  readOnly: boolean,
  language: string,
  theme: string
) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Monaco Editor</title>
  <script src="https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js"></script>
  <style>
    body {
      margin: 0;
      padding: 0;
      overflow: hidden;
      font-family: "Helvetica Neue", "Segoe UI", Helvetica, sans-serif;
      background-color: #ffffff;
    }
    #monaco-container {
      width: 100%;
      height: 100vh;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    /* Custom Monaco Editor Styling */
    .monaco-editor {
      border-radius: 8px;
      overflow: hidden;
    }
    .monaco-editor .margin {
      background-color: #f8fafc;
    }
    .monaco-editor .line-numbers {
      color: #6b7280;
      font-weight: 500;
    }
    .monaco-editor .current-line {
      background-color: #f3f4f6;
    }
    .monaco-editor .selection {
      background-color: #dbeafe;
    }
    /* Custom scrollbar styling */
    .monaco-editor .scrollbar .slider {
      background-color: #d1d5db;
      border-radius: 4px;
    }
    .monaco-editor .scrollbar .slider:hover {
      background-color: #9ca3af;
    }
    /* Minimap styling */
    .monaco-editor .minimap {
      background-color: #f9fafb;
    }
  </style>
</head>
<body>
  <div id="monaco-container"></div>
  <script>
    let editor = null;
    const initialCode = ${JSON.stringify(initialCode)};
    const readOnly = ${readOnly};
    const language = ${JSON.stringify(language)};
    const theme = ${JSON.stringify(theme)};

    require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' } });
    
    require(['vs/editor/editor.main'], function () {
      editor = monaco.editor.create(document.getElementById('monaco-container'), {
        value: initialCode,
        language: language,
        theme: theme,
        fontSize: 16,
        fontFamily: 'Consolas, "Courier New", monospace',
        lineNumbers: 'on',
        automaticLayout: true,
        minimap: {
          enabled: true,
          size: 'proportional',
          side: 'right'
        },
        readOnly: readOnly,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        folding: true,
        showFoldingControls: 'always',
        lineHeight: 24,
        selectionHighlight: true,
        cursorBlinking: 'blink',
        cursorStyle: 'line',
        overviewRulerBorder: false,
        overviewRulerLanes: 0,
        scrollbar: {
          vertical: 'visible',
          horizontal: 'visible',
          verticalScrollbarSize: 14,
          horizontalScrollbarSize: 14,
          useShadows: false
        },
        bracketPairColorization: {
          enabled: true
        },
        guides: {
          indentation: true,
          bracketPairs: true
        }
      });

      // Add change listener
      editor.onDidChangeModelContent(() => {
        const code = editor.getValue();
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'codeChange',
          code: code
        }));
      });

      // Notify React Native that Monaco is ready
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'monacoReady'
      }));
    });

    // Handle messages from React Native
    window.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'setValue' && editor) {
          editor.setValue(data.value);
        } else if (data.type === 'getValue' && editor) {
          const code = editor.getValue();
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'value',
            code: code
          }));
        } else if (data.type === 'focus' && editor) {
          editor.focus();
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

const MonacoEditor = forwardRef<MonacoEditorHandle, MonacoEditorProps>(
  function MonacoEditor(
    {
      initialCode = '# ',
      onCodeChange,
      readOnly = false,
      language = 'python',
      theme = 'vs-light',
    },
    ref
  ) {
    const webViewRef = useRef<WebView>(null);
    const currentCodeRef = useRef(initialCode);

    useEffect(() => {
      currentCodeRef.current = initialCode;
    }, [initialCode]);

    const handleWebViewMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);

        switch (data.type) {
          case 'monacoReady':
            console.log('Monaco editor ready');
            break;
          case 'codeChange':
            if (data.code !== undefined) {
              currentCodeRef.current = data.code;
              if (onCodeChange) {
                onCodeChange(data.code);
              }
            }
            break;
          case 'value':
            if (data.code !== undefined) {
              currentCodeRef.current = data.code;
            }
            break;
        }
      } catch (error) {
        console.error('Error parsing WebView message:', error);
      }
    };

    useImperativeHandle(ref, () => ({
      getValue: () => {
        return currentCodeRef.current;
      },
      setValue: (value: string) => {
        if (webViewRef.current) {
          webViewRef.current.postMessage(
            JSON.stringify({ type: 'setValue', value })
          );
          currentCodeRef.current = value;
        }
      },
      focus: () => {
        if (webViewRef.current) {
          webViewRef.current.postMessage(JSON.stringify({ type: 'focus' }));
        }
      },
    }));

    // Update editor when initialCode changes
    useEffect(() => {
      if (webViewRef.current && initialCode !== currentCodeRef.current) {
        webViewRef.current.postMessage(
          JSON.stringify({ type: 'setValue', value: initialCode })
        );
        currentCodeRef.current = initialCode;
      }
    }, [initialCode]);

    const htmlContent = generateMonacoHTML(
      initialCode,
      readOnly,
      language,
      theme
    );

    return (
      <View style={styles.container}>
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
    );
  }
);

export default MonacoEditor;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minHeight: 400,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

