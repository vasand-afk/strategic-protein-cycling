import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

export const Colors = {
  anabolic: '#00C896',
  autophagic: '#7B61FF',
  anabolicLight: '#E6FBF5',
  autophagicLight: '#F0ECFF',
  anabolicDark: '#009970',
  autophagicDark: '#5B41DF',
  protein: '#FF6B35',
  carbs: '#FFD166',
  fat: '#06D6A0',
  calories: '#EF476F',
  surface: '#FFFFFF',
  surfaceVariant: '#F5F5F5',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
};

export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.anabolic,
    secondary: Colors.autophagic,
    background: '#F8FAFB',
    surface: Colors.surface,
    onSurface: Colors.text,
    outline: Colors.border,
  },
};

export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.anabolic,
    secondary: Colors.autophagic,
    background: '#0F0F1A',
    surface: '#1A1A2E',
    onSurface: '#F0F0FF',
  },
};
