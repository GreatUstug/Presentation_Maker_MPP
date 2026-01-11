// components/RichTextEditor/RichTextEditor.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import styles from './RichTextEditor.module.css';
import type { TextElement } from '../../types/slideContent.ts';
import {
  createRichTextContent,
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

const RichTextEditor: React.FC<RichTextEditorProps> = ({
                                                         element,
                                                         onSave,
                                                         onClose,
                                                         isOpen
                                                       }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [text, setText] = useState(element.content || '');
  const [fontFamily, setFontFamily] = useState(element.fontFamily || 'Arial');
  const [fontSize, setFontSize] = useState(element.fontSize || 24);
  const [color, setColor] = useState(element.color || '#000000');
  const [backgroundColor, setBackgroundColor] = useState(element.backgroundColor || 'transparent');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left');

  // Состояние для активных стилей
  const [activeStyles, setActiveStyles] = useState<{
    bold: boolean;
    italic: boolean;
    underline: boolean;
  }>({
    bold: false,
    italic: false,
    underline: false,
  });

  // Инициализация редактора
  useEffect(() => {
    if (isOpen && editorRef.current) {
      setTimeout(() => {
        editorRef.current?.focus();

        // Восстанавливаем содержимое из richTextContent или plain text
        if (element.richTextContent) {
          try {
            const richContent = deserializeRichText(element.richTextContent);
            if (richContent?.html) {
              editorRef.current.innerHTML = safeRenderHtml(richContent.html);

              // Восстанавливаем стили
              if (richContent.styles) {
                setFontFamily(richContent.styles.fontFamily || element.fontFamily || 'Arial');
                setFontSize(richContent.styles.fontSize || element.fontSize || 24);
                setColor(richContent.styles.color || element.color || '#000000');
                setBackgroundColor(richContent.styles.backgroundColor || element.backgroundColor || 'transparent');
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
        }

        // Обновляем текст
        setText(editorRef.current.textContent || '');
      }, 100);
    }
  }, [isOpen, element]);

  // Обработка клика вне модального окна
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        handleSave();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Получение текущего выделения и стилей
  const getCurrentSelectionStyles = useCallback((): typeof activeStyles => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return activeStyles;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer as HTMLElement;

    const newStyles = { ...activeStyles };

    // Проверяем стили в родительских элементах
    let currentElement: HTMLElement | null = container.nodeType === 3
      ? container.parentElement
      : container as HTMLElement;

    while (currentElement) {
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

  // Применение стиля к выделенному тексту
  const applyStyle = useCallback((style: 'bold' | 'italic' | 'underline') => {
    document.execCommand(style);
    const styles = getCurrentSelectionStyles();
    setActiveStyles(styles);
  }, [getCurrentSelectionStyles]);

  // Применение выравнивания
  const applyAlignment = useCallback((alignment: 'left' | 'center' | 'right' | 'justify') => {
    document.execCommand('justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1));
    setTextAlign(alignment);
  }, []);

  // Применение цвета текста
  const applyColor = useCallback((newColor: string) => {
    document.execCommand('foreColor', false, newColor);
    setColor(newColor);
  }, []);

  // Применение цвета фона
  const applyBackgroundColor = useCallback((newColor: string) => {
    document.execCommand('backColor', false, newColor);
    setBackgroundColor(newColor);
  }, []);

  // Применение шрифта
  const applyFontFamily = useCallback((font: string) => {
    document.execCommand('fontName', false, font);
    setFontFamily(font);
  }, []);

  // Применение размера шрифта
  const applyFontSize = useCallback((size: number) => {
    const sizeInPt = Math.round(size * 0.75);
    document.execCommand('fontSize', false, '7');

    // Устанавливаем конкретный размер через обертку
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontSize = `${size}px`;

      try {
        range.surroundContents(span);
      } catch (error) {
        // Если не удалось обернуть содержимое, применяем стиль к родительскому элементу
        const parent = range.commonAncestorContainer.parentElement;
        if (parent) {
          parent.style.fontSize = `${size}px`;
        }
      }
    }

    setFontSize(size);
  }, []);

  // Сохранение
  const handleSave = useCallback(() => {
    if (!editorRef.current) return;

    // Получаем HTML содержимое
    const html = editorRef.current.innerHTML;
    const plainText = editorRef.current.textContent || '';

    // Создаем объект со стилями
    const styles: TextStyles = {
      bold: activeStyles.bold,
      italic: activeStyles.italic,
      underline: activeStyles.underline,
      fontFamily,
      fontSize,
      color,
      backgroundColor,
      textAlign,
    };

    // Создаем rich text content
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
      backgroundColor,
      date_updated: Date.now()
    };

    onSave(updates);
    onClose();
  }, [
    activeStyles, fontFamily, fontSize, color, backgroundColor, textAlign,
    onSave, onClose
  ]);

  // Обработка ввода текста
  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    setText(editorRef.current.textContent || '');

    // Обновляем активные стили
    const styles = getCurrentSelectionStyles();
    setActiveStyles(styles);
  }, [getCurrentSelectionStyles]);

  // Обработка нажатий клавиш
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Сохраняем при Ctrl+S
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    // Закрываем при Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
    // Применяем стили при комбинациях клавиш
    if (e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          applyStyle('bold');
          break;
        case 'i':
          e.preventDefault();
          applyStyle('italic');
          break;
        case 'u':
          e.preventDefault();
          applyStyle('underline');
          break;
      }
    }
  }, [handleSave, onClose, applyStyle]);

  const fontFamilies = [
    'Arial',
    'Helvetica',
    'Times New Roman',
    'Georgia',
    'Courier New',
    'Verdana',
    'Tahoma',
    'Trebuchet MS',
    'Palatino',
    'Garamond',
    'Comic Sans MS',
    'Impact',
    'Lucida Sans Unicode',
    'Lucida Console'
  ];

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.toolbar}>
          {/* Font Family */}
          <select
            className={styles.toolbarSelect}
            value={fontFamily}
            onChange={(e) => applyFontFamily(e.target.value)}
          >
            {fontFamilies.map(font => (
              <option key={font} value={font} style={{ fontFamily: font }}>
                {font}
              </option>
            ))}
          </select>

          {/* Font Size */}
          <div className={styles.toolbarGroup}>
            <label>Size:</label>
            <input
              type="number"
              min="8"
              max="72"
              value={fontSize}
              onChange={(e) => applyFontSize(parseInt(e.target.value))}
              className={styles.fontSizeInput}
            />
          </div>

          {/* Color Picker */}
          <div className={styles.toolbarGroup}>
            <label>Text Color:</label>
            <input
              type="color"
              value={color}
              onChange={(e) => applyColor(e.target.value)}
              className={styles.colorPicker}
            />
          </div>

          {/* Background Color */}
          <div className={styles.toolbarGroup}>
            <label>BG Color:</label>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => applyBackgroundColor(e.target.value)}
              className={styles.colorPicker}
            />
          </div>

          {/* Style Buttons */}
          <div className={styles.toolbarGroup}>
            <button
              className={`${styles.toolbarButton} ${activeStyles.bold ? styles.active : ''}`}
              onClick={() => applyStyle('bold')}
              title="Bold (Ctrl+B)"
            >
              <strong>B</strong>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.italic ? styles.active : ''}`}
              onClick={() => applyStyle('italic')}
              title="Italic (Ctrl+I)"
            >
              <em>I</em>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.underline ? styles.active : ''}`}
              onClick={() => applyStyle('underline')}
              title="Underline (Ctrl+U)"
            >
              <u>U</u>
            </button>
          </div>

          {/* Alignment Buttons */}
          <div className={styles.toolbarGroup}>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'left' ? styles.active : ''}`}
              onClick={() => applyAlignment('left')}
              title="Align Left"
            >
              ⎌
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'center' ? styles.active : ''}`}
              onClick={() => applyAlignment('center')}
              title="Align Center"
            >
              ⎈
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'right' ? styles.active : ''}`}
              onClick={() => applyAlignment('right')}
              title="Align Right"
            >
              ⎋
            </button>
          </div>

          {/* Text Format */}
          <div className={styles.toolbarGroup}>
            <select
              className={styles.toolbarSelect}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'h1' || value === 'h2' || value === 'h3' || value === 'p') {
                  document.execCommand('formatBlock', false, `<${value}>`);
                }
              }}
              defaultValue="p"
            >
              <option value="p">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>
          </div>

          {/* Clear Formatting */}
          <div className={styles.toolbarGroup}>
            <button
              className={styles.toolbarButton}
              onClick={() => {
                document.execCommand('removeFormat');
                setActiveStyles({
                  bold: false,
                  italic: false,
                  underline: false,
                });
              }}
              title="Clear Formatting"
            >
              🗑️
            </button>
          </div>
        </div>

        <div className={styles.editorContainer}>
          <div
            ref={editorRef}
            className={styles.editor}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            style={{
              fontFamily,
              fontSize: `${fontSize}px`,
              color,
              backgroundColor,
              textAlign,
              minHeight: '200px',
            }}
            placeholder="Введите текст здесь..."
          />
        </div>

        <div className={styles.footer}>
          <div className={styles.charCount}>
            Символов: {text.length}
          </div>
          <div className={styles.footerButtons}>
            <button className={styles.cancelButton} onClick={onClose}>
              Отмена
            </button>
            <button className={styles.saveButton} onClick={handleSave}>
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RichTextEditor;