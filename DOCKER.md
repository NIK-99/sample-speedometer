# Docker Deployment Guide

This guide explains how to build and run the Speedometer application using Docker.

## Prerequisites

- Docker installed on your system
- Docker Compose (optional, but recommended)

## Quick Start with Docker Compose

The easiest way to run the application:

```bash
docker-compose up -d
```

The application will be available at `http://localhost:3000`

To stop the application:

```bash
docker-compose down
```

## Manual Docker Build and Run

### Build the Docker Image

```bash
docker build -t speedometer-app .
```

### Run the Container

```bash
docker run -p 3000:3000 speedometer-app
```

The application will be available at `http://localhost:3000`

### Run in Detached Mode

```bash
docker run -d -p 3000:3000 --name speedometer speedometer-app
```

### Stop the Container

```bash
docker stop speedometer
docker rm speedometer
```

## Custom Port

To run on a different port (e.g., 8080):

```bash
docker run -p 8080:3000 speedometer-app
```

Then access at `http://localhost:8080`

## Docker Image Details

### Standard Image (Dockerfile)
- **Base Image**: Node.js 20 Alpine (lightweight)
- **Size**: ~206MB
- **Multi-stage Build**: Optimized for smaller image size
- **Production Ready**: Uses Next.js standalone output
- **Port**: 3000 (internal)
- **User**: Runs as non-root user (nextjs)

### Minimal Image (Dockerfile.minimal)
- **Base Image**: Google Distroless (ultra-minimal)
- **Size**: ~150MB (27% smaller)
- **Security**: No shell, package manager, or unnecessary binaries
- **User**: Runs as non-root user (nonroot)
- **Build**: `docker build -f Dockerfile.minimal -t speedometer-app:minimal .`

## Image Size Comparison

| Image Type | Size | Security | Debug Capability |
|------------|------|----------|------------------|
| Standard (Alpine) | ~206MB | Good | Shell access available |
| Minimal (Distroless) | ~150MB | Excellent | No shell (more secure) |

## Sharing the Application

### Save Docker Image to File

```bash
docker save speedometer-app > speedometer-app.tar
```

### Load Docker Image from File

```bash
docker load < speedometer-app.tar
```

### Push to Docker Hub (Optional)

```bash
# Tag the image
docker tag speedometer-app yourusername/speedometer-app:latest

# Push to Docker Hub
docker push yourusername/speedometer-app:latest
```

## Troubleshooting

### View Logs

```bash
docker logs speedometer
```

### Interactive Shell

```bash
docker exec -it speedometer sh
```

### Rebuild Without Cache

```bash
docker build --no-cache -t speedometer-app .
```

## Features

The Dockerized application includes:
- ✅ Three speedometer styles (Classic, Current, Modern)
- ✅ USB Serial support (requires browser with Web Serial API)
- ✅ Dummy data generator for testing
- ✅ Fully responsive design
- ✅ Production-optimized build

