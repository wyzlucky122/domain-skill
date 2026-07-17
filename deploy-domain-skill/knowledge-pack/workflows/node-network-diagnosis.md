---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-003
  title: 安装部署节点网络路径诊断
  status: draft
scope:
  lifecycle: [precheck, bootstrap, workload-cluster-install, scale-out, operations]
  components: [iptables, routing, coredns, calico, kube-apiserver]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [12, 15, 16, 17, 20, 21, 28, 32, 42, 54, 70]
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 现网问题记录表
      row: 6
---

# WORKFLOW-DEPLOY-003：安装部署节点网络路径诊断

## 目标

区分端口监听、路由、防火墙、反向路径、DNS、证书时间和 CNI 故障，避免只凭“ping 不通”或“页面打不开”判断根因。

## 流程

1. 明确源节点、目标地址、端口、协议和预期流量方向。
2. 分别在本机、同网段节点和跨节点执行连接验证；F5/VIP 场景必须从引导节点验证实际虚拟地址，不能用后端 master 可达替代。
3. 检查监听、默认路由、策略路由、FORWARD、NAT、firewalld 和 rp_filter。
4. 检查 resolv.conf、CoreDNS 上游、ClusterIP 路径和 DNS 回环。
5. 对比 NetworkManager、CNI、kubelet 与容器运行时状态。
6. 检查节点时间同步和证书有效窗口。
7. 保存变更前后规则；只在授权后调整防火墙、路由或 DNS。
8. 恢复后验证前端、镜像仓、API Server、ClusterIP 和跨节点 Pod 通信。

## 停止条件

缺少网络拓扑、规则变更来源不明或需要删除生产防火墙规则时停止并升级给网络负责人。
