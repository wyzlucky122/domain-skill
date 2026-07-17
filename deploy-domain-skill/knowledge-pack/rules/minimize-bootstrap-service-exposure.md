---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainRule
metadata:
  id: RULE-DEPLOY-004
  title: 引导初始化不得暴露场景未使用的制品服务
  status: draft
scope:
  lifecycle: [bootstrap]
  components: [bkeadm, bocloud_yum_registry, fileservice]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 工行2512版本问题合入记录
      row: 10
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      row: 19
---

# RULE-DEPLOY-004：引导初始化不得暴露场景未使用的制品服务

## 规则

引导节点初始化必须按实际制品来源启用最小服务集合。使用外部自定义镜像仓和二进制仓时，不得默认启动没有消费方的 `bocloud_yum_registry`；任何 fileservice 必须具备与暴露范围匹配的认证和授权。

## 原因与风险

现场记录显示，自定义仓场景并不使用默认 yum registry，但初始化仍拉起该容器，其中 fileservice 存在未授权访问风险。无业务价值的服务同时扩大攻击面和运维面。

## 检查方法

1. 从安装配置推导实际镜像、二进制和 yum 来源。
2. 枚举初始化后监听端口、容器和 Service，并为每个服务关联明确消费方。
3. 对保留的制品服务验证身份认证、最小权限、网络边界和审计日志。

## 合规示例

外部仓能够提供全部制品时，不部署本地 yum registry；必须部署时只向授权网络开放并启用鉴权。

## 不合规示例

所有安装模式无条件启动未鉴权 fileservice，即使流程从不访问它。

## 验证

安装完成后确认业务制品均可获取，未使用服务不存在，端口扫描和未授权请求不能读取制品。

