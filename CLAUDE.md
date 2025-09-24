# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GOMMS (GS Operation Maintenance Management System) is a Next.js-based equipment management platform with Korean language interface. It integrates with a MISO AI API for intelligent equipment analysis and provides three main features:
- 정비이력 관리 (Maintenance History Management) 
- 운전이력 관리 (Operation History Management)
- 계획예방정비 기술 정산서 (Preventive Maintenance Technical Reports)

## Commands

Build and run the application:
```bash
pnpm install    # Install dependencies
pnpm dev        # Run development server
pnpm build      # Build for production  
pnpm lint       # Run ESLint
```

## Architecture Overview

### Tech Stack
- **Frontend**: Next.js 14.2.16 with TypeScript, React 18, Tailwind CSS v4
- **UI Components**: Custom component library based on Radix UI primitives (in `/components/ui/`)
- **Styling**: Tailwind CSS with custom animations via `tailwindcss-animate`
- **State Management**: React hooks and context
- **API Communication**: Fetch API with custom clients

### Key Directories
- `/app/` - Next.js app router pages and API routes
  - `/api/` - Backend API endpoints (equipment, maintenance, miso, operation, preventive-maintenance)
  - Page routes: `/failure-maintenance`, `/operation-history`, `/preventive-maintenance`, `/miso-chat`
- `/components/` - React components organized by feature
- `/lib/` - Core utilities and business logic
- `/docs/` - Project documentation and MISO API samples

### MISO API Integration

The MISO API is a critical external dependency that provides AI-powered analysis of equipment data. Key implementation details:

1. **Endpoint**: Configured via environment variable (not hardcoded)
2. **Authentication**: Bearer token authentication
3. **Request Format**: POST requests with `{inputs: {context: string}, mode: "blocking", user: string}`
4. **Response Handling**: 
   - Implements retry logic (3 attempts with exponential backoff)
   - Parses both plain JSON and markdown-wrapped JSON responses
   - Caches responses to reduce API calls
5. **Error States**: Handles timeouts, HTML error pages, and malformed JSON

The API returns analysis results in two main formats:
- **Maintenance Records**: Contains fields like `tm_title`, `work_name`, `unit`, `symptom`, etc.
- **Operational Data**: Contains `equipment`, `value`, `alarm`, `unit`, `date` fields

### Data Flow

1. User enters query on home page (`/app/page.tsx`)
2. Query sent to `/api/miso` which calls external MISO API
3. Response is parsed and categorized as either maintenance or operational data
4. Data stored in sessionStorage and user redirected to appropriate view page
5. View pages retrieve and display the analysis results

### Important Configuration

The project has ESLint and TypeScript build errors disabled in `next.config.mjs`:
```javascript
eslint: { ignoreDuringBuilds: true }
typescript: { ignoreBuildErrors: true }
```

This allows rapid development but should be addressed for production readiness.

### Database Structure

Currently uses mock data (`/lib/mock-data.ts`) but has database utilities prepared in `/lib/database.ts`. SQL scripts for table creation and seeding are available in `/scripts/`.

## Development Guidelines

1. All user-facing text should be in Korean
2. Use the existing UI component library in `/components/ui/` for consistency
3. Follow the established pattern for MISO API integration when adding new analysis features
4. Cache API responses where appropriate to minimize external API calls
5. Handle loading states and errors gracefully with user-friendly Korean messages

## Testing

Currently no test framework is configured. When implementing tests, check package.json for any test-related scripts first.