# AlgoViz - Interactive Algorithm Visualizer

A professional, feature-rich web application for visualizing pathfinding algorithms with real-time animations, performance metrics, and educational tools.

![AlgoViz](https://img.shields.io/badge/version-1.0.0-blue) ![Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Features

### Core Features (Free)

- **Interactive Grid Visualization**
  - Customizable grid dimensions (5x5 to 100x150)
  - Click and drag to draw/erase walls
  - Drag start and end points
  - Smooth animations with Framer Motion

- **Pathfinding Algorithms**
  - **A\* Search** - Optimal pathfinding with heuristic guidance
  - **Dijkstra's Algorithm** - Shortest path in weighted graphs
  - **Breadth-First Search (BFS)** - Level-by-level exploration
  - **Depth-First Search (DFS)** - Deep exploration strategy

- **Real-time Metrics**
  - Nodes explored and visited
  - Path length and execution time
  - Space complexity tracking
  - Queue/stack size monitoring
  - Performance charts (Recharts)

- **User Experience**
  - Dark mode by default with theme toggle
  - Keyboard shortcuts (Space, R, C, M, ?)
  - Responsive design
  - Smooth animations and transitions
  - Tutorial overlay for first-time users

### Premium Features

- **Custom Scenarios**
  - Upload images and convert to grids
  - Save/load grid configurations
  - Share configurations via URL
  - Preset challenges and mazes

- **Educational Mode**
  - Step-by-step algorithm explanations
  - Code view with implementations
  - Complexity analysis (time/space)
  - Interactive quiz mode

- **Advanced Algorithms**
  - Bidirectional Search
  - Jump Point Search (JPS)
  - Theta* (any-angle pathfinding)
  - D* Lite (dynamic replanning)

- **Weighted Graphs**
  - Terrain types (Grass, Sand, Water, Forest, Mountain)
  - Visual weight indicators
  - Cost display on paths

- **Export Features**
  - Download as MP4 video
  - Generate PDF reports
  - Export code snippets (JavaScript/Python)
  - Shareable embed codes

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Accessible component library
- **Framer Motion** - Smooth animations
- **Zustand** - Lightweight state management
- **Recharts** - Data visualization

### Algorithms
- Custom implementations of pathfinding algorithms
- Generator functions for step-by-step visualization
- Performance-optimized for large grids

### Development Tools
- **ESLint** - Code linting
- **Jest** - Unit testing
- **TypeScript** - Static type checking

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Git

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/algoviz.git
   cd algoviz
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   # Add other environment variables as needed
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. **Push your code to GitHub**

2. **Import project in Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. **Configure environment variables**
   - Add all variables from `.env.local` in Vercel dashboard
   - Set `NEXT_PUBLIC_APP_URL` to your production URL

4. **Deploy**
   - Vercel will automatically deploy on every push to main
   - Custom domains can be configured in project settings

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Analytics (Optional)
NEXT_PUBLIC_GA_ID=your-google-analytics-id

# SEO
GOOGLE_VERIFICATION=your-google-verification-code

# Authentication (Optional - for premium features)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Stripe (Optional - for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your-stripe-key
STRIPE_SECRET_KEY=your-stripe-secret
```

## 📖 Usage Guide

### Basic Usage

1. **Navigate to Visualizer**
   - Click "Get Started" on the landing page
   - Or go to `/visualizer`

2. **Set up the Grid**
   - Use sliders to adjust grid size
   - Click and drag to draw walls
   - Right-click to set start/end points
   - Or drag start/end nodes to move them

3. **Run an Algorithm**
   - Select algorithm from dropdown
   - Click "Run Algorithm" or press Space
   - Watch the visualization unfold

4. **Control Playback**
   - Use Play/Pause buttons
   - Step forward/backward
   - Adjust animation speed
   - Use timeline scrubber

### Keyboard Shortcuts

- `Space` - Run/Pause algorithm
- `R` - Reset grid
- `C` - Clear walls
- `M` - Generate random maze
- `?` - Show keyboard shortcuts
- `Esc` - Close dialogs
- `←` / `→` - Step backward/forward

### Premium Features

1. **Enable Premium Mode**
   - Click Settings icon (gear)
   - Toggle "Enable Premium Mode"
   - All premium features unlock

2. **Custom Scenarios**
   - Upload an image to convert to grid
   - Save your grid configuration
   - Share via URL
   - Load preset challenges

3. **Educational Mode**
   - View step-by-step explanations
   - See algorithm code
   - Analyze complexity
   - Take interactive quizzes

## 🏗️ Project Structure

```
algoviz/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with SEO
│   ├── page.tsx           # Landing page
│   ├── visualizer/        # Main visualizer page
│   └── pricing/           # Pricing page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── visualizer/        # Visualization components
│   ├── premium/           # Premium feature components
│   └── landing/           # Landing page components
├── lib/
│   ├── algorithms/        # Algorithm implementations
│   ├── store/             # Zustand stores
│   └── utils/             # Utility functions
├── hooks/                  # Custom React hooks
├── __tests__/             # Test files
└── public/                # Static assets
```

## 🧩 Key Components

### Algorithms
- All algorithms are generator functions that yield `AlgorithmStep` objects
- Each step includes visited nodes, current node, path, and metrics
- Algorithms support diagonal movement and weighted edges

### State Management
- `gridStore` - Grid state, cell states, dimensions
- `algorithmStore` - Selected algorithm, speed, running state
- `featureFlags` - Premium feature flags

### Animation
- `AnimationController` - Manages playback, speed, steps
- `useAlgorithmAnimation` - React hook for algorithm execution
- Framer Motion for smooth cell animations

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add tests for new features
   - Update documentation as needed

4. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```

5. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Open a Pull Request**
   - Describe your changes
   - Reference any related issues

### Code Style

- Use TypeScript for all new code
- Follow ESLint rules
- Use meaningful variable names
- Add JSDoc comments for functions
- Write tests for algorithms

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the component library
- [Framer Motion](https://www.framer.com/motion/) for animations
- [Recharts](https://recharts.org/) for data visualization
- Algorithm implementations inspired by various educational resources

## 📧 Support

For questions, issues, or feature requests:
- Open an issue on GitHub
- Check the [documentation](PREMIUM_FEATURES.md)
- Contact: support@algoviz.com

## 🗺️ Roadmap

- [ ] Additional advanced algorithms (JPS, Theta*, D* Lite)
- [ ] User authentication and profiles
- [ ] Cloud storage for saved configurations
- [ ] Collaborative features
- [ ] Mobile app version
- [ ] API for programmatic access
- [ ] Algorithm performance benchmarking
- [ ] Custom algorithm builder

---

Made with ❤️ by the AlgoViz team
