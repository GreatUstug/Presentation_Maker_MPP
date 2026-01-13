// components/ToolBar/ToolBar.tsx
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
import exportPDFIcon from '../../assets/icons/exportPDF.png'; // Добавляем новую иконку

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
  | 'exportPDF'; // Добавляем новое действие

type ToolBarProps = {
  onAction: (action: ToolAction) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  isExportingPDF?: boolean; // Добавляем проп для отслеживания процесса экспорта
};

const actions: {
  id: ToolAction;
  label: string;
  icon: string;
  disabled?: boolean;
}[] = [
  { id: 'settings', label: 'Открыть настройки', icon: settingsIcon },
  { id: 'safe', label: 'Сохранить изменения', icon: safeIcon },
  { id: 'undo', label: 'Отменить (Ctrl+Z)', icon: undoIcon },
  { id: 'redo', label: 'Повторить (Ctrl+Y)', icon: redoIcon },
  { id: 'playPresentation', label: 'Запустить презентацию', icon: playIcon },
  { id: 'add', label: 'Добавить слайд', icon: addIcon },
  { id: 'delete', label: 'Удалить слайд', icon: deleteIcon },
  { id: 'editBackground', label: 'Изменение фона слайда', icon: editBackgroundIcon },
  { id: 'addText', label: 'Добавить простой текст', icon: addTextIcon },
  { id: 'addImage', label: 'Добавить изображение', icon: addImageIcon },
  { id: 'deleteElement', label: 'Удалить элемент', icon: deleteElementIcon },
  { id: 'exportPDF', label: 'Экспортировать в PDF', icon: exportPDFIcon }, // Новая кнопка
];

function ToolBar({ onAction, canUndo = false, canRedo = false, isExportingPDF = false }: ToolBarProps) {
  const handleToClick = (action: ToolAction) => {
    // Блокируем кнопку экспорта если уже идет процесс
    if (action === 'exportPDF' && isExportingPDF) return;

    onAction(action);
    console.log(`Совершено действие: ${action}`);
  };

  const getButtonState = (action: ToolAction) => {
    if (action === 'undo') return !canUndo;
    if (action === 'redo') return !canRedo;
    if (action === 'exportPDF') return isExportingPDF; // Блокируем во время экспорта
    return false;
  };

  return (
    <div className={styles.toolBar}>
      {actions.map((tool) => (
        <button
          key={tool.id}
          className={styles.toolButton}
          onClick={() => handleToClick(tool.id)}
          title={tool.label}
          aria-label={tool.label}
          disabled={getButtonState(tool.id)}
        >
          {tool.id === 'exportPDF' && isExportingPDF ? (
            <div className={styles.exportSpinner}>
              {/* Спиннер для индикации процесса */}
              <div className={styles.spinner}></div>
            </div>
          ) : (
            <img
              src={tool.icon}
              alt={tool.label}
              className={styles.toolIcon}
              style={{
                opacity: getButtonState(tool.id) ? 0.5 : 1
              }}
            />
          )}
        </button>
      ))}
    </div>
  );
}

export default ToolBar;
export type { ToolAction };