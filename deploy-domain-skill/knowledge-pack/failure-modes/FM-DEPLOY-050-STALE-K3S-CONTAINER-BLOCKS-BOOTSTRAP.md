---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-050-STALE-K3S-CONTAINER-BLOCKS-BOOTSTRAP
  title: 旧 k3s 容器删除未生效导致同名容器阻塞引导初始化
  status: draft
classification:
  domain: install-deploy
  category: reliability
  confidence:
    level: likely
    basis: 华鲲问题汇总给出命令、残留状态、直接影响和验证过的修复方向
scope:
  lifecycle: [bootstrap]
  components: [bkeadm, nerdctl, k3s]
  versions: [v26.03]
  environments:
    operatingSystems: [Ubuntu 22]
    architectures: [arm64]
summary: bke init 删除旧 k3s 容器的 nerdctl 命令未实际完成且流程继续，新容器因名称 kubernetes 已被占用而无法创建。
symptoms:
  - statement: Ubuntu 22 ARM 环境执行引导节点初始化失败，新 k3s 容器无法拉起
    evidenceRefs: [source-huakun-k3s]
causes:
  - statement: nerdctl rm -f kubernetes 没有成功删除旧容器，流程未重试或确认删除结果。
    certainty: reported
    evidenceRefs: [source-huakun-k3s]
signals:
  - type: command-output
    value: 容器名称 kubernetes 已被占用
    description: 旧 k3s 容器未成功删除时，新容器创建使用同名失败
detection:
  steps:
    - action: "执行初始化前后检查 nerdctl 中名为 kubernetes 的容器、删除命令结果和新建失败日志。"
      expected: "故障成立时删除命令未使旧容器消失，后续创建因名称占用失败。"
      evidence: "nerdctl 列表、删除命令输出和 bke init DEBUG 日志"
remediation:
  fixes:
    - "为 nerdctl rm -f kubernetes 增加有上限的重试，并在继续初始化前确认旧容器已经不存在。"
  riskNotes:
    - "删除前必须确认该容器属于失败的引导初始化，不能误删仍承载业务的运行实例。"
verification:
  steps:
    - action: "在 Ubuntu 22 ARM 环境保留旧容器并重新执行 bke init。"
      expected: "流程能可靠删除旧容器或明确失败，不会因同名占用阻塞新 k3s 容器。"
      evidence: "重试日志、容器列表和引导集群状态"
provenance:
  sources:
    - id: source-huakun-k3s
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 2, section: 华鲲问题汇总}
      excerptFields:
        现象: Ubuntu 22 ARM 引导初始化失败
        根因: 旧 k3s 容器删除未成功导致名称占用
        措施: 删除增加重试并确认旧容器已清除
retrieval:
  keywords: [Ubuntu 22, ARM, nerdctl, kubernetes, 容器名称占用, bke-init, k3s]
---

# FM-DEPLOY-050：旧 k3s 容器删除未生效导致同名容器阻塞引导初始化

## 机制说明

删除命令返回与目标资源消失不是同一件事。初始化流程若不确认旧容器已不存在，就会把残留状态带入同名容器创建。

## 适用与排除分析

应在失败节点查询名为 `kubernetes` 的旧容器及其删除结果。镜像拉取、端口冲突或 k3s 状态文件损坏导致的启动失败应分别判断。

## 审核问题

- 重试是否有上限、退避和最终失败状态？
- 删除确认是否覆盖运行中、停止中和 runtime 异常状态？
