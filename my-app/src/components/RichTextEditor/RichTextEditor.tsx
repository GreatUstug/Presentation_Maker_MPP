// components/RichTextEditor/RichTextEditor.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import styles from './RichTextEditor.module.css';
import type { TextElement } from '../../types/slideContent.ts';
import {
  serializeRichText,
  deserializeRichText,
  safeRenderHtml
} from '../../utils/htmlContentUtils';
import type {TextStyles} from "../../utils/htmlContentUtils";

interface RichTextEditorProps {
  element: TextElement;
  onSave: (updates: Partial<TextElement>) => void;
  onClose: () => void;
  isOpen: boolean;
}

const FONT_FAMILIES = [
  'Arial', 'Helvetica', 'Times New Roman', 'Georgia',
  'Courier New', 'Verdana', 'Tahoma', 'Trebuchet MS',
  'Palatino', 'Garamond', 'Comic Sans MS', 'Impact',
  'Lucida Sans Unicode', 'Lucida Console', 'Roboto',
  'Open Sans', 'Lato', 'Montserrat', 'Poppins',
  'Raleway', 'Ubuntu', 'Playfair Display', 'Oswald',
  'Source Sans Pro', 'PT Sans', 'PT Serif', 'Merriweather'
];

const normalizeColor = (color: string): string => {
  if (!color || color === 'transparent') {
    return '#ffffff';
  }

  if (color.startsWith('#') && (color.length === 4 || color.length === 7)) {
    return color;
  }

  const colorMap: Record<string, string> = {
    'transparent': '#ffffff',
    'black': '#000000',
    'white': '#ffffff',
    'red': '#ff0000',
    'green': '#00ff00',
    'blue': '#0000ff',
    'yellow': '#ffff00',
    'cyan': '#00ffff',
    'magenta': '#ff00ff',
    'gray': '#808080',
    'grey': '#808080',
    'silver': '#c0c0c0',
    'maroon': '#800000',
    'olive': '#808000',
    'purple': '#800080',
    'teal': '#008080',
    'navy': '#000080',
    'orange': '#ffa500',
    'pink': '#ffc0cb',
    'brown': '#a52a2a',
  };

  const normalized = color.toLowerCase().trim();
  return colorMap[normalized] || '#000000';
};

const isTransparentColor = (color: string): boolean => {
  return !color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
};

