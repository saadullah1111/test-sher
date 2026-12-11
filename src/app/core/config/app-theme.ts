import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const AppTheme = definePreset(Aura, {
  primitive: {
    borderRadius: {
      xs: '12px',
      sm: '12px',
      md: '12px',
      lg: '12px',
      xl: '12px',
    },
  },
  semantic: {
    primary: {
      50: '#eef5fc',
      100: '#ddecff',
      200: '#c3ddfa',
      300: '#9bc4ef',
      400: '#5f96d4',
      500: '#1e65bd',
      600: '#1a56a3',
      700: '#164989',
      800: '#123b70',
      900: '#0f315b',
      950: '#0b2342',
    },
    highlight: {
      background: '#ddecff',
      focusBackground: '#c3ddfa',
      color: '#164989',
      focusColor: '#123b70',
    },
    colorScheme: {
      light: {
        primary: {
          color: '{primary.500}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.600}',
          activeColor: '{primary.700}',
        },
        content: {
          borderColor: '#e2e8f0',
        },
        formField: {
          borderColor: '#e2e8f0',
          hoverBorderColor: '#9b9b9b',
          focusBorderColor: '{primary.color}',
          fontSize: '0.875rem',
        },
      },
    },
  },
});
