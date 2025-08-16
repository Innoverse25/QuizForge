# Overview

This is a comprehensive web-based quiz application designed for Oxford that operates on a B2B model. The application serves multiple educational institutions with role-based access control including Super Admin (Oxford), School Admins, Teachers, and Students. Each school maintains its own question bank per subject, with sophisticated quiz generation capabilities and detailed analytics. The system features authentication via Replit's OAuth system and supports various question types including MCQ, True/False, Fill-in-the-blank, Drag-and-drop, Ranking, and Matching questions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built using React 18 with TypeScript in a Single Page Application (SPA) architecture. The application uses Vite as the build tool and development server, providing fast hot module replacement and optimized production builds. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, styled with Tailwind CSS for consistent design patterns. State management is handled through TanStack Query (React Query) for server state and React's built-in state management for local component state.

The routing system uses Wouter for client-side navigation, implementing role-based route protection where users are redirected to appropriate dashboards based on their roles. The application follows a mobile-first responsive design approach with dedicated mobile breakpoints and touch-friendly interfaces.

## Backend Architecture
The server implements a Node.js Express application with TypeScript, following RESTful API principles. The architecture uses a layered approach with separation of concerns:

- **Route Layer**: Handles HTTP requests/responses and authentication middleware
- **Storage Layer**: Abstracts database operations with a clean interface
- **Database Layer**: Uses Drizzle ORM with PostgreSQL for type-safe database interactions

The API implements comprehensive role-based access control, where each endpoint validates user permissions before processing requests. Session management is handled through PostgreSQL-stored sessions with configurable TTL.

## Authentication & Authorization
The application integrates with Replit's OpenID Connect (OIDC) authentication system using Passport.js strategy. The authentication flow includes:

- OAuth2/OIDC authentication with Replit identity provider
- Session-based authentication with PostgreSQL session storage
- Role-based authorization with four distinct user roles
- Account approval workflow where Super Admin must approve new accounts
- Automatic redirection to role-appropriate dashboards post-authentication

The system enforces strict permission boundaries where users can only access resources within their scope (school admins can only manage their school, teachers can only access their assigned subjects/grades).

## Database Design
The PostgreSQL database schema implements a multi-tenant architecture supporting multiple schools with shared infrastructure:

- **User Management**: Supports role hierarchy with school-based isolation
- **Content Structure**: Hierarchical organization of schools → subjects → grades → questions → quizzes
- **Quiz System**: Flexible quiz generation with question pooling and randomization
- **Analytics**: Comprehensive tracking of user activities, quiz attempts, and performance metrics
- **Session Storage**: Native PostgreSQL session management for authentication persistence

The schema uses foreign key relationships to maintain data integrity and implements soft deletes for audit trails. Indexing strategy optimizes for common query patterns including user lookups, content filtering by school/subject/grade, and analytics aggregations.

## Question Type System
The application supports six question types with extensible architecture:

- **Multiple Choice Questions (MCQ)**: Single or multiple correct answers
- **True/False**: Binary choice questions
- **Fill-in-the-blank**: Text input with pattern matching
- **Drag & Drop**: Interactive element positioning
- **Ranking**: Ordered list arrangement
- **Matching**: Pair correlation exercises

Each question type implements a common interface allowing for consistent quiz generation and grading logic while maintaining type-specific rendering and interaction patterns.

## Quiz Generation & Management
The quiz system implements intelligent question selection algorithms:

- **Pool-based Selection**: Questions are selected from subject/grade-specific pools
- **Difficulty Balancing**: Automatic distribution across easy/medium/hard questions
- **Randomization**: Question and answer option shuffling for exam integrity
- **Time Management**: Configurable quiz durations with automatic submission
- **Attempt Tracking**: Complete audit trail of student responses and timing

## Real-time Features
The application includes real-time capabilities for enhanced user experience:

- **Quiz Timer**: Client-side countdown with server-side validation
- **Auto-save**: Periodic saving of quiz progress to prevent data loss
- **Live Analytics**: Real-time dashboard updates for administrators

# External Dependencies

## Database Infrastructure
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL for scalable, managed database hosting
- **Drizzle ORM**: Type-safe database toolkit providing schema management, migrations, and query building
- **Drizzle-Kit**: Database migration and schema management tooling

## Authentication Services
- **Replit Authentication**: OpenID Connect integration for secure user authentication
- **Passport.js**: Authentication middleware supporting OIDC strategy
- **OpenID Client**: OAuth2/OIDC client library for identity provider communication

## UI Framework & Styling
- **React**: Frontend framework for building interactive user interfaces
- **Radix UI**: Headless component library providing accessible UI primitives
- **shadcn/ui**: Pre-built component library extending Radix UI with consistent styling
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library providing consistent iconography

## Development Tools
- **Vite**: Build tool and development server with fast HMR and optimized bundling
- **TypeScript**: Static type checking for enhanced code reliability
- **ESBuild**: Fast JavaScript bundler for production builds

## State Management & Data Fetching
- **TanStack Query (React Query)**: Server state management with caching, synchronization, and background updates
- **React Hook Form**: Form state management with validation support
- **Zod**: Schema validation library for runtime type checking

## Session & Storage Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **Express Session**: Session middleware for user authentication persistence

## Routing & Navigation
- **Wouter**: Lightweight client-side routing library for single-page application navigation

## Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx**: Conditional CSS class composition
- **class-variance-authority**: CSS class variants for component styling
- **nanoid**: URL-safe unique ID generation

The application is designed to run in the Replit environment with specific integrations for development tooling and deployment, including Replit-specific Vite plugins for error handling and development features.