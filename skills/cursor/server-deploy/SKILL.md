---
name: server-deploy
description: >-
  通用云服务器部署技能。通过 SSH/SFTP 上传文件并配置 Nginx，实现任意静态网站或前后端项目的部署。
  当用户提到以下任一场景时自动使用：
  - "部署"、"上线"、"发布"、"更新"、"同步"网站/项目/页面
  - "上传到服务器"、"传到服务器"、"帮我部署"
  - "修改了"、"改完了"、"重新部署"、"修复部署"
  - 任何涉及服务器文件操作、Nginx 配置、SSH 上传的请求
  适用于腾讯云、阿里云、AWS、VPS 等任意 Linux 服务器。
---

# 云服务器部署（通用）

## 决策树

```
收到部署请求
  │
  ▼
1. 探索服务器 ──→ 了解 OS / Web 服务器 / 已有配置
  │
  ▼
2. 清理冲突 ────→ sites-enabled 有多个配置？删除多余的
  │
  ▼
3. 选择方案
  │ Nginx 已有配置？ → 复用，添加 location
  │ 新服务/端口？   → 新建配置
  │ Docker 环境？    → docker cp 或 volume 挂载
  │
  ▼
4. 上传文件 ────→ SFTP→/tmp→sudo mv（通用可靠）
  │
  ▼
5. 配置 Nginx ─→ alias/root 区分、nginx -t 测试、reload
  │
  ▼
6. 验证 ───────→ curl 状态码 + 关键资源检查
```

## 步骤 1：探索服务器

**所有部署的第一步，了解现状再动手：**

```python
import paramiko

HOST = "服务器IP"
USER = "用户名"
PASSWORD = "密码"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(HOST, port=22, username=USER, password=PASSWORD, timeout=30)

def run_cmd(cmd):
    stdin, stdout, stderr = client.exec_command(cmd)
    stdin.channel.recv_exit_status()
    return stdout.read().decode('utf-8', errors='replace')

# 必须执行的诊断命令
run_cmd("ls -la /etc/nginx/sites-available/")    # 可用站点配置
run_cmd("ls -la /etc/nginx/sites-enabled/")    # 生效配置 ← 最重要
run_cmd("cat /etc/nginx/sites-enabled/*")        # 已有配置内容
run_cmd("ls -la /var/www/")                      # 已有网站目录
run_cmd("ss -tlnp | grep -E 'nginx|httpd|apache'")  # 监听端口
```

**判断结论：**

| 发现 | 结论 | 行动 |
|------|------|------|
| sites-enabled 只有一个配置 | 正常 | 复用或追加 location |
| sites-enabled 有多个配置 | **冲突风险** | 步骤 2 清理 |
| sites-enabled 为空 | Nginx 用 conf.d/ | 检查 nginx.conf |
| 80 端口被占用 | 优先子路径方案 | 不开新端口 |
| 独立端口也开了（如 8080） | 易冲突 | **禁用多余端口** |
| 文件归属 ubuntu:ubuntu | 上传到 /tmp 后 sudo mv | 标准做法 |

## 步骤 2：清理冲突

**sites-enabled 中有多于一个配置时必须执行，防止多站点竞争。**

```python
# 禁用不需要的配置（删软链接）
run_cmd("sudo rm -f /etc/nginx/sites-enabled/多余配置.conf")

# 删除 sites-available 中的残留文件
run_cmd("sudo rm -f /etc/nginx/sites-available/多余配置.conf")

# 删除 default（如果存在，容易覆盖主配置）
run_cmd("sudo rm -f /etc/nginx/sites-enabled/default")

# 验证语法 + 重载
out = run_cmd("sudo nginx -t")
assert "syntax is ok" in out, f"Nginx error: {out}"
run_cmd("sudo nginx -s reload")
```

**验证原则：sites-enabled 应该只保留目标项目的软链接。**

## 步骤 3：选择 Nginx 配置方案

### 方案 A：子路径部署（服务器已有站点在跑）

复用现有配置，在其中追加 location 块：

```nginx
server {
    listen 80;
    server_name 服务器IP或域名;

    # 现有站点
    root /var/www/已有站点;
    index index.html;

    # 新网站挂在 /myproject/ 路径
    location /myproject/ {
        alias /var/www/myproject/;    # alias 末尾必须有 /
        index index.html;
        try_files $uri $uri/ =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 方案 B：独立部署（独占域名或端口）

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/myproject;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(css|js|jpg|png|svg|mp3|mp4)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

**alias vs root 的区别（最常出错的地方）：**

```
root:     请求 URI 拼接到 root 路径后面
          location /static/ { root /var/www/mysite; }
          /static/style.css → /var/www/mysite/static/style.css

