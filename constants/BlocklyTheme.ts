// Blockly theme configuration
// This theme is used when initializing Blockly in the WebView

export interface BlocklyThemeConfig {
  name: string;
  base: string;
  blockStyles: {
    [key: string]: {
      colourPrimary?: string;
      colourSecondary?: string;
      colourTertiary?: string;
      hat?: string;
    };
  };
  componentStyles: {
    workspaceBackgroundColour: string;
    toolboxBackgroundColour: string;
    toolboxForegroundColour: string;
    flyoutBackgroundColour: string;
    flyoutForegroundColour: string;
    flyoutOpacity: number;
    scrollbarColour: string;
    insertionMarkerColour: string;
    insertionMarkerOpacity: number;
    scrollbarOpacity: number;
    cursorColour: string;
    blackBackground: string;
  };
  fontStyle: {
    family: string;
  };
  startHats: boolean;
}

// Create a custom theme for scratch-like appearance
export const createCustomTheme = (): BlocklyThemeConfig => {
  const theme: BlocklyThemeConfig = {
    name: 'customTheme',
    base: 'classic',
    blockStyles: {
      basic_blocks: {
        colourPrimary: '#F15F25',
        hat: 'cap',
      },
      logic_blocks: {
        colourPrimary: '#d32f2f',
      },
      loop_blocks: {
        colourPrimary: '#1976d2',
        colourSecondary: '#1565c0',
        colourTertiary: '#0d47a1',
      },
      math_blocks: {
        colourPrimary: '#388e3c',
        colourSecondary: '#2e7d32',
        colourTertiary: '#1b5e20',
      },
      text_blocks: {
        colourPrimary: '#f57c00',
        colourSecondary: '#ef6c00',
        colourTertiary: '#e65100',
      },
      list_blocks: {
        colourPrimary: '#7b1fa2',
        colourSecondary: '#6a1b9a',
        colourTertiary: '#4a148c',
      },
      variable_blocks: {
        colourPrimary: '#c2185b',
        colourSecondary: '#ad1457',
        colourTertiary: '#880e4f',
      },
      procedure_blocks: {
        colourPrimary: '#0277bd',
        colourSecondary: '#01579b',
        colourTertiary: '#002f6c',
      },
    },
    componentStyles: {
      workspaceBackgroundColour: '#fff',
      toolboxBackgroundColour: '#f9f9f9',
      toolboxForegroundColour: '#333',
      flyoutBackgroundColour: '#f9f9f9',
      flyoutForegroundColour: '#333',
      flyoutOpacity: 1,
      scrollbarColour: '#c0c0c0',
      insertionMarkerColour: '#000',
      insertionMarkerOpacity: 0.3,
      scrollbarOpacity: 0.4,
      cursorColour: '#000',
      blackBackground: '#000',
    },
    fontStyle: {
      family: '"Helvetica Neue", "Segoe UI", Helvetica, sans-serif',
    },
    startHats: true,
  };

  return theme;
};

