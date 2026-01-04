# Premium Features Implementation Guide

This document outlines all premium features implemented in AlgoViz.

## Feature Flag System

The application uses a feature flag system located in `lib/store/featureFlags.ts` to control premium features:

- `isPremium`: Master toggle for all premium features
- `enableCustomScenarios`: Custom scenarios feature
- `enableEducationalMode`: Educational mode feature
- `enableAdvancedAlgorithms`: Advanced algorithms feature
- `enableWeightedGraphs`: Weighted graphs feature
- `enableExportFeatures`: Export features

**To enable premium features for testing:**
1. Open Settings (gear icon in navbar)
2. Toggle "Enable Premium Mode" in the Premium Features section

## 1. Custom Scenarios

**Component:** `components/premium/CustomScenarios.tsx`

### Features:
- **Image Upload**: Convert images to grid (dark pixels = walls, light = empty)
- **Save/Load**: Export and import grid configurations as JSON
- **Share URL**: Generate shareable URLs with encoded grid state
- **Preset Challenges**: Pre-configured maze types and scenarios

### Usage:
- Upload images via "Upload Image" button
- Save configurations to local files
- Load saved configurations
- Share via URL (automatically loads from URL parameter `?grid=...`)
- Select and load preset challenges

## 2. Educational Mode

**Component:** `components/premium/EducationalMode.tsx`

### Features:
- **Step-by-step Explanations**: Real-time explanations of algorithm decisions
- **Code View**: Display actual algorithm implementation code
- **Complexity Analysis**: Time and space complexity breakdowns
- **Quiz Mode**: Interactive quiz to predict next algorithm step

### Integration:
Add to MetricsDashboard or as a separate tab in the visualizer page.

## 3. Advanced Algorithms

**Location:** `lib/algorithms/` (to be implemented)

### Algorithms to implement:
1. **Bidirectional Search** (`bidirectional.ts`)
   - Search from both start and end simultaneously
   - Faster for large grids

2. **Jump Point Search** (`jps.ts`)
   - Optimized A* for uniform-cost grids
   - Skips redundant nodes

3. **Theta* (any-angle pathfinding)** (`theta.ts`)
   - Allows diagonal movement through obstacles
   - More natural paths

4. **D* Lite (dynamic replanning)** (`dstar.ts`)
   - Efficiently replans when grid changes
   - Useful for dynamic environments

### Implementation Pattern:
All algorithms should follow the generator pattern like existing algorithms:
```typescript
function* algorithmName(
  grid: GridNode[][],
  start: GridNode,
  end: GridNode,
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  // Implementation
}
```

## 4. Weighted Graphs

**Extended in:** `lib/store/gridStore.ts`, `lib/types/index.ts`

### Features:
- **Terrain Types**: Grass (1), Sand (2), Water (3), Forest (4), Mountain (5)
- **Visual Indicators**: Color-coded terrain visualization
- **Cost Display**: Show path costs on visualization

### Terrain Weights:
- Grass: 1 (normal)
- Sand: 2
- Water: 3
- Forest: 4
- Mountain: 5

### UI Components Needed:
- Terrain selector tool
- Weight overlay on grid cells
- Cost display in path visualization

## 5. Export Features

**Components to create:** `components/premium/ExportFeatures.tsx`

### Features:
1. **MP4 Export**
   - Record algorithm visualization as video
   - Use Canvas API + MediaRecorder API
   - Export as downloadable MP4

2. **PDF Reports**
   - Generate comprehensive reports with:
     - Grid visualization
     - Algorithm metrics
     - Performance charts
     - Complexity analysis
   - Use libraries like `jspdf` or `pdfkit`

3. **Code Snippets**
   - Export algorithm implementation code
   - Multiple language support (JavaScript, Python, etc.)

4. **Shareable Embeds**
   - Generate embeddable iframe code
   - Share visualizations on other websites

## Integration Points

### Control Panel
Add premium components to `components/visualizer/ControlPanel.tsx`:
```typescript
{enableCustomScenarios && <CustomScenarios />}
```

### Visualizer Page
Add educational mode to `app/visualizer/page.tsx`:
```typescript
import { EducationalMode } from "@/components/premium/EducationalMode";
// Add to UI
```

### Algorithm Selector
Extend algorithm selector to include advanced algorithms when premium is enabled.

### Grid Visualization
Update `AnimatedGrid` to show:
- Terrain colors for weighted graphs
- Cost labels on cells
- Premium feature indicators

## Testing Premium Features

1. Enable premium mode in Settings
2. All premium features become available
3. Test each feature category:
   - Upload an image and convert to grid
   - Save and load configurations
   - Share via URL
   - Enable educational mode
   - Test weighted graphs
   - Export visualizations

## Future Enhancements

- Payment integration (Stripe, PayPal)
- User authentication
- Cloud storage for saved configurations
- Collaborative features
- Algorithm performance benchmarking
- Custom algorithm builder

