# D-K
个人主页空间

## 发布 DK 集市

向 `site-v1` 推送后，Cloudflare Workers Builds 为 `dk` 执行 `npx wrangler deploy`。
生产站点 [usdts.de](https://usdts.de/) 直接使用 `wrangler.jsonc` 指定的 `site/` 目录，无需前端构建。

在 Cloudflare 的「设置 → 构建 → 预览基础」中，已关闭自动预览分支构建。
此前同一次推送会同时执行生产部署和 `npx wrangler preview`，后者因缺少 `previews` 配置而失败。
如需恢复自动预览，先配置 Wrangler 预览环境，并确认预览规则排除生产分支 `site-v1`。

验证发布时，在 GitHub 的提交检查中按 Cloudflare Build ID 计数。一次正常推送应只有一个生产构建 ID，完成状态为成功。
