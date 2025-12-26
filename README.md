# EV Charging Optimizer

A React application that helps you optimize your electric vehicle charging strategy by balancing cost savings and battery health.

## Features

- **Smart Optimization**: Calculates the optimal mix of AC (slow) and DC (fast) charging
- **Cost Analysis**: Visualizes charging costs, battery degradation costs, and total annual costs
- **Interactive Charts**: Real-time graphs showing cost trends across different charging ratios
- **Customizable Parameters**: Adjust charging costs, battery specs, usage patterns, and advanced degradation settings
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the App

### Development Mode

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in the terminal).

### Build for Production

Create an optimized production build:
```bash
npm run build
```

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## Project Structure

```
battery_optimizer/
├── src/
│   ├── components/
│   │   └── EVChargingOptimizer.tsx  # Main component
│   ├── App.tsx                       # App entry component
│   ├── main.tsx                      # React entry point
│   └── index.css                     # Tailwind CSS imports
├── index.html                        # HTML template
├── package.json                      # Dependencies and scripts
├── vite.config.ts                    # Vite configuration
├── tsconfig.json                     # TypeScript configuration
├── tailwind.config.js               # Tailwind CSS configuration
└── postcss.config.js                # PostCSS configuration
```

## Technologies Used

- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Recharts** - Chart library
- **Lucide React** - Icons

## Usage

1. Adjust the basic parameters:
   - DC and AC charging costs per kilometer
   - Battery capacity and replacement cost
   - Annual driving distance
   - Vehicle age
   - Planning horizon

2. Optionally adjust advanced parameters:
   - DC degradation factor
   - Base degradation rate

3. View the optimal charging strategy and cost breakdown in real-time.

## License

MIT

