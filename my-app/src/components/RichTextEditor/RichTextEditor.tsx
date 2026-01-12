// components/RichTextEditor/RichTextEditor.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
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

  // Состояние для отслеживания изменения
  const [hasChanges, setHasChanges] = useState(false);

  // Инициализация редактора
  useEffect(() => {
    if (isOpen && editorRef.current) {
      setHasChanges(false);

      setTimeout(() => {
        editorRef.current?.focus();

        // Очищаем редактор перед загрузкой нового содержимого
        editorRef.current.innerHTML = '';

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
          // Если нет rich text, создаем новый с текущим содержимым
          editorRef.current.textContent = element.content;

          // Устанавливаем базовые стили
          setFontFamily(element.fontFamily || 'Arial');
          setFontSize(element.fontSize || 24);
          setColor(element.color || '#000000');
          setBackgroundColor(element.backgroundColor || 'transparent');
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
        if (hasChanges) {
          if (window.confirm('У вас есть несохраненные изменения. Сохранить?')) {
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
  }, [isOpen, hasChanges]);

  // Получение текущего выделения и стилей
  const getCurrentSelectionStyles = useCallback((): typeof activeStyles => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return activeStyles;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer as HTMLElement;

    const newStyles = { ...activeStyles };

    // Сбрасываем стили перед проверкой
    newStyles.bold = false;
    newStyles.italic = false;
    newStyles.underline = false;

    // Проверяем стили в родительских элементах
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

  // Применение стиля к выделенному тексту
  const applyStyle = useCallback((style: 'bold' | 'italic' | 'underline') => {
    document.execCommand(style);
    setHasChanges(true);

    // Обновляем состояние после применения стиля
    setTimeout(() => {
      const styles = getCurrentSelectionStyles();
      setActiveStyles(styles);
    }, 0);
  }, [getCurrentSelectionStyles]);

  // Применение выравнивания
  const applyAlignment = useCallback((alignment: 'left' | 'center' | 'right' | 'justify') => {
    document.execCommand('justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1));
    setTextAlign(alignment);
    setHasChanges(true);
  }, []);

  // Применение цвета текста
  const applyColor = useCallback((newColor: string) => {
    document.execCommand('foreColor', false, newColor);
    setColor(newColor);
    setHasChanges(true);
  }, []);

  // Применение цвета фона
  const applyBackgroundColor = useCallback((newColor: string) => {
    document.execCommand('backColor', false, newColor);
    setBackgroundColor(newColor);
    setHasChanges(true);
  }, []);

  // Применение шрифта
  const applyFontFamily = useCallback((font: string) => {
    document.execCommand('fontName', false, font);
    setFontFamily(font);
    setHasChanges(true);
  }, []);

  // Применение размера шрифта
  const applyFontSize = useCallback((size: number) => {
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      // Если есть выделение, применяем размер к выделенному тексту
      document.execCommand('fontSize', false, '7');

      // Находим все элементы font в выделении и меняем их размер
      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;

      if (container.nodeType === 3 && container.parentElement) {
        const span = document.createElement('span');
        span.style.fontSize = `${size}px`;
        range.surroundContents(span);
      }
    } else {
      // Если нет выделения, применяем ко всему редактору
      if (editorRef.current) {
        editorRef.current.style.fontSize = `${size}px`;
      }
    }

    setFontSize(size);
    setHasChanges(true);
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
      width: element.width,
      height: element.height,
      date_updated: Date.now()
    };

    setHasChanges(false);
    onSave(updates);
    onClose();
  }, [
    activeStyles, fontFamily, fontSize, color, backgroundColor, textAlign,
    element.width, element.height, onSave, onClose
  ]);

  // Обработка ввода текста
  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    setText(editorRef.current.textContent || '');
    setHasChanges(true);

    // Обновляем активные стили
    const styles = getCurrentSelectionStyles();
    setActiveStyles(styles);
  }, [getCurrentSelectionStyles]);

  // Отмена с подтверждением
  const handleCancel = useCallback(() => {
    if (hasChanges) {
      if (window.confirm('У вас есть несохраненные изменения. Вы уверены, что хотите отменить?')) {
        onClose();
      }
    } else {
      onClose();
    }
  }, [hasChanges, onClose]);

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
        <div className={styles.header}>
          <h3>Редактирование текста</h3>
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
            <label>Шрифт:</label>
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
          </div>

          {/* Font Size */}
          <div className={styles.toolbarGroup}>
            <label>Размер:</label>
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
            <label>Цвет текста:</label>
            <input
              type="color"
              value={color}
              onChange={(e) => applyColor(e.target.value)}
              className={styles.colorPicker}
            />
          </div>

          {/* Background Color */}
          <div className={styles.toolbarGroup}>
            <label>Фон:</label>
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
            >
              <strong>B</strong>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.italic ? styles.active : ''}`}
              onClick={() => applyStyle('italic')}
            >
              <em>I</em>
            </button>
            <button
              className={`${styles.toolbarButton} ${activeStyles.underline ? styles.active : ''}`}
              onClick={() => applyStyle('underline')}
            >
              <u>U</u>
            </button>
          </div>

          {/* Alignment Buttons */}
          <div className={styles.toolbarGroup}>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'left' ? styles.active : ''}`}
              onClick={() => applyAlignment('left')}
            >
              ⎌
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'center' ? styles.active : ''}`}
              onClick={() => applyAlignment('center')}
            >
              ⎈
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'right' ? styles.active : ''}`}
              onClick={() => applyAlignment('right')}
            >
              ⎋
            </button>
            <button
              className={`${styles.toolbarButton} ${textAlign === 'justify' ? styles.active : ''}`}
              onClick={() => applyAlignment('justify')}
            >
              ☰
            </button>
          </div>

          {/* Text Format */}
          <div className={styles.toolbarGroup}>
            <label>Формат:</label>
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
              <option value="p">Абзац</option>
              <option value="h1">Заголовок 1</option>
              <option value="h2">Заголовок 2</option>
              <option value="h3">Заголовок 3</option>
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
              backgroundColor,
              textAlign,
              minHeight: '200px',
            }}
            placeholder="Введите текст здесь..."
          />
        </div>

        <div className={styles.footer}>
          <div className={styles.statusBar}>
            <div className={styles.charCount}>
              Символов: {text.length}
            </div>
            {hasChanges && (
              <div className={styles.unsavedChanges}>
                ● Есть несохраненные изменения
              </div>
            )}
          </div>
          <div className={styles.footerButtons}>
            <button className={styles.cancelButton} onClick={handleCancel}>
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