# Deployment: Docker Compose on EC2 (Amazon ECR)

This project includes [docker-compose.prod.yml](docker-compose.prod.yml) for running the containerized stack behind a host reverse proxy (Nginx):

```text
Browser ──:80──▶ host Nginx ──▶ 127.0.0.1:3000 frontend container (React + Nginx, proxies /api)
                                    ──▶ backend :3001 ──▶ mongodb :27017   (private Docker network)
```

---

## 1. IAM Permissions (if pushing images via CI/CD to ECR)

Grant your CI IAM user permissions to push to `student-*` ECR repositories:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["ecr:GetAuthorizationToken", "sts:GetCallerIdentity"], "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:DescribeRepositories", "ecr:CreateRepository",
        "ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage"
      ],
      "Resource": "arn:aws:ecr:*:*:repository/student-*"
    }
  ]
}
```

## 2. Host Nginx Setup (Ubuntu EC2)

- **Security group inbound**: Allow `22` (SSH) and `80` (HTTP) / `443` (HTTPS). Keep `3001` and `27017` closed externally.
- Create `/etc/nginx/sites-available/student-management`:

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and reload Nginx:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/student-management /etc/nginx/sites-enabled/student-management
sudo nginx -t && sudo systemctl reload nginx
```

## 3. Production `.env` Alongside `docker-compose.prod.yml`

```env
ECR_REGISTRY=<account-id>.dkr.ecr.<region>.amazonaws.com
FRONTEND_REPOSITORY=student-frontend
BACKEND_REPOSITORY=student-backend
IMAGE_TAG=latest
CLIENT_URL=http://<your-domain-or-elastic-ip>
MONGODB_URI=mongodb://mongodb:27017/student_management
```

> **Note:** `CLIENT_URL` must match the exact origin(s) users open in the browser (comma-separated origins supported), otherwise CORS will reject API write requests.

## 4. Operations

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f backend
```
