// components/ToolBar/ToolBar.tsx
import React from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import styles from './ToolBar.module.css';
import settingsIcon from '../../assets/icons/settings.png';
import safeIcon from '../../assets/icons/safe.png';
import addIcon from '../../assets/icons/add.png';
import deleteIcon from '../../assets/icons/delete.png';
import undoIcon from '../../assets/icons/undo.png';
import redoIcon from '../../assets/icons/redo.png';
import editBackgroundIcon from '../../assets/icons/editBackground.png';
import addTextIcon from '../../assets/icons/addText.png';
import addImageIcon from '../../assets/icons/addImage.png';
import deleteElementIcon from '../../assets/icons/deleteElement.png';
import playIcon from '../../assets/icons/play.png';
import exportPDFIcon from '../../assets/icons/exportPDF.png';

type ToolAction =
  | 'settings'
  | 'safe'
  | 'delete'
  | 'add'
  | 'undo'
  | 'redo'
  | 'editBackground'
  | 'addText'
  | 'addImage'
  | 'deleteElement'
  | 'playPresentation'
  | 'exportPDF';

type ToolBarProps = {
  onAction: (action: ToolAction) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  isExportingPDF?: boolean;
};

function ToolBar({ onAction, canUndo = false, canRedo = false, isExportingPDF = false }: ToolBarProps) {
  const { t } = useTranslation(); // Добавить

  const handleToClick = (action: ToolAction) => {
    if (action === 'exportPDF' && isExportingPDF) return;
    onAction(action);
  };

  const getButtonState = (action: ToolAction) => {
    if (action === 'undo') return !canUndo;
    if (action === 'redo') return !canRedo;
    if (action === 'exportPDF') return isExportingPDF;
    return false;
  };

  const getToolLabel = (action: ToolAction): string => {
    const labels = {
      'settings': t('toolbar.settings'),
      'safe': t('toolbar.save'),
      'add': t('toolbar.addSlide'),
      'delete': t('toolbar.deleteSlide'),
      'undo': t('toolbar.undo'),
      'redo': t('toolbar.redo'),
      'editBackground': t('toolbar.editBackground'),
      'addText': t('toolbar.addText'),
      'addImage': t('toolbar.addImage'),
      'deleteElement': t('toolbar.deleteSlide'),
      'playPresentation': t('toolbar.playPresentation'),
      'exportPDF': t('toolbar.exportPDF'),
    };
    return labels[action];
  };

  const actions: ToolAction[] = [
    'settings',
    'safe',
    'undo',
    'redo',
    'playPresentation',
    'add',
    'delete',
    'editBackground',
    'addText',
    'addImage',
    'deleteElement',
    'exportPDF',
  ];

  return (
    <div className={styles.toolBar}>
      {actions.map((action) => (
        <button
          key={action}
          className={styles.toolButton}
          onClick={() => handleToClick(action)}
          title={getToolLabel(action)}
          aria-label={getToolLabel(action)}
          disabled={getButtonState(action)}
        >
          {action === 'exportPDF' && isExportingPDF ? (
            <div className={styles.exportSpinner}>
              <div className={styles.spinner}></div>
            </div>
          ) : (
            <img
              src={getIconForAction(action)}
              alt={getToolLabel(action)}
              className={styles.toolIcon}
              style={{
                opacity: getButtonState(action) ? 0.5 : 1
              }}
            />
          )}
        </button>
      ))}
    </div>
  );
}

function getIconForAction(action: ToolAction): string {
  const icons = {
    'settings': settingsIcon,
    'safe': safeIcon,
    'add': addIcon,
    'delete': deleteIcon,
    'undo': undoIcon,
    'redo': redoIcon,
    'editBackground': editBackgroundIcon,
    'addText': addTextIcon,
    'addImage': addImageIcon,
    'deleteElement': deleteElementIcon,
    'playPresentation': playIcon,
    'exportPDF': exportPDFIcon,
  };
  return icons[action];
}

export default ToolBar;
export type { ToolAction };