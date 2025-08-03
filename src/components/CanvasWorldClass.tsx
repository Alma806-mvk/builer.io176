import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Grid3X3,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Save,
  Camera,
  Trash2,
  Type,
  Square,
  Circle,
  Triangle,
  StickyNote,
  Image,
  Code,
  Link,
  Table,
  BarChart3,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  Clipboard,
  Undo,
  Redo,
  Download,
  Upload,
  Palette,
  Settings,
  Maximize,
  Minimize,
  Mouse,
  Hand,
  Pen,
  Eraser,
  Minus,
  Plus,
  MoreHorizontal,
  Sparkles,
  Wand2,
  Layers3,
  Group,
  Ungroup,
  AlignLeft,
  AlignCenter,
  AlignRight,
  GitBranch,
  Workflow,
} from "lucide-react";

// Import our world-class components
import {
  Button,
  Card,
  Badge,
  GradientText,
} from "./ui/WorldClassComponents";

// Import the high-performance canvas with advanced pan and zoom
import HighPerformanceCanvas from "./canvas/HighPerformanceCanvas";
import { CanvasItem } from "../../types";

// Extend the imported CanvasItem interface for local use
interface ExtendedCanvasItem extends CanvasItem {
  locked?: boolean;
  visible?: boolean;
  groupId?: string;
}

interface CanvasGroup {
  id: string;
  name: string;
  itemIds: string[];
  visible: boolean;
  locked: boolean;
}

interface CanvasLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
}

interface CanvasWorldClassProps {
  canvasItems: ExtendedCanvasItem[];
  selectedItems: string[];
  onItemSelect: (itemId: string, multiSelect?: boolean) => void;
  onItemsUpdate: (items: ExtendedCanvasItem[]) => void;
  onAddItem: (type: string, properties?: any) => void;
  updateCanvasItemProperty: (itemId: string, property: any) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onSaveSnapshot: () => void;
  onScreenshot: () => void;
  onClearCanvas: () => void;
  history: any[];
  historyIndex: number;
  onUndo: () => void;
  onRedo: () => void;
}

