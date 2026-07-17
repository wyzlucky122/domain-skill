---
apiVersion: knowledge.openfuyao.io/v1
kind: FailureMode
metadata:
  id: FM-DEPLOY-057-CALICO-SEGFAULT-ON-KYLIN-GLIBC
  title: Calico 3.31.3 在特定麒麟与海光组合上触发 libc 段错误
  status: draft
classification:
  domain: install-deploy
  category: compatibility
  confidence:
    level: possible
    basis: 任务跟踪记录包含多机型对比、coredump 和内核日志观察，但攻关状态仍为挂起且底层根因未最终确认
scope:
  lifecycle: [addon-install]
  components: [calico-node, glibc]
  versions: [Calico 3.31.3, glibc 2.28]
  environments:
    operatingSystems: [Kylin V10 kernel 4.19.90]
    architectures: [amd64]
summary: 在麒麟 V10 4.19.90、glibc 2.28 的部分海光 CPU 机型上，Calico 3.31.3 的 calico-node 启动触发 libc move 路径段错误；Intel 对比环境可正常启动。
symptoms:
  - statement: calico-node 容器启动时发生 segmentation fault
    evidenceRefs: [source-calico-segfault]
causes:
  - statement: coredump 指向 libc 2.28 的 move 函数路径，且结果随 CPU 型号变化；最终兼容性根因尚未确认。
    certainty: suspected
    evidenceRefs: [source-calico-segfault]
signals:
  - type: "log"
    value: "calico-node segmentation fault，内核日志和 coredump 指向 glibc 2.28 move 路径"
detection:
  steps:
    - action: "采集 OS、内核、glibc、CPU 型号、Calico 镜像摘要、journalctl -k 和 coredump 栈，并与可成功环境对比。"
      expected: "故障成立时段错误只在特定环境组合复现，栈稳定指向相同底层库路径。"
      evidence: "环境清单、内核日志、coredump、镜像摘要和对比结果"
remediation:
  workarounds:
    - "在最终兼容性结论前，只能选择已经实际验证可运行的 OS、CPU、glibc 与 Calico 组合。"
  riskNotes:
    - "原材料没有给出已验证修复版本，不能把修改启动命令或替换任意镜像当作标准修复。"
verification:
  steps:
    - action: "在失败与成功 CPU 型号上使用同一镜像和系统基线重复启动 calico-node。"
      expected: "候选修复组合在原失败机型不再段错误，并且网络功能与性能测试通过。"
      evidence: "coredump、Pod 状态、网络连通性和兼容性矩阵"
provenance:
  sources:
    - id: source-calico-segfault
      type: incident-report
      path: knowledge-development/raw-sources/incident-reports/工行-华鲲现网问题单-2606以后.xlsx
      locator: {row: 18, section: Sheet1}
      excerptFields:
        环境: 麒麟 V10 4.19.90、glibc 2.28、海光 7185/7285/7490
        现象: Calico 3.31.3 calico-node 启动段错误
        对比: Intel 环境可正常拉起
retrieval:
  keywords: [Calico-3.31.3, calico-node, segmentation-fault, 麒麟V10, glibc-2.28, 海光]
---

# FM-DEPLOY-057：Calico 3.31.3 在特定麒麟与海光组合上触发 libc 段错误

## 机制说明

当前证据表明故障与 OS、glibc、CPU 型号和 Calico 二进制组合有关，但尚不足以把根因归结到某一个组件。

## 适用与排除分析

必须保留 OS、内核、glibc、CPU 型号、镜像摘要、内核日志和 coredump。不同 Calico 版本或没有 libc 栈证据的 CrashLoop 不应直接套用。

## 审核问题

- 最小可复现组合和最终责任组件是什么？
- 是否存在已验证的兼容版本或构建参数？
