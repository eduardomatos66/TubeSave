# TubeSave

![Frontend UI Mockup](./assets/frontend.png)
![Backend Architecture Diagram](./assets/architecture.png)

A modern, fast, and reliable web application for downloading YouTube videos and playlists, built with Next.js, FastAPI, and `yt-dlp`.

## Features
- **Batch Processing**: Paste a massive playlist link or dozens of single links. The app fetches up to 100 items instantly.
- **Chunked Downloading**: Download massive playlists sequentially in batches of 10 to prevent overwhelming your network or system.
- **Smart Archiving**: Keeps track of what you've already downloaded. If you paste the same playlist again later, it will intelligently skip existing files.
- **Multi-Format Support**: Download high-quality MP4 video or extract the audio directly as MP3.
- **Fully Containerized**: Everything, including the complex FFmpeg dependencies required by `yt-dlp`, is bundled into a seamless Docker environment.

## Tech Stack
- **Frontend**: [Next.js](https://nextjs.org/) (React 18, App Router), Tailwind CSS.
- **Backend**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10), `yt-dlp` (for reliable extraction), `ffmpeg` (for media encoding).
- **Infrastructure**: Docker & Docker Compose.

---

## Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed on your machine.

### Running the App
1. Open your terminal in the root of the project.
2. Run the following command to build and start the containers:
   ```bash
   docker-compose up --build
   ```
3. Open your web browser and navigate to:
   ```
   http://localhost:3000
   ```

### Output Directory
By default, the `docker-compose.yml` maps the downloads to your host machine. Your files will be saved in:
```
F:\Videos\youtube
```
*(You can customize this path by editing the `volumes` section inside the `docker-compose.yml` file).*

---

## Troubleshooting

- **HTTP 403 Forbidden Errors**: YouTube frequently changes its systems to block automated tools. The backend is configured to impersonate Android/iOS mobile clients to bypass these restrictions. If you encounter errors, the open-source `yt-dlp` package inside the backend Dockerfile may need to be updated.
- **Stuck Downloads**: If you cancel a batch midway, you might have partial `.part` files in your downloads directory. You can safely delete those or run the batch again; `yt-dlp` will attempt to resume the download.
