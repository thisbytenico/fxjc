# fxjc

## URL Mock 数据

当前路由带 `mock=1`（例如 `/#/businessInfo?mock=1`）时使用 Mock 数据。跳转到其他页面时会传递 `mock=1`，目标路由显式指定的 `mock` 值优先。同一页面移除该参数会切回真实数据。

## 业务信息和主体信息接口环境

在项目根目录的 `.env.local` 中设置 `VITE_REGIONAL_API_ENV`，也可以在启动或构建命令前指定该变量。

| 变量值 | 后端地址 | 路径前缀 |
| --- | --- | --- |
| `test` | `http://10.0.51.3:7999` | `/sys` |
| `production` | `http://202.127.45.188` | `/WG_IP/sys` |

未设置时，`npm run dev` 默认使用测试环境，项目的构建命令默认使用线上环境。修改后需要重启开发服务器或重新构建。

```sh
VITE_REGIONAL_API_ENV=production npm run dev
VITE_REGIONAL_API_ENV=test npm run build:prod
```
