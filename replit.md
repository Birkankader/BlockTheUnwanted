# Content Filter Application

## Overview

This is a full-stack web application that demonstrates content filtering functionality for social media posts, plus a complete Chrome extension for real Twitter filtering. The application includes both a web demo and a production-ready browser extension that filters Twitter/X content in real-time. The web app serves as a testing environment while the Chrome extension provides actual Twitter content filtering.

## System Architecture

The application follows a full-stack architecture with clear separation between frontend and backend components:

- **Frontend**: React-based SPA with TypeScript, using Vite for bundling and development
- **Backend**: Express.js server with RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **UI Framework**: Tailwind CSS with shadcn/ui components for consistent styling
- **State Management**: TanStack Query for server state management

## Key Components

### Frontend Architecture
- **React 18** with TypeScript for type safety
- **Vite** as the build tool and development server
- **Wouter** for lightweight client-side routing
- **TanStack Query** for efficient data fetching and caching
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with proper HTTP status codes
- **Drizzle ORM** for database operations with schema validation
- **Zod** for runtime type validation
- **Memory storage fallback** for development/testing

### Database Schema
The application uses PostgreSQL with three main tables:
- **users**: User authentication and management
- **filter_keywords**: Stores filtering keywords with user associations
- **filter_stats**: Performance metrics and statistics

## Data Flow

1. **Client Requests**: React frontend makes API calls through TanStack Query
2. **API Processing**: Express server validates requests using Zod schemas
3. **Database Operations**: Drizzle ORM handles database interactions with type safety
4. **Response Handling**: Server returns JSON responses with appropriate status codes
5. **State Updates**: TanStack Query manages cache invalidation and UI updates

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **drizzle-orm**: Type-safe database ORM with PostgreSQL dialect
- **@tanstack/react-query**: Data fetching and state management
- **@radix-ui/react-**: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework

### Development Tools
- **Vite**: Fast build tool with HMR support
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Fast JavaScript bundler for production builds

## Deployment Strategy

The application is configured for deployment on Replit with the following setup:

### Development Environment
- **Node.js 20** runtime environment
- **PostgreSQL 16** database instance
- **Auto-scaling deployment** target for production
- **Port 5000** for local development, mapped to port 80 externally

### Build Process
1. **Development**: `npm run dev` - Runs both frontend and backend with hot reloading
2. **Production Build**: `npm run build` - Creates optimized production bundles
3. **Production Start**: `npm run start` - Serves the built application

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required)
- **NODE_ENV**: Environment flag (development/production)
- **REPL_ID**: Replit-specific configuration for development tools

## Recent Changes

### Two-Tier System Implementation (June 15, 2025)
- **Free Tier**: Local processing with Tesseract.js OCR and face-api.js face detection
- **Premium Tier**: Server-based OpenAI GPT-4o integration for advanced analysis
- **Tier Management UI**: New popup tab for seamless switching between tiers
- **Local Model Integration**: WebAssembly models packaged with extension for offline processing
- **Dynamic Content Processing**: Automatic analyzer selection based on user tier
- **Zero API Dependencies**: Free tier operates completely offline with no external calls
- **Premium Features**: Advanced OCR, video speech-to-text, and AI-powered content understanding
- **Comprehensive Statistics**: Real-time tracking across both tiers with performance metrics

### Local Analyzer Initialization Fix (June 15, 2025)
- **Root Cause Identified**: Local analyzer was implemented but never actually used due to initialization failures
- **Script Loading Sequence**: Added waitForAnalyzers() function to ensure proper library loading order
- **Forced Free Tier**: Extension now defaults to free tier mode when no premium configuration exists
- **Enhanced Debug Logging**: Comprehensive logging throughout initialization to track analyzer usage
- **Graceful Model Loading**: Tesseract and Face-API initialization handle failures without breaking the system
- **Immediate Testing**: Added functionality tests during initialization to verify analyzer works properly
- **Fallback System**: Created robust fallbacks for OCR and face detection when external dependencies fail
- **Extension Context Protection**: Added validation to prevent context invalidation errors during storage operations

### Keyword Persistence Critical Fix (June 15, 2025)
- **Root Cause Identified**: Content script was overwriting keyword storage when updating stats
- **Storage Separation**: Split stats updates from keyword storage to prevent conflicts
- **Enhanced Debugging**: Added comprehensive storage debugging tools and verification
- **Immediate Persistence**: Keywords now persist correctly across page refreshes and filtering events
- **Real-time Updates**: Instant filtering when keywords are added/removed from popup
- **Storage Integrity**: Implemented verification checks to ensure keywords are never lost

### Community Filtering Feature (June 15, 2025)
- **Community Name Detection**: Blocks tweets from specific Twitter communities by name or link
- **Header-Based Filtering**: Detects community names appearing above profile names in tweet headers  
- **Thread Reply Filtering**: Blocks reply tweets and member posts connected to filtered community content
- **Member Badge Detection**: Identifies and filters community member tweets that follow blocked posts
- **Smart URL Processing**: Extracts community IDs from Twitter community links automatically
- **Real-time Implementation**: Communities are blocked immediately when added to the filter list
- **Comprehensive Coverage**: Handles various Twitter community display patterns and languages

### Web Application Demo Features
- **Content Analyzer**: Real-time OCR and video analysis testing interface
- **Blocked Content Logs**: Comprehensive tracking of filtered content with detailed analysis
- **Mock Data Enhancement**: Added OCR-detectable content examples for demonstration
- **Performance Monitoring**: Live processing time and efficiency metrics

## Changelog

- June 15, 2025. Initial web application setup
- June 15, 2025. Chrome extension development completed

## User Preferences

Preferred communication style: Simple, everyday language.