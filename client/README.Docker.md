### Building and running your application

When you're ready, start the full stack by running from the project root:
`docker compose up --build`

The frontend will be available at http://localhost:3000.

### Deploying your application to the cloud

First, build your image, e.g.: `docker build -t student-frontend ./client`.
If your cloud uses a different CPU architecture than your development machine (for example, building on ARM64 for an `amd64` server):
`docker build --platform=linux/amd64 -t student-frontend ./client`

### References
* [Docker's Node.js guide](https://docs.docker.com/language/nodejs/)
