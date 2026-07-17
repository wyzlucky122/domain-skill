---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainRule
metadata:
  id: RULE-DEPLOY-002
  title: 安装与扩容节点必须满足干净环境前置条件
  status: draft
scope:
  lifecycle: [precheck, bootstrap, workload-cluster-install, scale-out]
  components: [bkeadm, kubelet, containerd]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [22, 24, 25, 26, 27, 34, 44, 45, 50, 58, 62, 66, 68, 74, 81, 82, 87]
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      rows: [23, 24]
---

# RULE-DEPLOY-002：安装与扩容节点必须满足干净环境前置条件

## 规则

安装、重装或扩容前，必须验证目标节点符合受支持操作系统与资源规格，并清理会改变安装判断的历史运行时、kubeadm、kubeconfig、systemd 和 socket 残留。不得在未知存量环境上直接执行清理或重装。

## 必检项

- 操作系统及内核在支持范围内。
- swap 按产品要求关闭。
- 磁盘、inode 和挂载空间满足安装及插件要求。
- 不存在未纳管 Docker、containerd 或 kubeadm 安装。
- 不存在残留 docker.sock、containerd.sock、kubelet unit/drop-in、kubeconfig 或 CNI 配置。
- 不存在残留 kube-apiserver 进程占用 6443；默认 kubeconfig 不得因权限问题逃逸 reset 清理或安装覆盖。
- 节点没有与安装并行执行的环境修改、数据盘挂载或安全软件操作。
- 历史失败安装已经按支持流程清理，不能只删除单个文件后继续。

## 检查与安全

检查工具只负责发现和报告。停止服务、删除目录、卸载运行时、清理挂载和重置集群必须经过明确授权，并在确认数据、工作负载和回滚影响后执行。

## 合规结果

每项检查输出“通过、不适用或阻断”，阻断项必须给出证据位置和受支持的处置流程。

## 来源

来源行覆盖运行时残留、swap、磁盘不足、OS 不兼容、kubeadm/kubeconfig 残留以及失败安装未 reset 等历史问题。
