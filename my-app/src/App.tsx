import { useCallback } from 'react'
import { Provider } from 'react-redux'
import { store } from './store'
import Header from './components/Header/Header'
import ToolBar from './components/ToolBar/ToolBar'
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker'
import BackgroundEditorModal from './components/BackgroundEditorModal/BackgroundEditorModal'
import { usePresentation } from './hooks/usePresentation'
import { useModal } from './hooks/useModal'
import type { ToolAction } from './components/ToolBar/ToolBar'
import type { BackgroundData } from './hooks/useBackgroundEditor'

function PresentationEditor() {
  const {
    presentation,
    handleTitleChange,
    handleAction,
    handleSlideOrderChange,
    handleElementMove,
    handleElementResize,
    handleApplyBackground,
    handleElementSelect,
    handleSelectSlide,
    clearAllSelections,
  } = usePresentation()

  const backgroundModal = useModal()

  const handleToolbarAction = useCallback((action: ToolAction) => {
    if (action === "editBackground") {
      backgroundModal.open()
    } else {
      handleAction(action)
    }
  }, [handleAction, backgroundModal])

  const handleBackgroundApply = useCallback((newBackgroundData: BackgroundData) => {
    let background: any = null

    switch (newBackgroundData.type) {
      case 'color':
        background = { type: 'color', value: newBackgroundData.value }
        break
      case 'image':
        background = { type: 'image', url: newBackgroundData.url }
        break
      case 'gradient':
        background = {
          type: 'gradient',
          colors: newBackgroundData.colors!,
          direction: newBackgroundData.direction!
        }
        break
      case 'clear':
        background = null
        break
    }

    handleApplyBackground(background)
    backgroundModal.close()
  }, [handleApplyBackground, backgroundModal])

  return (
    <div onClick={clearAllSelections}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleToolbarAction} />

      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onElementMove={handleElementMove}
        onElementResize={handleElementResize}
        onSlideOrderChange={handleSlideOrderChange}
        slideSelection={{ slideIds: presentation.selectedContent.slideIds, startIndex: -1 }}
        selectedElementIds={presentation.selectedContent.elementIds}
      />

      {backgroundModal.isOpen && (
        <BackgroundEditorModal
          initialBackground={presentation.slides[presentation.currentIndex]?.background}
          onApply={handleBackgroundApply}
          onClose={backgroundModal.close}
        />
      )}
    </div>
  )
}

function App() {
  return (
    <Provider store={store}>
      <PresentationEditor />
    </Provider>
  )
}

export default App