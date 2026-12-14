# Deployment: GitHub Actions → Amazon ECR → EC2

Every push to `main` (or a manual **Run workflow**) runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. **build**: builds `client/` and `server/` images in parallel and pushes them to ECR as `student-frontend` / `student-backend`, tagged with the commit SHA and `latest`. The ECR repositories are created automatically if they don't exist.
2. **deploy**: copies [docker-compose.prod.yml](docker-compose.prod.yml) to `~/student-app` on the EC2 instance over SSH, logs Docker in to ECR with a short-lived token, pulls the SHA-tagged images, restarts the stack, waits for healthchecks, and smoke-tests `/api/health`.

```text
Browser ──:80──▶ host Nginx ──▶ 127.0.0.1:3000 frontend container (React + Nginx, proxies /api)
                                    ──▶ backend :3001 ──▶ mongodb :27017   (private Docker network)
```

---

## One-time setup

### 1. IAM user for GitHub Actions

Create an IAM user (programmatic access only) with this policy:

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

The EC2 instance needs **no** IAM role or AWS keys: the workflow passes it a 12-hour ECR login token.

### 2. EC2 instance

- **AMI**: Ubuntu 22.04 or 24.04 (the workflow installs Docker + Compose on first deploy). `t3.small` or larger is recommended.
- **Security group inbound**: `22` (SSH) and `80` (HTTP) / `443` (HTTPS). Do **not** open `3001` or `27017`.
- Use an **Elastic IP** so the address doesn't change on reboot.
- **Host Nginx** (port 80) proxies to the frontend container on `127.0.0.1:3000`. Create `/etc/nginx/sites-available/student-app`:

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;            # or your domain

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

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/student-app /etc/nginx/sites-enabled/student-app
sudo nginx -t && sudo systemctl reload nginx
```

### 3. GitHub repository secrets

*Settings → Secrets and variables → Actions → New repository secret*

| Secret                  | Value                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `AWS_ACCESS_KEY_ID`     | IAM user access key                                                                                |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key                                                                                |
| `AWS_REGION`            | e.g. `ap-south-1`                                                                                  |
| `EC2_HOST`              | EC2 public IP / DNS (Elastic IP)                                                                   |
| `EC2_SSH_KEY`           | Full contents of the instance's `.pem` private key                                                 |
| `EC2_USERNAME`          | *(optional)* defaults to `ubuntu`                                                                  |
| `CLIENT_URL`            | Exact URL users open, e.g. `http://<Elastic IP>` (comma-separate several). Must match for CORS     |
| `MONGODB_URI`           | *(optional)* defaults to `mongodb://mongodb:27017/student_management`; set an Atlas URI if desired |

`CLIENT_URL` and `MONGODB_URI` are written to `~/student-app/.env` (mode `600`) on every deploy.

The deploy job uses a `production` environment. GitHub creates it on first run. To require a manual approval before each deploy, add **Required reviewers** under *Settings → Environments → production*.

## Operations

```bash
# On the server
cd ~/student-app
sudo docker compose -f docker-compose.prod.yml ps
sudo docker compose -f docker-compose.prod.yml logs -f backend
```