const RichTextEditor: React.FC<RichTextEditorProps> = ({
                                                         element,
                                                         onSave,
                                                         onClose,
                                                         isOpen
                                                       }) => {
  const { t } = useTranslation(); // Добавить
  const editorRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [text, setText] = useState(element.content || '');
  const [fontFamily, setFontFamily] = useState(element.fontFamily || 'Arial');
  const [fontSize, setFontSize] = useState(element.fontSize || 24);
  const [color, setColor] = useState(normalizeColor(element.color || '#000000'));
  const [backgroundColor, setBackgroundColor] = useState(
    isTransparentColor(element.backgroundColor || 'transparent')
      ? '#ffffff'
      : normalizeColor(element.backgroundColor || '#ffffff')
  );
  const [isBackgroundTransparent, setIsBackgroundTransparent] = useState(
    isTransparentColor(element.backgroundColor || 'transparent')
  );
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left');

  const [activeStyles, setActiveStyles] = useState<{
    bold: boolean;
    italic: boolean;
    underline: boolean;
  }>({
    bold: false,
    italic: false,
    underline: false,
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (isOpen && editorRef.current) {
      setHasChanges(false);

      setTimeout(() => {
        editorRef.current?.focus();
        editorRef.current.innerHTML = '';

        if (element.richTextContent) {
          try {
            const richContent = deserializeRichText(element.richTextContent);
            if (richContent?.html) {
              editorRef.current.innerHTML = safeRenderHtml(richContent.html);

              if (richContent.styles) {
                setFontFamily(richContent.styles.fontFamily || element.fontFamily || 'Arial');
                setFontSize(richContent.styles.fontSize || element.fontSize || 24);
                setColor(normalizeColor(richContent.styles.color || element.color || '#000000'));

                const bgColor = richContent.styles.backgroundColor || element.backgroundColor;
                const isTransparent = isTransparentColor(bgColor);
                setIsBackgroundTransparent(isTransparent);
                setBackgroundColor(isTransparent ? '#ffffff' : normalizeColor(bgColor || '#ffffff'));

                setTextAlign(richContent.styles.textAlign || 'left');
                setActiveStyles({
                  bold: !!richContent.styles.bold,
                  italic: !!richContent.styles.italic,
                  underline: !!richContent.styles.underline,
                });
              }
            } else {
              editorRef.current.textContent = element.content;
            }
          } catch (error) {
            console.error('Error loading rich text:', error);
            editorRef.current.textContent = element.content;
          }
        } else {
          editorRef.current.textContent = element.content;
          setFontFamily(element.fontFamily || 'Arial');
          setFontSize(element.fontSize || 24);
          setColor(normalizeColor(element.color || '#000000'));

          const bgColor = element.backgroundColor;
          const isTransparent = isTransparentColor(bgColor);
          setIsBackgroundTransparent(isTransparent);
          setBackgroundColor(isTransparent ? '#ffffff' : normalizeColor(bgColor || '#ffffff'));
        }

        setText(editorRef.current.textContent || '');
      }, 100);
    }
  }, [isOpen, element]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        if (hasChanges) {
          if (window.confirm(t('richTextEditor.unsavedChangesConfirm'))) { /* Добавить перевод */
            handleSave();
          } else {
            onClose();
          }
        } else {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, hasChanges, t, onClose]);

  const getCurrentSelectionStyles = useCallback((): typeof activeStyles => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return activeStyles;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer as HTMLElement;

    const newStyles = { ...activeStyles };
    newStyles.bold = false;
    newStyles.italic = false;
    newStyles.underline = false;

    let currentElement: HTMLElement | null = container.nodeType === 3
      ? container.parentElement
      : container as HTMLElement;

    while (currentElement && currentElement !== editorRef.current) {
      if (currentElement.tagName === 'STRONG' || currentElement.tagName === 'B') {
        newStyles.bold = true;
      }
      if (currentElement.tagName === 'EM' || currentElement.tagName === 'I') {
        newStyles.italic = true;
      }
      if (currentElement.tagName === 'U') {
        newStyles.underline = true;
      }
      if (currentElement.style.fontWeight === 'bold' || currentElement.style.fontWeight === '700') {
        newStyles.bold = true;
      }
      if (currentElement.style.fontStyle === 'italic') {
        newStyles.italic = true;
      }
      if (currentElement.style.textDecoration.includes('underline')) {
        newStyles.underline = true;
      }

      currentElement = currentElement.parentElement;
    }

    return newStyles;
  }, [activeStyles]);

  const applyStyle = useCallback((style: 'bold' | 'italic' | 'underline') => {
    document.execCommand(style);
    setHasChanges(true);

    setTimeout(() => {
      const styles = getCurrentSelectionStyles();
      setActiveStyles(styles);
    }, 0);
  }, [getCurrentSelectionStyles]);

  const applyAlignment = useCallback((alignment: 'left' | 'center' | 'right' | 'justify') => {
    document.execCommand('justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1));
    setTextAlign(alignment);
    setHasChanges(true);
  }, []);

  const applyColor = useCallback((newColor: string) => {
    const normalizedColor = normalizeColor(newColor);
    document.execCommand('foreColor', false, normalizedColor);
    setColor(normalizedColor);
    setHasChanges(true);
  }, []);

  const applyBackgroundColor = useCallback((newColor: string) => {
    const normalizedColor = normalizeColor(newColor);
    const finalColor = isBackgroundTransparent ? 'transparent' : normalizedColor;
    document.execCommand('backColor', false, finalColor);
    setBackgroundColor(normalizedColor);
    setHasChanges(true);
  }, [isBackgroundTransparent]);

  const toggleTransparentBackground = useCallback(() => {
    const newTransparentState = !isBackgroundTransparent;
    setIsBackgroundTransparent(newTransparentState);
    const finalColor = newTransparentState ? 'transparent' : backgroundColor;
    document.execCommand('backColor', false, finalColor);
    setHasChanges(true);
  }, [isBackgroundTransparent, backgroundColor]);

  const applyFontFamily = useCallback((font: string) => {
    document.execCommand('fontName', false, font);
    setFontFamily(font);
    setHasChanges(true);
  }, []);

  const applyFontSize = useCallback((size: number) => {
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      document.execCommand('fontSize', false, '7');
      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;

      if (container.nodeType === 3 && container.parentElement) {
        const span = document.createElement('span');
        span.style.fontSize = `${size}px`;
        range.surroundContents(span);
      }
    } else {
      if (editorRef.current) {
        editorRef.current.style.fontSize = `${size}px`;
      }
    }

    setFontSize(size);
    setHasChanges(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!editorRef.current) return;

    const html = editorRef.current.innerHTML;
    const plainText = editorRef.current.textContent || '';
    const finalBackgroundColor = isBackgroundTransparent ? 'transparent' : backgroundColor;

    const styles: TextStyles = {
      bold: activeStyles.bold,
      italic: activeStyles.italic,
      underline: activeStyles.underline,
      fontFamily,
      fontSize,
      color,
      backgroundColor: finalBackgroundColor,
      textAlign,
    };

    const richTextContent = serializeRichText({
      html: safeRenderHtml(html),
      styles,
      plainText,
    });

    const updates: Partial<TextElement> = {
      content: plainText,
      richTextContent,
      fontFamily,
      fontSize,
      color,
      backgroundColor: finalBackgroundColor,
      width: element.width,
      height: element.height,
      date_updated: Date.now()
    };

    setHasChanges(false);
    onSave(updates);
    onClose();
  }, [
    activeStyles, fontFamily, fontSize, color, backgroundColor,
    isBackgroundTransparent, textAlign, element.width, element.height,
    onSave, onClose
  ]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    setText(editorRef.current.textContent || '');
    setHasChanges(true);
    const styles = getCurrentSelectionStyles();
    setActiveStyles(styles);
  }, [getCurrentSelectionStyles]);

  const handleCancel = useCallback(() => {
    if (hasChanges) {
      if (window.confirm(t('richTextEditor.cancelConfirm'))) { /* Добавить перевод */
        onClose();
      }
    } else {
      onClose();
    }
  }, [hasChanges, t, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.header}>
          <h3>{t('richTextEditor.title')}</h3> {/* Добавить перевод */}
          <button
            className={styles.closeButton}
            onClick={handleCancel}
          >
            ×
          </button>
        </div>

        <div className={styles.toolbar}>
          {/* Font Family */}
          <div className={styles.toolbarGroup}>
            <label>{t('richTextEditor.font')}:</label> {/* Добавить перевод */}
            <select
              className={styles.toolbarSelect}
              value={fontFamily}
              onChange={(e) => applyFontFamily(e.target.value)}
              style={{ fontFamily: fontFamily }}
            >
              {FONT_FAMILIES.map(font => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          {/* Font Size */}
          <div className={styles.toolbarGroup}>
            <label>{t('richTextEditor.size')}:</label> {/* Добавить перевод */}
            <input
              type="number"
              min="8"
              max="72"
              value={fontSize}
              onChange={(e) => applyFontSize(parseInt(e.target.value) || 24)}
              className={styles.fontSizeInput}
            />
          </div>

          {/* Color Picker */}
          <div className={styles.toolbarGroup}>
            <label>{t('richTextEditor.textColor')}:</label> {/* Добавить перевод */}
            <input
              type="color"
              value={color}
              onChange={(e) => applyColor(e.target.value)}
              className={styles.colorPicker}
            />
          </div>

          {/* Background Color */}
          <div className={styles.toolbarGroup}>
            <label>{t('richTextEditor.background')}:</label> {/* Добавить перевод */}
            <button
              className={`${styles.toolbarButton} ${isBackgroundTransparent ? styles.active : ''}`}
              onClick={toggleTransparentBackground}
              title={isBackgroundTransparent ? t('richTextEditor.transparentBg') : t('richTextEditor.coloredBg')} /* Добавить перевод */
            >
              {isBackgroundTransparent ? '✓' : '□'}
            </button>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => applyBackgroundColor(e.target.value)}
              className={styles.colorPicker}
              disabled={isBackgroundTransparent}
              title={isBackgroundTransparent ? t('richTextEditor.transparentActive') : t('richTextEditor.selectBgColor')} /* Добавить перевод */
              style={{ opacity: isBackgroundTransparent ? 0.5 : 1 }}
            />
          </div>

          {/* Style Buttons */}
          <div className={styles.toolbarGroup}>
            <button
              className={`${styles.toolbarButton} ${activeStyles.bold ? styles.active : ''}`}
              onClick={() => applyStyle('bold')}
              title={t('richTextEditor.bold')} /* Добавить перевод */
            >
              <strong>B</strong>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.italic ? styles.active : ''}`}
              onClick={() => applyStyle('italic')}
              title={t('richTextEditor.italic')} /* Добавить перевод */
            >
              <em>I</em>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.underline ? styles.active : ''}`}
              onClick={() => applyStyle('underline')}
              title={t('richTextEditor.underline')} /* Добавить перевод */
            >
              <u>U</u>
            </button>
          </div>

          {/* Alignment Buttons */}
          <div className={styles.toolbarGroup}>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'left' ? styles.active : ''}`}
              onClick={() => applyAlignment('left')}
              title={t('richTextEditor.alignLeft')} /* Добавить перевод */
            >
              ⎌
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'center' ? styles.active : ''}`}
              onClick={() => applyAlignment('center')}
              title={t('richTextEditor.alignCenter')} /* Добавить перевод */
            >
              ⎈
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'right' ? styles.active : ''}`}
              onClick={() => applyAlignment('right')}
              title={t('richTextEditor.alignRight')} /* Добавить перевод */
            >
              ⎋
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'justify' ? styles.active : ''}`}
              onClick={() => applyAlignment('justify')}
              title={t('richTextEditor.alignJustify')} /* Добавить перевод */
            >
              ☰
            </button>
          </div>

          {/* Text Format */}
          <div className={styles.toolbarGroup}>
            <label>{t('richTextEditor.format')}:</label> {/* Добавить перевод */}
            <select
              className={styles.toolbarSelect}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'h1' || value === 'h2' || value === 'h3' || value === 'p') {
                  document.execCommand('formatBlock', false, `<${value}>`);
                  setHasChanges(true);
                }
              }}
              defaultValue="p"
            >
              <option value="p">{t('richTextEditor.paragraph')}</option> {/* Добавить перевод */}
              <option value="h1">{t('richTextEditor.heading1')}</option> {/* Добавить перевод */}
              <option value="h2">{t('richTextEditor.heading2')}</option> {/* Добавить перевод */}
              <option value="h3">{t('richTextEditor.heading3')}</option> {/* Добавить перевод */}
            </select>
          </div>
        </div>

        <div className={styles.editorContainer}>
          <div
            ref={editorRef}
            className={styles.editor}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            style={{
              fontFamily,
              fontSize: `${fontSize}px`,
              color,
              backgroundColor: isBackgroundTransparent ? 'transparent' : backgroundColor,
              textAlign,
              minHeight: '200px',
              border: '1px solid #ccc',
            }}
            placeholder={t('richTextEditor.placeholder')} /* Добавить перевод */
          />
        </div>

        <div className={styles.footer}>
          <div className={styles.statusBar}>
            <div className={styles.charCount}>
              {t('richTextEditor.characters')}: {text.length} {/* Добавить перевод */}
            </div>
            {hasChanges && (
              <div className={styles.unsavedChanges}>
                ● {t('richTextEditor.unsavedChanges')} {/* Добавить перевод */}
              </div>
            )}
          </div>
          <div className={styles.footerButtons}>
            <button className={styles.cancelButton} onClick={handleCancel}>
              {t('app.cancel')} {/* Добавить перевод */}
            </button>
            <button className={styles.saveButton} onClick={handleSave}>
              {t('app.save')} {/* Добавить перевод */}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RichTextEditor;