const CanvasWorldClass: React.FC<CanvasWorldClassProps> = ({
  canvasItems,
  selectedItems,
  onItemSelect,
  onItemsUpdate,
  onAddItem,
  updateCanvasItemProperty,
  zoom,
  onZoomChange,
  onSaveSnapshot,
  onScreenshot,
  onClearCanvas,
  history,
  historyIndex,
  onUndo,
  onRedo,
}) => {
  const [activeTool, setActiveTool] = useState<'select' | 'pan' | 'draw' | 'text' | 'shape'>('select');
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showLayers, setShowLayers] = useState(false);
  const [showProperties, setShowProperties] = useState(true);
  const [layers, setLayers] = useState<CanvasLayer[]>([
    { id: 'main', name: 'Main Layer', visible: true, locked: false, opacity: 1 }
  ]);
  const [groups, setGroups] = useState<CanvasGroup[]>([]);
  const [clipboard, setClipboard] = useState<ExtendedCanvasItem[]>([]);

  // Convert ExtendedCanvasItem to CanvasItem for HighPerformanceCanvas
  const highPerformanceCanvasItems = useMemo(() => {
    return canvasItems.map(item => ({
      id: item.id,
      type: item.type as any,
      x: item.x,
      y: item.y,
      width: item.width,
      height: item.height,
      content: item.content,
      zIndex: item.zIndex || 1,
      backgroundColor: item.style?.backgroundColor || '#DBEAFE',
      color: item.style?.color || '#1E40AF',
      borderColor: item.style?.borderColor || '#3B82F6',
      borderRadius: item.style?.borderRadius,
    }));
  }, [canvasItems]);

  // Selected item IDs as Set for HighPerformanceCanvas
  const selectedItemIds = useMemo(() => new Set(selectedItems), [selectedItems]);

  // Enhanced toolbar configuration
  const toolSections = [
    {
      title: "Selection",
      tools: [
        { id: 'select', icon: <Mouse className="w-4 h-4" />, label: 'Select', shortcut: 'V' },
        { id: 'pan', icon: <Hand className="w-4 h-4" />, label: 'Pan', shortcut: 'H' },
      ]
    },
    {
      title: "Content",
      tools: [
        { id: 'text', icon: <Type className="w-4 h-4" />, label: 'Text', shortcut: 'T' },
        { id: 'sticky', icon: <StickyNote className="w-4 h-4" />, label: 'Sticky Note', shortcut: 'N' },
        { id: 'image', icon: <Image className="w-4 h-4" />, label: 'Image', shortcut: 'I' },
        { id: 'code', icon: <Code className="w-4 h-4" />, label: 'Code Block', shortcut: 'C' },
      ]
    },
    {
      title: "Shapes",
      tools: [
        { id: 'rectangle', icon: <Square className="w-4 h-4" />, label: 'Rectangle', shortcut: 'R' },
        { id: 'circle', icon: <Circle className="w-4 h-4" />, label: 'Circle', shortcut: 'O' },
        { id: 'triangle', icon: <Triangle className="w-4 h-4" />, label: 'Triangle' },
      ]
    },
    {
      title: "Advanced",
      tools: [
        { id: 'connector', icon: <GitBranch className="w-4 h-4" />, label: 'Connector', shortcut: 'L' },
        { id: 'table', icon: <Table className="w-4 h-4" />, label: 'Table' },
        { id: 'chart', icon: <BarChart3 className="w-4 h-4" />, label: 'Chart' },
        { id: 'mindmap', icon: <Workflow className="w-4 h-4" />, label: 'Mind Map' },
      ]
    },
    {
      title: "Drawing",
      tools: [
        { id: 'pen', icon: <Pen className="w-4 h-4" />, label: 'Pen Tool', shortcut: 'P' },
        { id: 'brush', icon: <Pen className="w-4 h-4" />, label: 'Brush', shortcut: 'B' },
        { id: 'eraser', icon: <Eraser className="w-4 h-4" />, label: 'Eraser', shortcut: 'E' },
      ]
    }
  ];

  const actionButtons = [
    { id: 'undo', icon: <Undo className="w-4 h-4" />, label: 'Undo', onClick: onUndo, shortcut: 'Ctrl+Z', disabled: historyIndex <= 0 },
    { id: 'redo', icon: <Redo className="w-4 h-4" />, label: 'Redo', onClick: onRedo, shortcut: 'Ctrl+Y', disabled: historyIndex >= history.length - 1 },
    { id: 'copy', icon: <Copy className="w-4 h-4" />, label: 'Copy', onClick: handleCopy, shortcut: 'Ctrl+C', disabled: selectedItems.length === 0 },
    { id: 'paste', icon: <Clipboard className="w-4 h-4" />, label: 'Paste', onClick: handlePaste, shortcut: 'Ctrl+V', disabled: clipboard.length === 0 },
    { id: 'group', icon: <Group className="w-4 h-4" />, label: 'Group', onClick: handleGroup, disabled: selectedItems.length < 2 },
    { id: 'ungroup', icon: <Ungroup className="w-4 h-4" />, label: 'Ungroup', onClick: handleUngroup },
  ];

  const aiTools = [
    { id: 'ai-arrange', icon: <Sparkles className="w-4 h-4" />, label: 'AI Arrange', color: 'var(--brand-primary)' },
    { id: 'ai-style', icon: <Wand2 className="w-4 h-4" />, label: 'AI Style', color: 'var(--brand-secondary)' },
    { id: 'ai-optimize', icon: <Sparkles className="w-4 h-4" />, label: 'AI Optimize', color: 'var(--color-success)' },
  ];

  // Event handlers
  function handleCopy() {
    const selectedItemsData = canvasItems.filter(item => selectedItems.includes(item.id));
    setClipboard([...selectedItemsData]);
  }

  function handlePaste() {
    if (clipboard.length > 0) {
      const newItems = clipboard.map(item => ({
        ...item,
        id: `item-${Date.now()}-${Math.random()}`,
        x: item.x + 20,
        y: item.y + 20,
      }));
      onItemsUpdate([...canvasItems, ...newItems]);
    }
  }

  function handleGroup() {
    if (selectedItems.length >= 2) {
      const groupId = `group-${Date.now()}`;
      const newGroup: CanvasGroup = {
        id: groupId,
        name: `Group ${groups.length + 1}`,
        itemIds: [...selectedItems],
        visible: true,
        locked: false,
      };
      setGroups([...groups, newGroup]);
      
      // Update items with group reference
      const updatedItems = canvasItems.map(item => 
        selectedItems.includes(item.id) ? { ...item, groupId } : item
      );
      onItemsUpdate(updatedItems);
    }
  }

  function handleUngroup() {
    const selectedGroups = groups.filter(group => 
      group.itemIds.some(itemId => selectedItems.includes(itemId))
    );
    
    if (selectedGroups.length > 0) {
      // Remove group references from items
      const updatedItems = canvasItems.map(item => 
        selectedGroups.some(group => group.itemIds.includes(item.id))
          ? { ...item, groupId: undefined }
          : item
      );
      onItemsUpdate(updatedItems);
      
      // Remove groups
      const remainingGroups = groups.filter(group => 
        !selectedGroups.some(selectedGroup => selectedGroup.id === group.id)
      );
      setGroups(remainingGroups);
    }
  }

  // Handlers for HighPerformanceCanvas
  const handleCanvasItemSelect = useCallback((itemId: string) => {
    onItemSelect(itemId, false);
  }, [onItemSelect]);

  const handleCanvasItemMultiSelect = useCallback((itemId: string, isCtrlPressed: boolean) => {
    onItemSelect(itemId, isCtrlPressed);
  }, [onItemSelect]);

  const handleCanvasItemUpdate = useCallback((itemId: string, updates: Partial<CanvasItem>) => {
    // Find the item and update it
    const updatedItems = canvasItems.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          ...updates,
          style: {
            ...item.style,
            backgroundColor: updates.backgroundColor,
            color: updates.color,
            borderColor: updates.borderColor,
            borderRadius: updates.borderRadius,
          }
        };
      }
      return item;
    });
    onItemsUpdate(updatedItems);
  }, [canvasItems, onItemsUpdate]);

  const handleCanvasClick = useCallback(() => {
    // Clear selection when clicking on empty canvas
    if (selectedItems.length > 0) {
      selectedItems.forEach(itemId => onItemSelect(itemId, false));
    }
  }, [selectedItems, onItemSelect]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            onUndo();
            break;
          case 'y':
            e.preventDefault();
            onRedo();
            break;
          case 'c':
            if (selectedItems.length > 0) {
              e.preventDefault();
              handleCopy();
            }
            break;
          case 'v':
            if (clipboard.length > 0) {
              e.preventDefault();
              handlePaste();
            }
            break;
          case 'g':
            if (selectedItems.length >= 2) {
              e.preventDefault();
              handleGroup();
            }
            break;
        }
      } else {
        // Tool shortcuts
        switch (e.key.toLowerCase()) {
          case 'v': setActiveTool('select'); break;
          case 'h': setActiveTool('pan'); break;
          case 't': setActiveTool('text'); break;
          case 'p': setActiveTool('draw'); break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItems, clipboard, onUndo, onRedo]);

  return (
    <div className="h-full flex flex-col bg-[var(--surface-primary)]">
      {/* Enhanced Toolbar */}
      <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-primary)] p-4">
        <div className="flex items-center justify-between">
          {/* Left Side - Tool Sections */}
          <div className="flex items-center space-x-6">
            {toolSections.map((section) => (
              <div key={section.title} className="flex items-center space-x-1">
                <span className="text-xs text-[var(--text-tertiary)] font-medium mr-2">
                  {section.title}
                </span>
                {section.tools.map((tool) => (
                  <Button
                    key={tool.id}
                    variant={activeTool === tool.id ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => {
                      if (['select', 'pan', 'draw', 'text'].includes(tool.id)) {
                        setActiveTool(tool.id as any);
                      } else {
                        onAddItem(tool.id);
                      }
                    }}
                    title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
                  >
                    {tool.icon}
                  </Button>
                ))}
              </div>
            ))}
          </div>

          {/* Center - Actions */}
          <div className="flex items-center space-x-1">
            {actionButtons.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                size="sm"
                onClick={action.onClick}
                disabled={action.disabled}
                title={`${action.label}${action.shortcut ? ` (${action.shortcut})` : ''}`}
              >
                {action.icon}
              </Button>
            ))}
          </div>

          {/* Right Side - View Controls & AI Tools */}
          <div className="flex items-center space-x-4">
            {/* AI Tools */}
            <div className="flex items-center space-x-1">
              <span className="text-xs text-[var(--text-tertiary)] font-medium mr-2">AI</span>
              {aiTools.map((tool) => (
                <Button
                  key={tool.id}
                  variant="ghost"
                  size="sm"
                  style={{ color: tool.color }}
                  title={tool.label}
                >
                  {tool.icon}
                </Button>
              ))}
            </div>

            {/* View Controls */}
            <div className="flex items-center space-x-1">
              <Button
                variant={showGrid ? "primary" : "ghost"}
                size="sm"
                onClick={() => setShowGrid(!showGrid)}
                title="Toggle Grid"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              
              <div className="flex items-center space-x-1 px-2">
                <Button variant="ghost" size="sm" onClick={() => onZoomChange(Math.max(0.1, zoom - 0.25))}>
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium min-w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <Button variant="ghost" size="sm" onClick={() => onZoomChange(Math.min(5, zoom + 0.25))}>
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>

              <Button variant="ghost" size="sm" onClick={() => setShowLayers(!showLayers)}>
                <Layers className="w-4 h-4" />
              </Button>
              
              <Button variant="ghost" size="sm" onClick={onSaveSnapshot}>
                <Save className="w-4 h-4" />
              </Button>
              
              <Button variant="ghost" size="sm" onClick={onScreenshot}>
                <Camera className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex">
        {/* High-Performance Canvas with Advanced Pan & Zoom */}
        <div className="flex-1 relative overflow-hidden">
          <HighPerformanceCanvas
            items={highPerformanceCanvasItems}
            selectedItemIds={selectedItemIds}
            onUpdateItem={handleCanvasItemUpdate}
            onSelectItem={handleCanvasItemSelect}
            onMultiSelectItem={handleCanvasItemMultiSelect}
            onCanvasClick={handleCanvasClick}
            enableInteractions={true}
            className="world-class-canvas"
          />

          {/* Canvas Info Overlay */}
          <div className="absolute bottom-4 left-4 bg-[var(--surface-secondary)] rounded-lg p-2 shadow-lg z-50">
            <div className="flex items-center space-x-4 text-xs text-[var(--text-secondary)]">
              <span>Items: {canvasItems.length}</span>
              <span>Selected: {selectedItems.length}</span>
              <span>Tool: {activeTool}</span>
            </div>
          </div>
        </div>

        {/* Properties Panel */}
        <AnimatePresence>
          {showProperties && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="w-80 bg-[var(--surface-secondary)] border-l border-[var(--border-primary)] p-4 overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[var(--text-primary)]">Properties</h3>
                  <Button variant="ghost" size="sm" onClick={() => setShowProperties(false)}>
                    <Minimize className="w-4 h-4" />
                  </Button>
                </div>

                {selectedItems.length === 0 && (
                  <div className="text-center text-[var(--text-secondary)] py-8">
                    <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Select an item to edit properties</p>
                  </div>
                )}

                {selectedItems.length > 0 && (
                  <Card>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Selection</span>
                        <Badge variant="neutral">{selectedItems.length} items</Badge>
                      </div>
                      
                      {/* Quick Actions */}
                      <div className="grid grid-cols-2 gap-2">
                        <Button size="sm" variant="ghost" onClick={handleCopy}>
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {}}>
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {}}>
                          <Lock className="w-3 h-3 mr-1" />
                          Lock
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => {}}>
                          <EyeOff className="w-3 h-3 mr-1" />
                          Hide
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Layers Panel */}
                {showLayers && (
                  <Card>
                    <div className="space-y-4">
                      <h4 className="font-medium text-[var(--text-primary)]">Layers</h4>
                      
                      <div className="space-y-2">
                        {layers.map((layer) => (
                          <div key={layer.id} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-tertiary)]">
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="xs">
                                {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                              </Button>
                              <span className="text-sm">{layer.name}</span>
                            </div>
                            <Button variant="ghost" size="xs">
                              {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status Bar */}
      <div className="bg-[var(--surface-secondary)] border-t border-[var(--border-primary)] p-2">
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div className="flex items-center space-x-4">
            <span>Canvas: {canvasItems.length} items</span>
            <span>Memory: {(canvasItems.length * 0.5).toFixed(1)}KB</span>
            <span>🔍 Advanced pan & zoom enabled</span>
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={snapToGrid}
                onChange={(e) => setSnapToGrid(e.target.checked)}
                className="w-3 h-3"
              />
              <span>Snap to Grid</span>
            </label>

            <span>🎯 Space+Drag to pan • Wheel to zoom</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasWorldClass;
