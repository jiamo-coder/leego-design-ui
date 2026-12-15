# 业务插图 · Leego UI 3.4.0

[12 种造型 × 3 色](illustrations.png)。用于深底竖屏视频、经营示意图和大尺寸讲解。制作前查正式目录与本地目录。正式同 ID 优先。小尺寸按钮、导航仍用 ui.*，产品、品牌和助手按各自稳定 ID 取原件。

客服耳麦用 ui.customer-headset 的 outline / solid。云端从 https://igoodthings.qiaokiai.com/skills/leego-design-ui/site/icon-api/v1/channels/stable.json 获取目录路径与 SHA-256，使用 assets/icon-service/client.ts 校验。

## 调用

在此 Skill 根目录运行。无参列出 ID，传入新目录与所需 ID 批量导出，省略色名取默认色。只传目录导出整套供审阅。项目仅交付实际使用的变体。

    node scripts/illustrations.mjs
    node scripts/illustrations.mjs ./art illustration.package:blue illustration.tag:amber illustration.table:mint
    node scripts/generate-illustrations.cjs ./candidates

## 批量扩展

1. 检查语义、别名和来源。复制生成器到工作区，在 names 与 labels 同步追加名称及中文别名，在 extra 中按序号补充独立几何。不得重画产品标、助手头像或第三方品牌。无需增加新语义时直接用现成 SVG。
2. 透明 110 方框，以中心为原点。主体宽约 80–94，圆端细线约 2.85，次线 1–2。左上受光，主面约 20% 不透明，亮面约 60%，辅以暖白短线。一个对象只保留一处功能细节，如封箱胶带、价签孔或表头。使用叠片、折面或前后遮挡表现层次。避免粗线扁平轮廓和厚重发光。
3. 一次生成 blue、amber、mint 三色及 SHA-256 清单。按使用场景固定一个色。以 72、96、132 像素及手机缩略图复核裁边、透明度和辨识度。通过后按授权将新增目录收入 assets/icons/local，勿覆盖已采纳原件。正式发布独立核验。
