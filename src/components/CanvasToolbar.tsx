import React, { memo, useCallback } from 'react';
import { useCanvasActions, useCanvasItems, useSelectedCanvasItems } from '../stores/canvasStore';
import { CanvasItemType } from '../types';
import {
  TypeToolIcon,
  ShapesIcon,
  StickyNoteIcon,
  TrashIcon,
  RotateCcwIcon,
  RefreshCwIcon,
} from './IconComponents';

/**
 * Canvas toolbar component that uses Zustand store for all state management.
 * This component is optimized and only re-renders when necessary.
 */
export const CanvasToolbar = memo(() => {
  const canvasItems = useCanvasItems();
  const selectedCanvasItems = useSelectedCanvasItems();
  const { addCanvasItem, deleteCanvasItem, clearCanvas } = useCanvasActions();

  // Optimized add canvas item handler
  const handleAddCanvasItem = useCallback(
    (itemType: CanvasItemType) => {
      const baseItem = {
        id: `${itemType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: itemType,
        x: 100 + Math.random() * 200,
        y: 100 + Math.random() * 200,
        width: itemType === "textElement" ? 200 : 150,
        height: itemType === "textElement" ? 50 : 100,
        zIndex: Date.now(), // Simple z-index for now
        content: itemType === "textElement" ? "New Text" : 
                 itemType === "stickyNote" ? "Sticky note text" : "Canvas Item",
        backgroundColor: itemType === "textElement" ? "#E0E7FF" : 
                        itemType === "stickyNote" ? "#FEF3C7" : "#3B82F6",
        textColor: itemType === "stickyNote" ? "#78350F" : "#FFFFFF",
      };

      addCanvasItem(baseItem);
    },
    [addCanvasItem]
  );

  // Delete selected items
  const deleteSelected = useCallback(() => {
    selectedCanvasItems.forEach((itemId) => deleteCanvasItem(itemId));
  }, [selectedCanvasItems, deleteCanvasItem]);

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-4 shadow-xl mb-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Text Tool */}
        <button
          onClick={() => handleAddCanvasItem("textElement")}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
          title="Add Text Element"
        >
          <TypeToolIcon className="h-4 w-4" />
          <span>Text</span>
        </button>

        {/* Shape Tool */}
        <button
          onClick={() => handleAddCanvasItem("shapeElement")}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors"
          title="Add Shape Element"
        >
          <ShapesIcon className="h-4 w-4" />
          <span>Shape</span>
        </button>

        {/* Sticky Note */}
        <button
          onClick={() => handleAddCanvasItem("stickyNote")}
          className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg transition-colors"
          title="Add Sticky Note"
        >
          <StickyNoteIcon className="h-4 w-4" />
          <span>Note</span>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-slate-600 mx-2" />

        {/* Delete Selected */}
        {selectedCanvasItems.size > 0 && (
          <button
            onClick={deleteSelected}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
            title={`Delete Selected (${selectedCanvasItems.size})`}
          >
            <TrashIcon className="h-4 w-4" />
            <span>Delete ({selectedCanvasItems.size})</span>
          </button>
        )}

        {/* Clear Canvas */}
        <button
          onClick={clearCanvas}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
          title="Clear Canvas"
        >
          <TrashIcon className="h-4 w-4" />
          <span>Clear All</span>
        </button>

        {/* Canvas Info */}
        <div className="ml-auto text-slate-300 text-sm">
          {canvasItems.length} items • {selectedCanvasItems.size} selected
        </div>
      </div>
    </div>
  );
});

CanvasToolbar.displayName = 'CanvasToolbar';

export default CanvasToolbar;
