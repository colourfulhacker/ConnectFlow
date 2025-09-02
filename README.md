# ConnectFlow - AI-Powered Project Quotation Platform

A modern web application that provides AI-powered project quotations for software development services, built with React, TypeScript, and Vercel.

## Features

- 🤖 AI-powered project quotation using Google Gemini AI
- 🎨 Modern, responsive UI with Tailwind CSS
- ⚡ Fast development with Vite
- 🔒 Type-safe with TypeScript and Zod validation
- 📱 Mobile-first design
- 🚀 Optimized for Vercel deployment

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Vercel Serverless Functions, Node.js
- **AI**: Google Gemini AI
- **Database**: In-memory storage (can be extended to PostgreSQL)
- **Deployment**: Vercel

## Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=your_database_url_here (optional)
NODE_ENV=production
```

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp env.example .env.local
# Edit .env.local with your actual values
```

3. Start the development server:
```bash
npm run dev
```

## Deployment to Vercel

### Prerequisites

1. A Vercel account
2. A Google Gemini AI API key
3. (Optional) A PostgreSQL database URL

### Deployment Steps

1. **Connect your repository to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will automatically detect the configuration

2. **Set environment variables in Vercel:**
   - Go to your project settings in Vercel
   - Navigate to "Environment Variables"
   - Add the following variables:
     - `GEMINI_API_KEY`: Your Google Gemini AI API key
     - `DATABASE_URL`: Your database URL (if using PostgreSQL)
     - `NODE_ENV`: `production`

3. **Deploy:**
   - Vercel will automatically build and deploy your application
   - The build process will:
     - Build the React frontend using Vite
     - Set up serverless functions for the API endpoints

### Project Structure

```
├── api/                    # Vercel serverless functions
│   └── quotation.ts       # Quotation API endpoint
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and configurations
│   │   └── hooks/         # Custom React hooks
│   └── package.json       # Client dependencies
├── server/                # Server utilities (for development)
│   ├── services/          # AI service implementations
│   └── storage.ts         # Storage implementations
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schemas and types
├── vercel.json            # Vercel configuration
├── vite.config.ts         # Vite configuration
└── package.json           # Root package.json
```

### API Endpoints

- `POST /api/quotation` - Generate AI-powered project quotation
- `GET /api/quotation/:requestId` - Retrieve quotation by ID

### Build Process

The application uses a dual build process:

1. **Frontend Build**: Vite builds the React application to `dist/public`
2. **API Functions**: Vercel automatically handles serverless function deployment

### Configuration Files

- `vercel.json`: Vercel deployment configuration
- `vite.config.ts`: Vite build configuration
- `tailwind.config.ts`: Tailwind CSS configuration
- `tsconfig.json`: TypeScript configuration

## Troubleshooting

### Common Issues

1. **Build Failures**: Ensure all environment variables are set in Vercel
2. **API Errors**: Check that `GEMINI_API_KEY` is valid and has proper permissions
3. **CORS Issues**: The API endpoints include CORS headers for cross-origin requests

### Development vs Production

- **Development**: Uses Express server with Vite middleware
- **Production**: Uses Vercel serverless functions with static file serving

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally
5. Submit a pull request

## License

MIT License - see LICENSE file for details
