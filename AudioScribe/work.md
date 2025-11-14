# Audio Transcription Application

## Overview

This is a full-stack audio transcription application that allows users to record audio directly in the browser or upload audio files, then converts them to text using OpenAI's Whisper API. The application is built with a React frontend using Vite, an Express.js backend, and follows Material Design 3 principles for a clean, productivity-focused interface.

The app supports multiple audio formats (MP3, WAV, M4A, OGG, WebM, FLAC, AAC) with a 25MB file size limit. Transcriptions are stored and can be viewed, copied, or deleted through an intuitive card-based interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool:**
- React 18 with TypeScript
- Vite for fast development and optimized production builds
- Wouter for lightweight client-side routing

**State Management:**
- TanStack Query (React Query) for server state management and caching
- Local component state with React hooks for UI interactions
- No global state management library (Redux/Zustand) - keeping state close to components

**UI Component Strategy:**
- Radix UI primitives for accessible, unstyled component foundation
- shadcn/ui component library (New York style variant)
- Tailwind CSS for styling with custom design tokens
- Class Variance Authority (CVA) for component variant management

**Design System:**
- Material Design 3 inspired with productivity customizations
- Typography: Inter for UI/body text, JetBrains Mono for timestamps
- Spacing system: Tailwind's default scale (4px base unit)
- Custom color system using HSL CSS variables for theme flexibility
- Focus on data-dense displays with clear information hierarchy

**Key UI Features:**
- Tab-based interface for switching between record and upload modes
- Real-time audio level visualization during recording
- Drag-and-drop file upload zone
- Responsive card layout for transcription history
- Toast notifications for user feedback

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript
- ESM modules (type: "module")
- Custom middleware for request logging and JSON parsing

**API Design:**
- RESTful API endpoints under `/api` namespace
- Routes:
  - `GET /api/transcriptions` - Fetch all transcriptions
  - `POST /api/transcriptions` - Upload and transcribe audio
  - `DELETE /api/transcriptions/:id` - Delete a transcription

**File Upload Handling:**
- Multer middleware for multipart/form-data processing
- Temporary file storage in `/tmp/uploads/`
- File type validation against allowed audio MIME types
- 25MB file size limit enforced at middleware level

**Audio Processing:**
- OpenAI Whisper API (whisper-1 model) for speech-to-text conversion
- File streaming to OpenAI API to minimize memory usage
- Temporary file cleanup after processing

**Data Storage:**
- In-memory storage implementation (MemStorage class) for development
- Interface-based design (IStorage) allows easy swap to database
- Schema defined with Drizzle ORM for future PostgreSQL integration
- Schema includes: id, filename, text, duration, createdAt fields

**Development Tools:**
- Vite middleware mode for HMR during development
- Custom error logging with formatted timestamps
- Request/response logging for API endpoints
- Replit-specific plugins for enhanced development experience

### Data Storage Solutions

**Current Implementation:**
- In-memory Map-based storage (temporary, development-focused)
- Data persists only during server runtime
- Transcriptions sorted by creation date (newest first)

**Database Schema (Prepared for PostgreSQL):**
- Drizzle ORM schema definition in `shared/schema.ts`
- PostgreSQL dialect configured in `drizzle.config.ts`
- Table: `transcriptions`
  - `id`: UUID primary key (auto-generated)
  - `filename`: Text field for original file name
  - `text`: Text field for transcription content
  - `duration`: Integer for audio duration in seconds
  - `createdAt`: Timestamp with automatic default

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- Migration files output to `./migrations` directory
- Ready to connect to Neon Database or any PostgreSQL instance
- Environment variable `DATABASE_URL` expected for connection

**Data Validation:**
- Zod schemas generated from Drizzle schema
- Type-safe insert operations with `insertTranscriptionSchema`
- Shared types between frontend and backend via `@shared` alias

### External Dependencies

**AI/ML Services:**
- **OpenAI API**: Whisper-1 model for audio transcription
  - Requires `OPENAI_API_KEY` environment variable
  - Supports multiple audio formats
  - Returns transcription text and duration

**Database (Prepared):**
- **Neon Database**: Serverless PostgreSQL (via @neondatabase/serverless)
  - Not currently active, using in-memory storage
  - Configuration ready in drizzle.config.ts
  - Requires `DATABASE_URL` environment variable when enabled

**UI Component Libraries:**
- **Radix UI**: 20+ accessible component primitives
  - Dialog, Dropdown, Toast, Tabs, and more
  - Unstyled, fully customizable
  - ARIA-compliant accessibility

**Development Dependencies:**
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety across frontend and backend
- **Tailwind CSS**: Utility-first styling framework
- **PostCSS**: CSS processing with autoprefixer

**Font Resources:**
- **Google Fonts**: Inter (UI font) and JetBrains Mono (monospace)
  - Loaded via CDN in index.html
  - Weights: 400, 500, 600, 700 for Inter
  - Weights: 400, 500 for JetBrains Mono

**Browser APIs Used:**
- MediaRecorder API for audio recording
- Web Audio API for audio level visualization
- File API for drag-and-drop uploads
- Clipboard API for copy functionality

**Session Management:**
- connect-pg-simple for PostgreSQL session storage (prepared but not active)
- Express session middleware ready for authentication implementation