// BackgroundEditorModal.tsx
import { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import type { Slide } from '../../types/slides.ts';
import styles from './BackgroundEditormodal.module.css';

interface BackgroundData {
  type: 'color' | 'image' | 'gradient' | 'clear';
  value?: string;
  url?: string;
  colors?: string[];
  direction?: 'horizontal' | 'vertical' | 'radial';
}

interface BackgroundEditorModalProps {
  initialBackground: Slide['background'];
  onApply: (newBackground: BackgroundData) => void;
  onClose: () => void;
}

const BackgroundEditorModal: React.FC<BackgroundEditorModalProps> = ({
                                                                       initialBackground,
                                                                       onApply,
                                                                       onClose,
                                                                     }) => {
  const { t } = useTranslation(); // Добавить
  const [bgType, setBgType] = useState<BackgroundData['type']>('color');
  const [color, setColor] = useState<string>(initialBackground?.type === 'color' ? initialBackground.value : '#ffffff');
  const [imageUrl, setImageUrl] = useState<string>(initialBackground?.type === 'image' ? initialBackground.url : '');
  const [gradientColors, setGradientColors] = useState<string[]>(initialBackground?.type === 'gradient' ? initialBackground.colors || ['#ff0000', '#00ff00'] : ['#ff0000', '#00ff00']);
  const [gradientDirection, setGradientDirection] = useState<'horizontal' | 'vertical' | 'radial'>(initialBackground?.type === 'gradient' ? initialBackground.direction || 'horizontal' : 'horizontal');

  useEffect(() => {
    if (initialBackground) {
      setBgType(initialBackground.type);
      if (initialBackground.type === 'color') setColor(initialBackground.value);
      if (initialBackground.type === 'image') setImageUrl(initialBackground.url);
      if (initialBackground.type === 'gradient') {
        setGradientColors(initialBackground.colors || ['#ff0000', '#00ff00']);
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
        return;
    }
    onApply(newBackground);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <h3>{t('backgroundEditor.title')}</h3> {/* Добавить перевод */}

        <div className={styles.optionGroup}>
          <label>
            <input
              type="radio"
              name="bgType"
              value="color"
              checked={bgType === 'color'}
              onChange={() => setBgType('color')}
            />
            {t('backgroundEditor.color')} {/* Добавить перевод */}
          </label>
          {bgType === 'color' && (
            <div className={styles.inputGroup}>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
              <span>#{color.replace('#', '')}</span>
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
            {t('backgroundEditor.image')} {/* Добавить перевод */}
          </label>
          {bgType === 'image' && (
            <input
              type="text"
              placeholder={t('backgroundEditor.imageUrlPlaceholder')} /* Добавить перевод */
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
            {t('backgroundEditor.gradient')} {/* Добавить перевод */}
          </label>
          {bgType === 'gradient' && (
            <>
              <div className={styles.inputGroup}>
                <label>{t('backgroundEditor.color1')}: </label> {/* Добавить перевод */}
                <input
                  type="color"
                  value={gradientColors[0]}
                  onChange={(e) => setGradientColors([e.target.value, gradientColors[1]])}
                />
              </div>
              <div className={styles.inputGroup}>
                <label>{t('backgroundEditor.color2')}: </label> {/* Добавить перевод */}
                <input
                  type="color"
                  value={gradientColors[1]}
                  onChange={(e) => setGradientColors([gradientColors[0], e.target.value])}
                />
              </div>
              <div className={styles.inputGroup}>
                <label>{t('backgroundEditor.direction')}: </label> {/* Добавить перевод */}
                <select value={gradientDirection} onChange={(e) => setGradientDirection(e.target.value as any)}>
                  <option value="horizontal">{t('backgroundEditor.horizontal')}</option> {/* Добавить перевод */}
                  <option value="vertical">{t('backgroundEditor.vertical')}</option> {/* Добавить перевод */}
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
            {t('backgroundEditor.clear')} {/* Добавить перевод */}
          </label>
        </div>

        <div className={styles.buttonGroup}>
          <button onClick={handleApply} className={styles.applyButton}>
            {t('app.apply')} {/* Добавить перевод */}
          </button>
          <button onClick={onClose} className={styles.cancelButton}>
            {t('app.cancel')} {/* Добавить перевод */}
          </button>
        </div>
      </div>
    </div>
  );
};

export type {BackgroundData};
export default BackgroundEditorModal;