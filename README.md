<picture>
  <source media="(prefers-color-scheme: light)" srcset="public/page-title.svg" />
  <source media="(prefers-color-scheme: dark)" srcset="public/page-title.svg" />
  <img alt="Analytics with C1" src="public/page-title.svg" />
</picture>

## Introduction

Experience the power of intelligent Enterprise Architecture analytics through [Thesys](https://www.thesys.dev/), where large language models and generative UI combine to create dynamic, context-aware analytics dashboards. Powered by ABACUS enterprise architecture data, this platform transforms complex EA models into interactive visualizations, relationship maps, and strategic insights. From automatically generated component visualizations to dependency analysis and capability mapping, this demo showcases how generative UI makes enterprise architecture accessible, visual, and actionable.

## Demo

[![Built with Thesys](https://thesys.dev/built-with-thesys-badge.svg)](https://thesys.dev)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-analytics--with--c1.vercel.app-blue?style=for-the-badge&logo=vercel&logo=link)](https://analytics-with-c1.vercel.app/)

## Overview

This project reimagines what Enterprise Architecture analytics could be if combined with Thesys GenUI:

1. **Comprehensive EA Data** - Access 512 components from ABACUS including applications, processes, capabilities, departments, and strategic elements
2. **Advanced LLM Analysis** - Uses AI to analyze architecture data, identify patterns, dependencies, and provide strategic insights
3. **Generative UI Dashboards** - Dynamic charts, relationship maps, and analytics components created on-the-fly based on your queries using C1
4. **Interactive Visualizations** - A responsive interface that adapts to different types of enterprise architecture analysis requests

Unlike traditional EA tools that show static diagrams or AI platforms that generate plain text, this project creates rich, visual, and interactive enterprise architecture dashboards tailored to each analytical query.

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **UI**: Tailwind CSS, SASS, and Thesys GenUI SDK
- **AI Integration**: Thesys C1 SDK, Anthropic Claude
- **Enterprise Architecture**: ABACUS REST API for EA data, Exa API for web search
- **Streaming**: Real-time response streaming using Server-Sent Events

## Features

### Enterprise Architecture Analytics Tools
- **Component Discovery**: Explore architectures, component types, and available data
- **Component Search**: Find applications, processes, capabilities, and other components with flexible filtering
- **Relationship Analysis**: Analyze dependencies and connections between components
- **Strategic Insights**: Map strategies to capabilities, track objectives, and assess risks
- **Organizational Analysis**: Visualize department structures and resource allocation
- **Web Context**: Real-time web search for EA best practices and industry benchmarks

### Generative UI Components
- Dynamic charts and visualizations based on EA data type
- Interactive architecture dashboards
- Relationship network diagrams
- Component detail cards and hierarchical views
- Contextual analysis with strategic insights
- Responsive layouts that adapt to query complexity

## Getting Started

### Prerequisites

- Node.js (v20+)
- NPM
- API keys for required services

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/thesysdev/analytics-with-c1.git
   cd analytics-with-c1
   ```

2. Install dependencies:

   ```bash
   npm i
   ```

3. Set up environment variables by creating a `.env` file:

   ```bash
   touch .env
   ```

4. Add your API keys to the `.env.local` file:

   ```
   # Thesys AI
   THESYS_API_KEY=[your_thesys_api_key]
   
   # ABACUS API Configuration
   ABACUS_TOKEN_URL=https://your-abacus-instance.com/api/Token
   ABACUS_API_BASE_URL=https://your-abacus-instance.com/api
   ABACUS_USERNAME=[your_abacus_username]
   ABACUS_PASSWORD=[your_abacus_password]
   
   # Optional: Web Search
   EXA_API_KEY=[your_exa_api_key]
   ```

   **API Key Sources:**
   - **Thesys API Key**: Generate at [Thesys Console](https://chat.thesys.dev/console/keys)
   - **ABACUS API**: Contact your ABACUS administrator for credentials
   - **Exa API**: Sign up at [Exa](https://exa.ai/) for web search capabilities (optional)

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. User enters an enterprise architecture query
2. The application sends the query to the Thesys C1 API
3. C1 utilizes ABACUS tools to fetch relevant components, relationships, and properties
4. Web search provides additional EA best practices and industry context
5. C1 generates a dynamic analytics dashboard with appropriate visualizations
6. The response is streamed back to the client for a smooth user experience

## Example Queries

Try asking questions like:
- "Show me all applications in the ADIB architecture"
- "What business processes exist in the Retail Banking department?"
- "Which applications support the Customer Onboarding capability?"
- "Show me the organizational structure"
- "What are the high-priority risks?"
- "Map our strategies to capabilities"
- "Which applications have the most dependencies?"
- "Show me all components without owners"

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Thesys](https://www.thesys.dev/) - Build GenUI Apps
- [C1 Documentation](https://docs.thesys.dev/welcome) - Learn how to use C1 and build AI apps
- [Example Apps](https://github.com/thesysdev/examples/tree/main) - Clone and explore more C1 example projects
- [Avolution ABACUS](https://www.avolutionsoftware.com/) for enterprise architecture management
- [Exa](https://exa.ai/) for intelligent web search capabilities
- [Next.js](https://nextjs.org/) for the React framework
