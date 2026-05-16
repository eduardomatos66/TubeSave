# TubeSave - Frontend

![Frontend UI Mockup](../assets/frontend.png)

This is the frontend component of the TubeSave project. It is built using modern web technologies to provide a clean, fast, and responsive user interface.

## Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (React 18 with App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Language**: TypeScript

## Features
- **Batch Input**: Paste multiple URLs or playlist links in a single text area.
- **Visual Queue**: Displays a scrollable list of up to 100 queued videos with their titles.
- **Chunked Processing**: Allows downloading the queue sequentially in batches of 10.
- **Status Indicators**: Highlights currently downloading items and marks finished items with a "DONE" badge.

## Running Locally (Without Docker)

1. **Install Dependencies**:
   Make sure you have Node.js 20+ installed.
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npm run dev
   ```

3. **Open the App**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

> **Note**: For the application to function properly, the Python Backend must also be running on `localhost:8000`.
