# Overview

This is a CSV to Gantt Chart Converter application built with a modern full-stack TypeScript architecture. The application allows users to upload CSV files and automatically transforms them into interactive Gantt charts for project planning and timeline visualization. It features a React frontend with shadcn/ui components, an Express.js backend with file upload capabilities, and uses Drizzle ORM for database operations with PostgreSQL.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **File Processing**: PapaParse for CSV parsing and transformation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **File Upload**: Multer middleware for handling CSV file uploads (10MB limit)
- **Storage**: In-memory storage implementation (MemStorage class) for development
- **API Design**: RESTful endpoints for CSV upload and Gantt data management
- **Development Tools**: Hot module replacement with Vite integration

## Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema**: Single table for CSV files with JSONB columns for original and transformed data
- **Migrations**: Drizzle Kit for schema management

## Data Transformation Pipeline
- **CSV Parsing**: Flexible column mapping for task names, dates, and dependencies
- **Validation**: Input validation using Zod schemas
- **Gantt Conversion**: Automatic transformation of CSV data into Gantt chart format
- **Error Handling**: Comprehensive error handling for malformed CSV data

## Development Environment
- **Monorepo Structure**: Client and server code in separate directories with shared schema
- **Hot Reload**: Development server with automatic restart on file changes
- **TypeScript**: Strict type checking across the entire codebase
- **Build Process**: Vite for frontend, esbuild for backend bundling

## Key Design Decisions
- **Hybrid Architecture**: The app uses both React and Vue composables, suggesting a transition or mixed approach
- **JSONB Storage**: Uses PostgreSQL JSONB for flexible storage of CSV and Gantt data structures
- **Memory Storage**: Currently uses in-memory storage for development, easily replaceable with database implementation
- **Component Architecture**: Leverages shadcn/ui for consistent, accessible UI components
- **Type Safety**: Heavy use of TypeScript and Zod for runtime type validation

# External Dependencies

## Database
- **PostgreSQL**: Primary database using Neon Database serverless
- **Connection**: Via DATABASE_URL environment variable
- **ORM**: Drizzle ORM with connection pooling

## UI Framework & Components
- **Radix UI**: Headless UI primitives for accessibility
- **shadcn/ui**: Pre-built component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

## File Processing
- **Multer**: File upload middleware
- **PapaParse**: CSV parsing library

## Development Tools
- **Vite**: Frontend build tool and development server
- **TanStack React Query**: Server state management
- **Wouter**: Lightweight routing library
- **Replit Integration**: Development environment plugins for Replit

## External Services
- **Google Fonts**: Inter font family
- **Font Awesome**: Icon library (CDN)
- **Replit Services**: Development banner and cartographer plugins