alias:    精确替换 location 匹配的路径部分
          location /static/ { alias /var/www/mysite/assets/; }
          /static/style.css → /var/www/mysite/assets/style.css

子路径部署 → 用 alias，末尾带 /
```

### 方案 C：Docker 环境

```python
# 查看是否有 nginx 容器
run_cmd("docker ps --format '{{.Names}}' | grep nginx")

# 方案 1：docker cp
run_cmd("docker cp index.html nginx_container:/usr/share/nginx/html/myproject/")

# 方案 2：挂载卷（需重建容器，不推荐热更新）
```

## 步骤 4：上传文件

**标准方法：SFTP → /tmp → sudo mv（绕过权限限制）**

```python
import os
sftp = client.open_sftp()

for fname in ["index.html", "style.css", "script.js"]:
    local_path = os.path.join(LOCAL_DIR, fname)
    print(f"Uploading {fname}...")
    sftp.put(local_path, f"/tmp/{fname}")
    # 总是读返回值，即使为空，防止通道堵塞
    out = run_cmd(f"sudo mv /tmp/{fname} {REMOTE_DIR}/{fname}")
sftp.close()

# 清理旧文件（不在本地的远程文件）
out = run_cmd(f"ls -la {REMOTE_DIR}/")
# 手动删除多余文件，如 README.md、ssh_connect.py 等非必要文件
run_cmd(f"sudo rm -f {REMOTE_DIR}/README.md {REMOTE_DIR}/ssh_connect.py")
```

**rsync 增量同步（适合大项目）：**

```python
# 如果服务器装了 rsync
run_cmd(f"rsync -avz -e 'ssh -p 22' --password-file=/tmp/rsync_pass "
        f"{LOCAL_DIR}/ ubuntu@{HOST}:{REMOTE_DIR}/")
```

## 步骤 5：应用 Nginx 配置

```python
nginx_conf = '''server { ... }'''  # 见步骤 3 的模板

with open(os.path.join(TEMP_DIR, "site.conf"), "w", encoding="utf-8") as f:
    f.write(nginx_conf)

sftp.put(os.path.join(TEMP_DIR, "site.conf"), "/tmp/site.conf")
run_cmd(f"sudo mv /tmp/site.conf /etc/nginx/sites-available/站点名")
run_cmd("sudo ln -sf /etc/nginx/sites-available/站点名 /etc/nginx/sites-enabled/站点名")

out = run_cmd("sudo nginx -t")
assert "syntax is ok" in out, f"Nginx error: {out}"
run_cmd("sudo nginx -s reload")
```

**必须遵守的规则：**
- `alias /path/` 末尾必须有 `/`，漏了会导致路径拼接错误
- 修改配置后必须 `nginx -t` 通过才能 reload
- 用 `reload` 而非 `restart`，保证服务不中断

## 步骤 6：验证

```python
# 内部访问测试
out = run_cmd("curl -s -o /dev/null -w '%{http_code}' 'http://localhost/项目路径/'")
assert out.strip() == "200", f"Homepage returned {out.strip()}"

# 关键资源测试
out = run_cmd("curl -s -o /dev/null -w '%{http_code}' 'http://localhost/项目路径/script.js'")

# 外部网络测试
import urllib.request
resp = urllib.request.urlopen("http://服务器IP/项目路径/", timeout=10)
print(f"External access: HTTP {resp.status}")
```

## 常见错误速查

| 症状 | 最常见原因 | 解决 |
|------|-----------|------|
| 更新后内容没变 | 多配置冲突 / Nginx 没 reload | 清理 sites-enabled，reload nginx |
| 页面显示其他项目 | sites-enabled 有多个配置 | 只保留一个，删除其他 |
| 502 Bad Gateway | proxy_pass 路径错误 | 检查 proxy_pass 配置 |
| 403 Forbidden | 文件权限不足 | `sudo chmod -R 755 /var/www/项目/` |
| 404 Not Found | alias 末尾缺 `/` | `alias /path/` → `alias /path//` |
| curl 返回 000 | SSH 连接失败 | 重试一次，网络可能抖动 |
| 命令执行无输出 | 没调用 recv_exit_status() | 每次 exec_command 后都调用 |
| 静默失败 | 异常被吞掉 | 总是读 stdout/stderr，总是打印结果 |
| 部署混乱 | sites-enabled 有多个配置 | 部署前先检查并清理 |
