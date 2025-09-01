# Micro-Frontend Architecture PoC

A comprehensive Proof of Concept demonstrating micro-frontend architecture using Module Federation with React, Vue, and Angular applications working together seamlessly.

## 🚀 Live Demo

**[View Live Application](https://traemicro-frontendx96f-jeffs-projects-47bd9674.vercel.app)**

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Development](#-development)
- [Build & Deployment](#-build--deployment)
- [Project Structure](#-project-structure)
- [Communication Patterns](#-communication-patterns)
- [Troubleshooting](#-troubleshooting)

## 🎯 Project Overview

This project demonstrates a comprehensive micro-frontend architecture that addresses the challenges of building scalable, maintainable frontend applications. It enables independent development, deployment, and scaling of different UI components while maintaining a seamless user experience.

### Key Features

- **Multi-Framework Integration**: React, Vue, and Angular applications working together
- **Module Federation**: Webpack 5 Module Federation for runtime integration
- **Independent Development**: Each micro-frontend can be developed and deployed independently
- **Shared Dependencies**: Optimized bundle sizes through shared libraries
- **Event-Driven Communication**: Custom event bus for inter-application communication
- **Centralized Routing**: Coordinated navigation across micro-frontends
- **Responsive Design**: Mobile-first approach with Tailwind CSS

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Container App (React)                    │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐  │
│  │  Module         │ │   Event Bus     │ │   Routing    │  │
│  │  Federation     │ │   System        │ │ Orchestrator │  │
│  └─────────────────┘ └─────────────────┘ └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
           │                    │                    │
           ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Products MFE  │  │  Profile MFE    │  │ Dashboard MFE   │
│    (React)      │  │    (Vue)        │  │   (Angular)     │
│                 │  │                 │  │                 │
│ • Product List  │  │ • Authentication│  │ • Analytics     │
│ • Product Detail│  │ • User Profile  │  │ • Reports       │
│ • Shopping Cart │  │ • Settings      │  │ • Data Viz      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## 🛠️ Technology Stack

### Container Application
- **Framework**: React 18
- **Bundler**: Webpack 5 + Module Federation
- **Routing**: React Router 6
- **Styling**: Tailwind CSS

### Micro-Frontends
- **Products**: React 18 + Zustand (State Management)
- **Profile**: Vue 3 + Pinia (State Management)
- **Dashboard**: Angular 16 + RxJS

### Shared Technologies
- **Module Federation**: Webpack 5 Module Federation Plugin
- **Styling**: Tailwind CSS (shared design tokens)
- **Communication**: Custom Event Bus + RxJS
- **Build Tools**: Webpack 5, Babel, TypeScript
- **Deployment**: Vercel

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js**: Version 18.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **Git**: For cloning the repository

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd micro-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install dependencies for all micro-frontends**
   ```bash
   cd container && npm install && cd ..
   cd products && npm install && cd ..
   cd profile && npm install && cd ..
   cd dashboard && npm install && cd ..
   ```

4. **Start all applications**
   ```bash
   npm run mfe:dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000` to see the container application with all micro-frontends loaded.

## 💻 Development

### Running Individual Applications

You can run each micro-frontend independently for focused development:

```bash
# Container application (port 3000)
npm run container:dev

# Products micro-frontend (port 3001)
npm run products:dev

# Profile micro-frontend (port 3002)
npm run profile:dev

# Dashboard micro-frontend (port 3003)
npm run dashboard:dev
```

### Running All Applications Together

```bash
# Start all micro-frontends simultaneously
npm run mfe:dev
```

This command uses `concurrently` to start all applications at once. The container application will be available at `http://localhost:3000`.

### Development URLs

- **Container**: http://localhost:3000
- **Products**: http://localhost:3001
- **Profile**: http://localhost:3002
- **Dashboard**: http://localhost:3003

## 🏗️ Build & Deployment

### Building for Production

```bash
# Build all applications
npm run build:container
npm run build:products
npm run build:profile
npm run build:dashboard

# Or build container only (for deployment)
npm run build
```

### Deployment to Vercel

The project is configured for automatic deployment to Vercel:

1. **Connect your repository to Vercel**
2. **Configure environment variables** (if needed)
3. **Deploy**: Vercel will automatically build and deploy using the `vercel.json` configuration

The build process:
- Builds the container application with production Module Federation configuration
- Configures remote URLs for production environment
- Optimizes bundles and assets for production

## 📁 Project Structure

```
micro-frontend/
├── container/                 # Main container application (React)
│   ├── src/
│   │   ├── components/       # Shared components
│   │   ├── utils/           # Utility functions
│   │   └── App.tsx          # Main application component
│   ├── webpack.config.js    # Module Federation configuration
│   └── package.json
├── products/                 # Products micro-frontend (React)
│   ├── src/
│   │   ├── components/      # Product-related components
│   │   ├── pages/          # Product pages
│   │   └── bootstrap.tsx    # MFE bootstrap
│   └── webpack.config.js
├── profile/                  # Profile micro-frontend (Vue)
│   ├── src/
│   │   ├── components/      # Profile components
│   │   ├── views/          # Vue views
│   │   └── main.ts         # Vue application entry
│   └── webpack.config.js
├── dashboard/                # Dashboard micro-frontend (Angular)
│   ├── src/
│   │   ├── app/            # Angular application
│   │   └── main.ts         # Angular bootstrap
│   └── webpack.config.js
├── api/                      # Backend API (Express)
├── .trae/documents/          # Project documentation
├── vercel.json              # Vercel deployment configuration
└── package.json             # Root package configuration
```

## 🔄 Communication Patterns

### Event Bus Communication

Micro-frontends communicate through a custom event bus:

```typescript
// Publishing events
window.eventBus.publish({
  type: 'CART_UPDATED',
  payload: { items: cartItems, total: cartTotal },
  source: 'products-mfe'
});

// Subscribing to events
window.eventBus.subscribe('CART_UPDATED', (message) => {
  updateCartBadge(message.payload.items.length);
});
```

### Shared State Management

```typescript
// Setting shared state
window.sharedState.set('user', {
  id: '123',
  name: 'John Doe',
  isAuthenticated: true
});

// Subscribing to state changes
window.sharedState.subscribe('user', (user) => {
  if (user.isAuthenticated) {
    showAuthenticatedUI();
  }
});
```

## 🔧 Troubleshooting

### Common Issues

1. **Port conflicts**
   - Make sure ports 3000-3003 are available
   - Kill any processes using these ports: `lsof -ti:3000 | xargs kill -9`

2. **Module Federation errors**
   - Ensure all micro-frontends are running before accessing the container
   - Check webpack configurations for correct remote URLs

3. **Dependency conflicts**
   - Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
   - Ensure shared dependencies have compatible versions

4. **Build failures**
   - Check that all micro-frontends build successfully individually
   - Verify production URLs in webpack configurations

### Development Tips

- **Hot Reload**: Each micro-frontend supports hot module replacement
- **Independent Development**: You can develop each MFE separately
- **Debugging**: Use browser dev tools to inspect Module Federation loading
- **Network Tab**: Monitor remote module loading in browser network tab

### Getting Help

If you encounter issues:
1. Check the browser console for errors
2. Verify all applications are running on correct ports
3. Ensure webpack configurations are correct
4. Check network requests for failed module loading

---

**Built with ❤️ using Module Federation and modern web technologies**
