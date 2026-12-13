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

## 本地构建与树莓派发布

首版为 1.0.0。修复问题用 patch，增加兼容的年级、学科、模型能力用 minor，破坏兼容性的变更用 major。发布前按需运行 `npm version minor --no-git-tag-version` 并提交 package.json 和锁文件。功能版本与具体构建分开，用 Git 提交区分同一版本的构建。

在干净的 Git 工作区运行 `nvm use && npm ci && npm run release`。脚本执行类型检查、构建、测试，生成 releases/xiaoman-study-v版本号-提交号.tar.gz 及 .sha256。相同构建直接复用，不覆盖归档。把两份文件传到树莓派 ~/apps/xiaoman-study/archives/。仅发布前端产物、服务端 TS、依赖清单和启动脚本。数据库、学生文件和模型密钥应独立于版本目录保存。不要把密钥放入 VITE_ 变量或 dist。

在树莓派以普通用户执行，先把 ID 设置为本次包名中的 v版本号-提交号。

```sh
set -e
cd ~/apps/xiaoman-study
export PATH="$HOME/.nvm/versions/node/v24.15.0/bin:$PATH"
: "${ID:?请先指定发布 ID}"
file="xiaoman-study-$ID.tar.gz"
(cd archives && sha256sum -c "$file.sha256")
mkdir -p releases
mkdir "releases/$ID"
tar -xzf "archives/$file" -C "releases/$ID"
(cd "releases/$ID" && npm ci --omit=dev --no-fund --no-audit)
bash "releases/$ID/deploy/activate.sh" "$ID"
curl -fsS http://192.168.31.31/study/version.json
```

首次部署时将 deploy/nginx.conf.example 加入现有 server 块，网关用 `docker network inspect rpi-net --format '{{(index .IPAM.Config 0).Gateway}}'` 确认。默认网关为 172.20.0.1，变动时同步调整启动环境 HOST。执行 `docker exec rpi-nginx nginx -t && docker exec rpi-nginx nginx -s reload`。仅对局域网开放 [小满书桌](http://192.168.31.31/study/)。

current 指向当前版本，deployments.log 记录成功启动。用 `bash current/deploy/activate.sh 旧版本ID` 回滚到已安装版本。启动脚本检查健康状态和版本，切换失败时尝试恢复上一版。数据变更须单独规划备份和兼容性。PM2 使用独立目录，在应用根目录用 `PM2_HOME="$PWD/.pm2" current/node_modules/.bin/pm2 status` 查询。用户 crontab 的 @reboot 执行 `bash "$HOME/apps/xiaoman-study/current/deploy/activate.sh"`。更新 Node 时同步修改脚本和部署命令的路径。
