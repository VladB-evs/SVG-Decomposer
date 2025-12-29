
# SVG Decomposer PRO

A high-performance web utility designed for designers and frontend engineers to decompose complex SVG files into individual, coordinate-accurate layers.

## 🚀 Features

- **Layer Extraction**: Automatically splits top-level SVG elements into individual files.
- **Coordinate Preservation**: Each layer retains its original `viewBox` and global positioning.
- **Hierarchical Sorting**: Displays layers from top-to-bottom, matching professional design tool (Figma/Illustrator) logic.
- **Multi-Format Export**: 
  - **SVG**: Pure vector output.
  - **PNG**: Transparent high-DPI raster.
  - **JPEG**: Flattened raster on white background.
- **Batch Processing**: Download all extracted layers in a organized `.zip` bundle.
- **Global Stats**: Real-time tracking of processed artwork and complexity metrics.
- **Preview Modes**: Toggle between transparency grid, light, and dark modes for contrast checking.

## 🛠 Tech Stack

- **React 19**: Modern UI component architecture.
- **Tailwind CSS**: Utility-first styling for a professional grade UI.
- **JSZip**: Client-side ZIP generation.
- **Lucide React**: Beautiful vector iconography.
- **HTML5 Canvas**: On-the-fly rasterization engine.

## 📦 Getting Started

### Local Development

1. Clone the repository.
2. Ensure you have a local web server (e.g., Live Server for VSCode) or use a modern bundler.
3. Open `index.html`.

### Usage

**Option 1 - Local**

1. **Upload**: Drag and drop any `.svg` file into the primary landing zone.
2. **Review**: Check the extracted layers in the grid. Rename them if needed.
3. **Download**: Either download individual layers in your preferred format or use the **Batch Export** button to get everything at once.

**Option 2 - Hosted**

1. Access https://svg-decomposer.vercel.app/ 
2. Decompose away :)

## 📄 License

MIT License - feel free to use for personal or commercial projects.
