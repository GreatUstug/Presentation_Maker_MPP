// BackgroundEditorModal.tsx
import { useState, useEffect } from 'react';
import type { Slide } from '../types/slides'; // Убедитесь, что путь правильный
import styles from './styles/BackgroundEditorModal.module.css'; // Создайте соответствующий CSS файл

// Тип для данных фона, которые будут передаваться из модального окна
interface BackgroundData {
  type: 'color' | 'image' | 'gradient' | 'clear';
  value?: string; // Для цвета
  url?: string;   // Для изображения
  colors?: string[]; // Для градиента
  direction?: 'horizontal' | 'vertical' | 'radial'; // Для градиента
}

interface BackgroundEditorModalProps {
  initialBackground: Slide['background']; // Текущий фон слайда
  onApply: (newBackground: BackgroundData) => void;
  onClose: () => void;
}

const BackgroundEditorModal: React.FC<BackgroundEditorModalProps> = ({
                                                                       initialBackground,
                                                                       onApply,
                                                                       onClose,
                                                                     }) => {
  const [bgType, setBgType] = useState<BackgroundData['type']>('color');
  const [color, setColor] = useState<string>(initialBackground?.type === 'color' ? initialBackground.value : '#ffffff');
  const [imageUrl, setImageUrl] = useState<string>(initialBackground?.type === 'image' ? initialBackground.url : '');
  const [gradientColors, setGradientColors] = useState<string[]>(initialBackground?.type === 'gradient' ? initialBackground.colors || ['#ff0000', '#00ff00'] : ['#ff0000', '#00ff00']);
  const [gradientDirection, setGradientDirection] = useState<'horizontal' | 'vertical' | 'radial'>(initialBackground?.type === 'gradient' ? initialBackground.direction || 'horizontal' : 'horizontal');

  // Устанавливаем начальное состояние при открытии
  useEffect(() => {
    if (initialBackground) {
      setBgType(initialBackground.type);
      if (initialBackground.type === 'color') setColor(initialBackground.value);
      if (initialBackground.type === 'image') setImageUrl(initialBackground.url);
      if (initialBackground.type === 'gradient') {
        setGradientColors(initialBackground.colors || ['#ff0000', '#00ff00']); // Значение по умолчанию, если colors не определены
        setGradientDirection(initialBackground.direction || 'horizontal');
      }
    }
  }, [initialBackground]);

  const handleApply = () => {
    let newBackground: BackgroundData;
    switch (bgType) {
      case 'color':
        newBackground = { type: 'color', value: color };
        break;
      case 'image':
        newBackground = { type: 'image', url: imageUrl };
        break;
      case 'gradient':
        newBackground = { type: 'gradient', colors: gradientColors, direction: gradientDirection };
        break;
      case 'clear':
        newBackground = { type: 'clear' };
        break;
      default:
        return; // Не должно произойти
    }
    onApply(newBackground); // Вызываем функцию из App.tsx для применения изменений
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}> {/* Останавливаем всплытие, чтобы клик внутри не закрывал окно */}
        <h3>Изменить фон слайда</h3>

        <div className={styles.optionGroup}>
          <label>
            <input
              type="radio"
              name="bgType"
              value="color"
              checked={bgType === 'color'}
              onChange={() => setBgType('color')}
            />
            Цвет
          </label>
          {bgType === 'color' && (
            <div className={styles.inputGroup}>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
              <span>#{color.replace('#', '')}</span> {/* Отображение HEX-значения */}
            </div>
          )}
        </div>

        <div className={styles.optionGroup}>
          <label>
            <input
              type="radio"
              name="bgType"
              value="image"
              checked={bgType === 'image'}
              onChange={() => setBgType('image')}
            />
            Изображение
          </label>
          {bgType === 'image' && (
            <input
              type="text"
              placeholder="Введите URL изображения"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          )}
        </div>

        <div className={styles.optionGroup}>
          <label>
            <input
              type="radio"
              name="bgType"
              value="gradient"
              checked={bgType === 'gradient'}
              onChange={() => setBgType('gradient')}
            />
            Градиент
          </label>
          {bgType === 'gradient' && (
            <>
              <div className={styles.inputGroup}>
                <label>Цвет 1: </label>
                <input
                  type="color"
                  value={gradientColors[0]}
                  onChange={(e) => setGradientColors([e.target.value, gradientColors[1]])}
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Цвет 2: </label>
                <input
                  type="color"
                  value={gradientColors[1]}
                  onChange={(e) => setGradientColors([gradientColors[0], e.target.value])}
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Направление: </label>
                <select value={gradientDirection} onChange={(e) => setGradientDirection(e.target.value as any)}>
                  <option value="horizontal">Горизонтальный</option>
                  <option value="vertical">Вертикальный</option>
                  <option value="radial">Радиальный</option>
                </select>
              </div>
            </>
          )}
        </div>

        <div className={styles.optionGroup}>
          <label>
            <input
              type="radio"
              name="bgType"
              value="clear"
              checked={bgType === 'clear'}
              onChange={() => setBgType('clear')}
            />
            Очистить (цвет по умолчанию)
          </label>
        </div>

        <div className={styles.buttonGroup}>
          <button onClick={handleApply} className={styles.applyButton}>Применить</button>
          <button onClick={onClose} className={styles.cancelButton}>Отмена</button>
        </div>
      </div>
    </div>
  );
};

export default BackgroundEditorModal;