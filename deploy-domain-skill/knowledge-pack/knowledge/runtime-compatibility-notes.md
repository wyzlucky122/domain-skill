---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainKnowledge
metadata:
  id: KNOWLEDGE-DEPLOY-002
  title: 运行时、操作系统与附加组件兼容性历史记录
  status: draft
scope:
  lifecycle: [precheck, addon-install, upgrade]
  components: [containerd, redis, volcano, npu-operator]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [39, 46, 62, 67, 78, 84]
---

# KNOWLEDGE-DEPLOY-002：运行时、操作系统与附加组件兼容性历史记录

## 历史事实

- 过低的 CentOS 版本曾因不在兼容范围内导致安装失败。
- 麒麟 V10 ARM 的 page size 与当时 local-harbor 使用的 Redis 镜像不适配。
- 环境已有定制 Volcano 时，与 NUMA 亲和调度包自带 Volcano 存在冲突。
- containerd 升级到 2.1.1 后接口变化曾影响 NPU 监控指标采集。
- 屏蔽板载网卡驱动曾影响浮动 IP 和负载均衡 Pod。
- 外部组件安装或系统重启曾改变 containerd 自启动状态。

## 使用边界

这些都是历史版本记录，不能直接当作当前兼容矩阵。使用前必须核对目标版本正式支持范围、镜像架构、API 变化和伙伴定制组件。

## 使用方式

用于方案兼容性分析、环境预检、组件升级影响分析和测试矩阵补充。
