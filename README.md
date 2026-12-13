# 小满书桌 · xiaoman-study

面向小学生和家长的作业练习工具。先解决家长出题、打印、核对答案的日常需求，再逐步加入复习和讲解。独立仓库，独立部署。

## 本地运行

```sh
nvm use
npm ci
npm test
npm start
```

Node 24 直接运行 TypeScript 服务端和测试。运行 `npm run typecheck` 可单独检查类型，构建时也会自动检查。

打开 [小满书桌](http://127.0.0.1:3100/study/) 或 [口算练习](http://127.0.0.1:3100/study/math/)。开发时运行 `npm run dev` 使用 Vite 热更新，访问终端显示的 /study/ 地址。需要联调接口时另开终端执行 `nvm use && npm run dev:api`，先停止占用 3100 的本地服务。

口算支持 1 至 9999 的上限和 1 至 999 道题。操作数与答案均在 0 和上限之间。题量超过题库时，先遍历所有算式再重复。每页最多 60、45 或 30 题，随位数调整。系统打印时选 A4 纵向并关闭页眉页脚，答案只在屏幕显示。

## 项目结构

| 位置 | 职责 |
| --- | --- |
| web/logo.svg | 首页、标签页和试卷共用的矢量标志 |
| web/Desk.vue | 学习入口和常用练习组合 |
| web/math/Worksheet.vue | Vue 3 出题设置、预览及分页 |
| web/math/generate.ts | 纯 TypeScript 出题逻辑，不依赖页面或网络 |
| web/math/worksheet.css | 屏幕和 A4 打印样式 |
| vite.config.ts | 多页构建，输出至 dist |
| server/app.ts | Fastify 5 组装应用，托管 dist 和注册路由 |
| server/start.ts | 监听端口与优雅退出 |
| server/routes/ | 按功能组织 /study/api/ 下的接口 |
| test/ | Node 内置测试，覆盖出题规则、构建资源和路由 |
| ecosystem.config.json、deploy/ | PM2 进程与 Nginx 配置 |

## 学习功能路线

1. **口算练习（已实现）**。浏览器本地生成题目。家长检查预览后打印，做完再打开答案。
2. **专项训练（下一步）**。增加凑十、破十、进位、退位和填空。先为每种题型补规则测试，再开放选项。支持保存常用设置。
3. **错题复习**。让家长按题号勾选错题，保留原题和知识点，生成同类题。需要跨设备同步时再引入 SQLite，保存练习批次、题目快照和作答记录。
4. **语文与英语**。按学科新增 web/chinese 和 web/english 入口。田字格和单词听写复用纸张设置，按需要提取共享组件。
5. **辅助讲解**。模型只用于生成情境题和分步提示。算术答案由确定性规则校验。密钥由服务端环境注入，不能放进 VITE_ 变量。启用前添加家长授权、限额、超时和隐私过滤。模型不可用时保留本地练习。

## 树莓派部署

Node 24 + 项目本地 PM2 单进程。现有 Nginx 容器负责局域网入口。应用运行在宿主机，直接由 Fastify 托管前端，不需要再启动前端进程或应用容器。

1. 将仓库放在树莓派用户目录，如 ~/apps/xiaoman-study。确认 Nginx 已加入 rpi-net，网段与 deploy/nginx.conf.example 一致。获取这张 Docker 网络的宿主机网关地址。
2. 在项目根目录以普通用户执行以下命令。PM2 仅绑定指定网桥地址，容器中的 127.0.0.1 指向容器自己。

```sh
nvm use
npm ci
npm test
export HOST="$(docker network inspect rpi-net --format '{{(index .IPAM.Config 0).Gateway}}')"
echo "$HOST"
test -n "$HOST" && npm run deploy
curl -f "http://$HOST:3100/study/api/health"
npm run pm2 -- status
```

3. 将 deploy/nginx.conf.example 中的 RPI_BRIDGE_IP 换成上面的 IPv4 地址，加入现有 server 块，保留 /study/ 前缀。执行 `docker exec rpi-nginx nginx -t && docker exec rpi-nginx nginx -s reload`。访问 [局域网入口](http://192.168.31.31/study/) 验证。
4. 配置开机恢复时，执行 `npm run pm2 -- startup`，按本机输出配置 systemd，检查当前用户进程列表后运行 `npm run pm2 -- save`。Node 版本路径变更时重新检查启动项。网桥要在服务监听前就绪。

更新时重新导出 HOST，执行 npm ci、npm test 和 npm run deploy。用 `npm run pm2 -- logs xiaoman-study` 查看日志。若健康检查失败，先确认网桥地址和端口，再检查 Nginx。回退时在上一可用版本执行相同构建和启动流程。
