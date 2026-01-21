import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx';
import { appwriteService } from '../../services/appwriteService';
import type { Presentation } from '../../types/presentation';
import './PresentationSelector.css';

interface PresentationSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (presentation: Presentation) => void;
  currentUserId: string;
  onCreateNew?: () => void;
}

const PresentationSelector: React.FC<PresentationSelectorProps> = ({
                                                                     isOpen,
                                                                     onClose,
                                                                     onSelect,
                                                                     currentUserId,
                                                                     onCreateNew
                                                                   }) => {
  const { t } = useTranslation();
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen && currentUserId) {
      loadPresentations();
    }
  }, [isOpen, currentUserId]);

  const loadPresentations = async () => {
    try {
      setLoading(true);
      const userPresentations = await appwriteService.listUserPresentations(currentUserId);
      setPresentations(userPresentations);
    } catch (error) {
      console.error('Ошибка загрузки презентаций:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPresentations = presentations.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat(navigator.language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!isOpen) return null;

  return (
    <div className="presentation-selector-overlay" onClick={onClose}>
      <div className="presentation-selector-modal" onClick={e => e.stopPropagation()}>
        <div className="presentation-selector-header">
          <h2>{t('presentations.selectPresentation')}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        <div className="presentation-selector-search">
          <input
            type="text"
            placeholder={t('presentations.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="presentation-selector-content">
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>{t('common.loading')}</p>
            </div>
          ) : filteredPresentations.length === 0 ? (
            <div className="empty-state">
              <p>{searchTerm ? t('presentations.noPresentationsFound') : t('presentations.noPresentations')}</p>
              {!searchTerm && onCreateNew && (
                <button
                  className="create-first-button"
                  onClick={() => {
                    onCreateNew();
                    onClose();
                  }}
                >
                  {t('presentations.createFirst')}
                </button>
              )}
            </div>
          ) : (
            <div className="presentations-list">
              {filteredPresentations.map(presentation => (
                <div
                  key={presentation.id}
                  className="presentation-item"
                  onClick={() => {
                    onSelect(presentation);
                    onClose();
                  }}
                >
                  <div className="presentation-thumbnail">
                    {presentation.slides.length > 0 ? (
                      <div className="thumbnail-preview">
                        <span className="slide-count">
                          {presentation.slides.length} {t('common.slides')}
                        </span>
                      </div>
                    ) : (
                      <div className="empty-thumbnail">📄</div>
                    )}
                  </div>
                  <div className="presentation-info">
                    <h3 className="presentation-title">{presentation.title}</h3>
                    <div className="presentation-meta">
                      <span className="meta-item">
                        📅 {formatDate(presentation.date_updated)}
                      </span>
                    </div>
                  </div>
                  <div className="presentation-actions">
                    <button className="select-button">
                      {t('common.select')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="presentation-selector-footer">
          {onCreateNew && (
            <button
              className="new-presentation-button"
              onClick={() => {
                onCreateNew();
                onClose();
              }}
            >
              {t('presentations.createNew')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PresentationSelector;