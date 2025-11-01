import  { useState} from 'react';
import type { ChangeEvent, KeyboardEvent} from 'react';
import styles from './styles/Header.module.css'

interface HeaderProps {
  title: string;
  onTitleChange (newTitle: string) : void;
}

function Header({title, onTitleChange}: HeaderProps) {
  const [inputValue, setInputValue] = useState(title);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const HandleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onTitleChange(inputValue);
    }
  }

  return (
    <div className={styles.header}>
        <input
          type={"text"}
          value={inputValue}
          onChange={handleChange}
          onKeyDown={HandleKeyDown}
          className={styles.headerOfPresentation}
          aria-label="Title of presentation"></input>
    </div>
  )
}

export default Header