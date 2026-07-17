---
apiVersion: knowledge.openfuyao.io/v1
kind: DomainWorkflow
metadata:
  id: WORKFLOW-DEPLOY-002
  title: 失败安装后的受控清理与重试
  status: draft
scope:
  lifecycle: [workload-cluster-install, uninstall]
  components: [bkeadm, BKECluster, MachineDeployment, kubelet, containerd]
provenance:
  sources:
    - path: knowledge-development/raw-sources/incident-reports/网上问题.csv
      rows: [13, 58, 68, 71, 74, 81, 82]
    - path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      sheet: 6.25号现场支撑问题记录
      rows: [23, 24]
---

# WORKFLOW-DEPLOY-002：失败安装后的受控清理与重试

## 目标

在保留故障证据的前提下退出失败状态、识别残留并按产品支持路径重试，避免通过盲目重装掩盖根因。

## 安全限制

不得默认执行 rm -rf、卸载挂载、删除 CR 或重置全部节点。所有破坏性步骤必须明确目标、影响和回滚方式并获得授权。

## 流程

1. 保存 BKECluster/BKENode/Machine、Command、事件、控制器日志和节点 journal。
2. 确认失败阶段、目标节点和是否仍有调谐任务运行。
3. 检查 kubelet/containerd/kubeadm/kubeconfig、socket、systemd、CNI、静态 Pod 进程和 6443 等关键端口残留；同时保存文件 owner、权限和修改时间。
4. 判断使用产品 reset、删除失败节点、回滚配置还是停止并升级处理。
5. 清理后重新执行环境预检，所有阻断项通过后才允许重试。
6. 重试时使用新任务记录，不复用含历史 launcher 或过期状态的配置。
7. 验证没有重复 bkeagent、孤儿 Machine 或错误 replicas。

## 成功标准

失败状态可解释，残留得到确认，重试不会继承旧状态，并能从日志证明清理和恢复过程。
