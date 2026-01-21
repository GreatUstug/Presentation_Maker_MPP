import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import { appwriteService } from '../../services/appwriteService';
import type { Presentation } from '../../types/presentation';
import { resetPresentationState } from '../../store/slices/presentationSlice';
import { resetSlides } from '../../store/slices/slidesSlice';
import { resetElements } from '../../store/slices/elementsSlice';
import { resetHistory } from '../../store/slices/historySlice';
import { resetSelection } from '../../store/slices/selectionSlice';
import './PresentationList.css';

const PresentationList: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const user = useSelector((state: any) => state.auth.user);
  const currentPresentation = useSelector((state: any) => state.presentation);

  useEffect(() => {
    loadPresentations();
  }, [user]);

  const loadPresentations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const presentationList = await appwriteService.listUserPresentations(user.id);
      setPresentations(presentationList);
      setError(null);
    } catch (error) {
      console.error('Ошибка загрузки презентаций:', error);
      setError(t('errors.loadPresentations'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = async () => {
    if (!user) return;

    try {
      setIsCreating(true);

      // Сбрасываем состояние текущей презентации
      dispatch(resetPresentationState());
      dispatch(resetSlides());
      dispatch(resetElements());
      dispatch(resetHistory());
      dispatch(resetSelection());

      // Создаем новую презентацию в базе данных
      const newPresentation: Presentation = {
        id: `presentation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: 'Новая презентация',
        slides: [
          {
            id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            background: null,
            elements: [],
            date_created: Date.now(),
            date_updated: Date.now(),
          }
        ],
        history: {
          past: [],
          future: [],
          isRecording: true
        },
        currentIndex: 0,
        selectedContent: {
          slideIds: [],
          elementIds: [],
          activeSlideId: null
        },
        user_id: user.id,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      console.log('Создание новой презентации в БД:', newPresentation.id);

      // Сохраняем в базе данных
      const savedPresentation = await appwriteService.savePresentation(newPresentation);
      const documentId = savedPresentation.documentId || newPresentation.id;

      console.log('Презентация создана, documentId:', documentId);

      // Даем время на сохранение в БД
      await new Promise(resolve => setTimeout(resolve, 500));

      // Переходим к новой презентации
      navigate(`/editor/${documentId}`);

    } catch (error) {
      console.error('Ошибка создания новой презентации:', error);
      alert('Не удалось создать новую презентацию. Попробуйте еще раз.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenPresentation = (presentation: Presentation) => {
    // ВАЖНО: НЕ сбрасываем состояние при открытии существующей презентации
    navigate(`/editor/${presentation.id}`);
  };

  const handleDeletePresentation = async (presentationId: string) => {
    try {
      await appwriteService.deletePresentation(presentationId);
      setPresentations(prev => prev.filter(p => p.id !== presentationId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Ошибка удаления презентации:', error);
      alert(t('errors.deletePresentation'));
    }
  };

  const handleDuplicatePresentation = async (presentation: Presentation) => {
    try {
      const duplicatedPresentation: Presentation = {
        ...presentation,
        id: `presentation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: `${presentation.title} (${t('common.copy')})`,
        user_id: user?.id,
        date_created: Date.now(),
        date_updated: Date.now(),
      };

      await appwriteService.savePresentation(duplicatedPresentation);
      await loadPresentations(); // Обновляем список
    } catch (error) {
      console.error('Ошибка копирования презентации:', error);
      alert(t('errors.duplicatePresentation'));
    }
  };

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

  if (loading) {
    return (
      <div className="presentation-list-loading">
        <div className="spinner"></div>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="presentation-list-error">
        <p>{error}</p>
        <button onClick={loadPresentations} className="retry-button">
          {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="presentation-list-container">
      <div className="presentation-list-header">
        <h1>{t('presentations.myPresentations')}</h1>
        <div className="presentation-list-actions">
          <button
            onClick={handleCreateNew}
            className="create-new-button"
            disabled={isCreating}
          >
            {isCreating ? (
              <>
                <div className="spinner-small"></div>
                {t('common.creating')}
              </>
            ) : (
              <>
                <span className="plus-icon">+</span>
                {t('presentations.createNew')}
              </>
            )}
          </button>
          <button
            onClick={loadPresentations}
            className="refresh-button"
            title={t('common.refresh')}
          >
            ↻
          </button>
        </div>
      </div>

      {presentations.length === 0 ? (
        <div className="empty-presentations">
          <div className="empty-icon">📄</div>
          <h2>{t('presentations.noPresentations')}</h2>
          <p>{t('presentations.noPresentationsDesc')}</p>
          <button
            onClick={handleCreateNew}
            className="create-first-button"
            disabled={isCreating}
          >
            {isCreating ? t('common.creating') : t('presentations.createFirst')}
          </button>
        </div>
      ) : (
        <div className="presentation-grid">
          {presentations.map(presentation => (
            <div key={presentation.id} className="presentation-card">
              <div
                className="presentation-card-content"
                onClick={() => handleOpenPresentation(presentation)}
              >
                <div className="presentation-thumbnail">
                  {presentation.slides.length > 0 && presentation.slides[0].elements.length > 0 ? (
                    <div className="slide-preview">
                      <div className="slide-number">
                        {presentation.slides.length} {t('common.slides')}
                      </div>
                    </div>
                  ) : (
                    <div className="empty-preview">
                      <span>📄</span>
                      <p>{t('presentations.emptyPresentation')}</p>
                    </div>
                  )}
                </div>

                <div className="presentation-info">
                  <h3 className="presentation-title">
                    {presentation.title}
                  </h3>

                  <div className="presentation-meta">
                    <div className="meta-item">
                      <span className="meta-icon">📅</span>
                      <span className="meta-text">
                        {formatDate(presentation.date_updated)}
                      </span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-icon">📊</span>
                      <span className="meta-text">
                        {presentation.slides.length} {t('common.slides')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="presentation-actions">
                <button
                  onClick={() => handleOpenPresentation(presentation)}
                  className="action-button open-button"
                  title={t('common.open')}
                >
                  {t('common.open')}
                </button>

                <button
                  onClick={() => handleDuplicatePresentation(presentation)}
                  className="action-button duplicate-button"
                  title={t('common.duplicate')}
                >
                  {t('common.duplicate')}
                </button>

                <button
                  onClick={() => setDeleteConfirm(presentation.id)}
                  className="action-button delete-button"
                  title={t('common.delete')}
                >
                  {t('common.delete')}
                </button>
              </div>

              {deleteConfirm === presentation.id && (
                <div className="delete-confirmation">
                  <p>{t('presentations.confirmDelete')}</p>
                  <div className="confirmation-buttons">
                    <button
                      onClick={() => handleDeletePresentation(presentation.id)}
                      className="confirm-button"
                    >
                      {t('common.yes')}
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="cancel-button"
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PresentationList;