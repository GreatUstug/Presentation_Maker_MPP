// utils/htmlContentUtils.ts
export interface TextStyles {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  pdfFontFamily?: string; // Новое поле: PDF-совместимый шрифт
}

export interface RichTextContent {
  html: string;
  styles: TextStyles;
  plainText: string;
}

// Функция для получения PDF-совместимого шрифта
export function getSafePDFFont(fontFamily?: string): string {
  if (!fontFamily) return 'helvetica';

  const font = fontFamily.toLowerCase();

  const fontMapping: { [key: string]: string } = {
    'arial': 'helvetica',
    'helvetica': 'helvetica',
    'times': 'times',
    'times new roman': 'times',
    'courier': 'courier',
    'courier new': 'courier',
    'verdana': 'helvetica',
    'tahoma': 'helvetica',
    'georgia': 'times',
    'palatino': 'times',
    'garamond': 'times',
    'comic sans ms': 'helvetica',
    'impact': 'helvetica',
    'lucida sans unicode': 'helvetica',
    'lucida console': 'courier',
    'trebuchet ms': 'helvetica',
    'futura': 'helvetica',
    'roboto': 'helvetica',
    'open sans': 'helvetica',
    'lato': 'helvetica',
    'montserrat': 'helvetica',
    'poppins': 'helvetica',
    'raleway': 'helvetica',
    'ubuntu': 'helvetica',
    'playfair display': 'times',
    'oswald': 'helvetica',
    'source sans pro': 'helvetica',
    'pt sans': 'helvetica',
    'pt serif': 'times',
    'merriweather': 'times',
  };

  if (fontMapping[font]) {
    return fontMapping[font];
  }

  for (const [key, value] of Object.entries(fontMapping)) {
    if (font.includes(key)) {
      return value;
    }
  }

  const standardFonts = ['helvetica', 'times', 'courier'];
  for (const standardFont of standardFonts) {
    if (font.includes(standardFont)) {
      return standardFont;
    }
  }

  return 'helvetica';
}

// Безопасное преобразование HTML в текст
export function htmlToPlainText(html: string): string {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || '';
}

// Безопасное создание HTML из текста и стилей
export function createHtmlContent(text: string, styles: TextStyles = {}): string {
  let html = text;

  // Заменяем переносы строк на <br>
  html = html.replace(/\n/g, '<br>');

  // Применяем стили через теги
  if (styles.bold) html = `<strong>${html}</strong>`;
  if (styles.italic) html = `<em>${html}</em>`;
  if (styles.underline) html = `<u>${html}</u>`;

  // Создаем стили CSS
  const styleAttributes: string[] = [];

  if (styles.fontFamily) styleAttributes.push(`font-family: ${styles.fontFamily}`);
  if (styles.fontSize) styleAttributes.push(`font-size: ${styles.fontSize}px`);
  if (styles.color) styleAttributes.push(`color: ${styles.color}`);
  if (styles.backgroundColor) styleAttributes.push(`background-color: ${styles.backgroundColor}`);
  if (styles.textAlign) styleAttributes.push(`text-align: ${styles.textAlign}`);

  if (styleAttributes.length > 0) {
    html = `<span style="${styleAttributes.join('; ')}">${html}</span>`;
  }

  return html;
}

// Парсинг HTML для получения стилей
export function parseHtmlStyles(html: string): TextStyles {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  const firstElement = tempDiv.firstElementChild || tempDiv;
  const computedStyle = window.getComputedStyle(firstElement as Element);

  const styles: TextStyles = {};

  // Проверяем наличие тегов
  styles.bold = html.includes('<strong>') || html.includes('<b>') ||
    computedStyle.fontWeight === 'bold' ||
    computedStyle.fontWeight === '700';

  styles.italic = html.includes('<em>') || html.includes('<i>') ||
    computedStyle.fontStyle === 'italic';

  styles.underline = html.includes('<u>') ||
    computedStyle.textDecoration.includes('underline');

  // Получаем стили из computedStyle
  if (computedStyle.fontFamily && computedStyle.fontFamily !== 'initial') {
    styles.fontFamily = computedStyle.fontFamily.split(',')[0].replace(/['"]/g, '');
  }

  if (computedStyle.fontSize && computedStyle.fontSize !== 'initial') {
    const fontSize = parseFloat(computedStyle.fontSize);
    if (!isNaN(fontSize)) styles.fontSize = fontSize;
  }

  if (computedStyle.color && computedStyle.color !== 'initial') {
    styles.color = computedStyle.color;
  }

  if (computedStyle.backgroundColor && computedStyle.backgroundColor !== 'initial' &&
    computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
    styles.backgroundColor = computedStyle.backgroundColor;
  }

  if (computedStyle.textAlign && computedStyle.textAlign !== 'initial') {
    styles.textAlign = computedStyle.textAlign as TextStyles['textAlign'];
  }

  // Добавляем PDF-совместимый шрифт
  if (styles.fontFamily) {
    styles.pdfFontFamily = getSafePDFFont(styles.fontFamily);
  }

  return styles;
}

// Создание объекта RichTextContent
export function createRichTextContent(
  text: string,
  styles: TextStyles = {}
): RichTextContent {
  const html = createHtmlContent(text, styles);
  const plainText = htmlToPlainText(html);

  // Добавляем PDF-совместимый шрифт если его нет
  if (!styles.pdfFontFamily && styles.fontFamily) {
    styles.pdfFontFamily = getSafePDFFont(styles.fontFamily);
  }

  return {
    html,
    styles,
    plainText,
  };
}

// Сериализация и десериализация
export function serializeRichText(content: RichTextContent): string {
  return JSON.stringify(content);
}

export function deserializeRichText(serialized: string): RichTextContent | null {
  try {
    return JSON.parse(serialized);
  } catch (error) {
    console.error('Error deserializing rich text:', error);
    return null;
  }
}

// Безопасный рендеринг HTML
export function safeRenderHtml(html: string): string {
  // Удаляем опасные теги и атрибуты
  const sanitized = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/g, '')
    .replace(/on\w+='[^']*'/g, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '');

  return sanitized;
}

// Получение простого текста из RichTextContent
export function getPlainTextFromRichText(richTextContent?: string): string {
  if (!richTextContent) return '';

  try {
    const parsed = JSON.parse(richTextContent);
    return parsed.plainText || htmlToPlainText(parsed.html || '');
  } catch (error) {
    return richTextContent;
  }
}

export function updateHtmlStyles(html: string, newStyles: Partial<TextStyles>): string {
  const styles = parseHtmlStyles(html);
  const updatedStyles = { ...styles, ...newStyles };
  const plainText = htmlToPlainText(html);

  return createHtmlContent(plainText, updatedStyles);
}