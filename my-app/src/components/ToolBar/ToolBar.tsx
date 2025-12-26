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
import playIcon from '../../assets/icons/play.png'; // ДОБАВЛЕНО: иконка запуска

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
  | 'playPresentation'; // ДОБАВЛЕНО

type ToolBarProps = {
  onAction: (action: ToolAction) => void;
  canUndo?: boolean;
  canRedo?: boolean;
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
  { id: 'playPresentation', label: 'Запустить презентацию', icon: playIcon }, // ДОБАВЛЕНО
  { id: 'add', label: 'Добавить слайд', icon: addIcon },
  { id: 'delete', label: 'Удалить слайд', icon: deleteIcon },
  { id: 'editBackground', label: 'Изменить фон слайда', icon: editBackgroundIcon },
  { id: 'addText', label: 'Добавить текст', icon: addTextIcon },
  { id: 'addImage', label: 'Добавить изображение', icon: addImageIcon },
  { id: 'deleteElement', label: 'Удалить элемент', icon: deleteElementIcon },
];

function ToolBar({ onAction, canUndo = false, canRedo = false }: ToolBarProps) {
  const handleToClick = (action: ToolAction) => {
    onAction(action);
    console.log(`Совершено действие: ${action}`);
  };

  const getButtonState = (action: ToolAction) => {
    if (action === 'undo') return !canUndo;
    if (action === 'redo') return !canRedo;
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
          <img
            src={tool.icon}
            alt={tool.label}
            className={styles.toolIcon}
            style={{
              opacity: getButtonState(tool.id) ? 0.5 : 1
            }}
          />
        </button>
      ))}
    </div>
  );
}

export default ToolBar;
export type { ToolAction };