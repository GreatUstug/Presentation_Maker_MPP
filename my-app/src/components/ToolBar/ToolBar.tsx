import styles from './ToolBar.module.css'; // Убедитесь, что путь к CSS-модулю правильный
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
  | 'deleteElement';

type ToolBarProps = {
  onAction: (action: ToolAction) => void;
};

const actions: { id: ToolAction; label: string; icon: string }[] = [
  { id: 'settings', label: 'Открыть настройки', icon: settingsIcon },
  { id: 'safe', label: 'Сохранить изменения', icon: safeIcon },
  { id: 'undo', label: 'Отменить', icon: undoIcon },
  { id: 'redo', label: 'Повторить', icon: redoIcon },
  { id: 'add', label: 'Добавить слайд', icon: addIcon },
  { id: 'delete', label: 'Удалить слайд', icon: deleteIcon },
  { id: 'editBackground', label: 'Изменить фон слайда', icon: editBackgroundIcon },
  { id: 'addText', label: 'Добавить текст', icon: addTextIcon },
  { id: 'addImage', label: 'Добавить изображение', icon: addImageIcon },
  { id: 'deleteElement', label: 'Удалить элемент', icon: deleteElementIcon },
];

function ToolBar({ onAction }: ToolBarProps) {
  const handleToClick = (action: ToolAction) => {
    onAction(action);
    console.log(`Совершено действие: ${action}`);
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
        >
          <img src={tool.icon} alt={tool.label} className={styles.toolIcon} />
        </button>
      ))}
    </div>
  );
}

export default ToolBar;
export type { ToolAction };