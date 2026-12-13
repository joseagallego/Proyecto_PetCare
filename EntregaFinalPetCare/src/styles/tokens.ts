/**
 * Tokens de diseño tomados del styles.css del prototipo (variables :root).
 * global.css contiene la hoja del prototipo; este archivo los expone a TypeScript.
 */
export const colors = {
  primary: '#FFC107', // Amarillo mostaza/dorado
  primaryDark: '#E0A800',
  orangeHeader: '#EE9B54', // Cabeceras y paneles de filtros
  orangeCard: '#E68A3E',
  secondary: '#E1F5FE', // Azul pastel
  inputBg: '#F3DF9B', // Inputs crema superpuestos a la ilustración
  cardGray: '#ECECEC',
  pillCream: '#F8E7B4', // Pestañas y píldoras
  teal: '#2E7D8B', // Subtítulos y enlaces de usuario
  bgMain: '#FFFFFF',
  textMain: '#333333',
  textMuted: '#666666',
  border: '#E0E0E0',
} as const;

export const typography = { family: "'Poppins', sans-serif" } as const;

/** Ancho del marco "Android Grande" del prototipo. */
export const frameMaxWidth = 390;

export type ColorToken = keyof typeof colors;
