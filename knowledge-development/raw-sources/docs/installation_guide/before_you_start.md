# 安装须知

## 支持环境

该章节介绍openFuyao安装工具支持的OS系统和使用的K8s组件版本。

### 操作系统

**表1** 支持操作系统信息

| 操作系统  | 发行版本 | 内核版本 | 架构       |
| --------- |-------| ---------- | ---------- |
| openEuler | 20.03 | 4.19.* | ARM64、x86_64 |
| openEuler | 22.03 | 5.10.* | ARM64、x86_64 |
| openEuler | 24.03 | 6.6.* | ARM64、x86_64 |
| Ubuntu    | 22.04 | 5.15.* | ARM64、x86_64 |
| UOS       | 20 1070e | 4.19.* | ARM64、x86_64 |
| UOS       | 20 1070e | 5.10.* | ARM64、x86_64 |

> ![输入图片说明](figures/icon-note.gif) **说明：**<br />其他版本操作系统暂未测试，可能会出现不在预期内的问题。
>
> 社区基于5.10内核进行功能开发和自验证，在openEuler环境进行兼容性测试，内核版本包含4.19、5.10、5.15和6.6。

### Kubernetes版本

- kube-apiserver：v1.34.3
- kube-controller-manager：v1.34.3
- kube-scheduler：v1.34.3
- etcd：v3.6.7
- kube-proxy：v1.34.3
- kubelet：v1.34.3
- kubectl：v1.34.3
- containerd：v2.1.1

### 部署形态

- 在线部署

  - 单节点部署（AIO）
  - 多节点部署
  - 高可用部署（HA，apiserver高可用部署）

- 离线部署

  - 单节点部署（AIO）
  - 多节点部署
  - 高可用部署（HA，apiserver高可用部署）

## Cluster-API简介

Cluster-API是一个Kubernetes子项目，通过声明式API和控制器模式实现了Kubernetes集群的生命周期管理自动化，其核心介绍如下。

- 基础设施即代码：使用Kubernetes自定义资源定义集群配置。
- 声明式管理：通过YAML文件描述期望的集群状态。
- 控制器模式：自动协调实际状态与期望状态。

## 部署工具

本文档为使用BKE工具的安装指导。整体安装过程为在一台裸机上进行初始化配置和安装等操作，将其作为引导节点，在引导节点安装K3s轻量化集群，完成cluster-api、provider-bke以及openFuyao管理面。最后在openFuyao管理面上进行业务集群的安装、卸载、扩缩容、升级等操作。

BKE工具将机器分为三种类型：引导节点、管理集群节点和业务集群节点。

- 引导节点：部署一个轻量级的K3s集群，作为长期引导集群，用于创建和管理目标业务集群，运行Cluster-API的控制平面组件。
- 管理集群节点：引导集群安装管理集群使用的机器。
- 业务集群节点：部署由Cluster-API实际创建和管理的目标业务集群，用于运行用户工作负载。其生命周期由引导集群控制。

## 部署形态

该章节主要介绍社区各种集群的功能定位及使用约束。

- 引导节点，定位是从零简单快速部署一个openFuyao集群，是一个部署工具，特点是轻量，不支持高可用，因此不适合作为K8s集群长期使用，也不适合部署一个较大规模的集群。
- 管理集群是一个完整的高可用openFuyao集群，包含集群管理、容器平台等功能，用于业务集群的部署和管理。
- 业务集群是一个完整的高可用openFuyao集群，供用户部署业务。

推荐的使用场景如下：
- 小规模集群部署（10节点以内）：使用bke安装引导节点 -> 通过引导节点部署一个小规模的业务集群，直接使用业务集群。
- 中等规模集群部署（10~1000节点）：使用bke安装引导节点 ->  通过引导节点部署一个标准管理集群（3节点） -> 使用管理集群部署一个或多个业务集群。
- 大规模集群部署（1000节点以上）：使用bke安装引导节点 ->  通过引导节点部署一个较大规模的管理集群（5~10节点） -> 使用管理集群部署一个或多个业务集群。

## 注意事项

- 引导节点的openFuyao管理面首次登录时，用户名为admin，密码为test@1234。首次登录后需要修改用户名和密码。使用的https协议，web服务端口默认为30010。
- 业务集群节点的openFuyao管理面首次登录时，用户名为admin，密码为test@1234。首次登录后需要修改用户名和密码。使用的https协议，web服务端口默认为31616。
- 建议您的节点环境为裸机操作系统，未安装任何docker与Kubernetes组件，否则可能会发生版本冲突导致安装失败。如需在存量环境试验性安装，可下载孵化期工具[env-check](https://gitcode.com/openFuyao/sig-installation/blob/9aff806a5708b0ad901e1a3382e41bcb07615f48/docs/zh/user_guide/cluster_installation_deployment/environment_precheck_tool_user_guide.md)进行环境校验。
- 待安装集群节点的时间需要确保和引导节点的时间一致，时间差上限为10s。
- 可选：在进行安装部署之前，可以使用envCheck工具对环境中的残留文件和冲突应用程序进行检测，使用教程请参见[安装部署前置环境校验工具使用指导](../user_guide/cluster_installation_deployment/environment_pre_check_tool_guide.md)。
- 可选：如需使用自定义CA证书来签发Kubernetes集群内所有组件的证书，以满足企业级安全合规要求，可在引导节点创建之前配置自定义证书。详细操作请参考[自定义集群证书使用指导](../user_guide/cluster_installation_deployment/using_custom_cluster_certificates.md)。
- 可选：如需配置自定义仓库进行安装请参见[自定义仓库使用指导](../user_guide/cluster_installation_deployment/custom_repository_configuration_guide.md)。
- 可选：如需通过addon安装NUMA亲和拓展插件请参见[使用addon安装NUMA亲和扩展组件使用指导](../user_guide/cluster_installation_deployment/numa_affinity_extension_installation_guide_using_add-ons.md)。
- 可选：如需对节点打标签并在addon中编辑标签亲和请参见[节点标签亲和部署使用指导](../user_guide/cluster_installation_deployment/node_label_affinity_deployment_guide.md)。
- 可选：如需containerd和kubelet自定义配置请参见[二进制文件自定义使用指导](../user_guide/cluster_installation_deployment/binary_file_custom_configuration_guide.md)。
- 可选：如需通过addon安装自定义扩展件请参见[addon使用指导](../user_guide/cluster_installation_deployment/using_add-ons.md)。
