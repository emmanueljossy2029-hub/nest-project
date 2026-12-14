### Building and running your application

When you're ready, start the full stack by running from the project root:
`docker compose up --build`

The backend API will be available at http://localhost:3001/api (healthcheck: `/api/health`).

### Deploying your application to the cloud

First, build your image, e.g.: `docker build -t student-backend ./server`.
If your cloud uses a different CPU architecture than your development machine (for example, building on ARM64 for an `amd64` server):
`docker build --platform=linux/amd64 -t student-backend ./server`

### References
* [Docker's Node.js guide](https://docs.docker.com/language/nodejs/)
