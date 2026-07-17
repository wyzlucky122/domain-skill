# Incident Report 转换覆盖报告

本报告记录 knowledge-development/raw-sources/incident-reports 中每条有效问题记录的去向。它是转换审计记录，不是领域知识本体。

## 汇总

- 有效问题记录：159
- 已被 Knowledge Pack 产物直接引用：137
- 暂缓或跳过：22
- 当前事故沉淀产物：58 Failure Modes、4 Rules、5 Workflows、8 Knowledge 条目。

已引用不表示内容已经审核；所有 draft 仍只能作为候选知识。暂缓记录保留在原始资料中，补齐证据后可重新分类。

## 工行问题26年5月后.csv

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 5 | bke集群安装过程中，节点在安装kubelet过程中，systemctl start kubelet启动kubelet前会预拉etcd和kube-还有pause镜像，行内的镜... | 已沉淀或合并：[FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED](../knowledge-pack/failure-modes/FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED.md) |
| 6 | bke集群安装过程中，下载二进制文件（比如kubelet、containerd），读取的是httpRepo.domain+httpRepo.port，没有使用httpRepo... | 已沉淀或合并：[FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED](../knowledge-pack/failure-modes/FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED.md) |
| 7 | 自定义K8s集群证书签发策略，生成的证书未使用自定义配置 | 已沉淀或合并：[FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED](../knowledge-pack/failure-modes/FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED.md) |
| 8 | 非F5的3master非高可用集群部署，存在概率失败 | 已沉淀或合并：[FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER](../knowledge-pack/failure-modes/FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER.md) |
| 9 | 引导集群部署的K8s业务集群，kubelet使用的kubeconfig是/etc/kubernetes/admin.conf，权限过大 | 已沉淀或合并：[kubelet-kubeconfig-least-privilege](../knowledge-pack/rules/kubelet-kubeconfig-least-privilege.md) |

## 网上问题.csv

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 4 | 执行bke init，报错Validation failure， The port is already in use 2049 | 已沉淀或合并：[FM-DEPLOY-005-NFS-PORT-CONFLICT](../knowledge-pack/failure-modes/FM-DEPLOY-005-NFS-PORT-CONFLICT.md) |
| 5 | 已经部署的3m+12w集群，扩容新的节点失败 | 已沉淀或合并：[FM-DEPLOY-006-BKEAGENT-NETWORK-STARTUP](../knowledge-pack/failure-modes/FM-DEPLOY-006-BKEAGENT-NETWORK-STARTUP.md) |
| 6 | 部署3master高可用集群正常，扩容3个节点正常，之后又扩容6个节点，扩容成功，且安装有npu-operator，之后无操作，master1变为NotReady，重新生成证... | 已沉淀或合并：[container-runtime-unresponsive-recovery](../knowledge-pack/workflows/container-runtime-unresponsive-recovery.md) |
| 7 | 引导节点和高可用的master节点共部署导致引导节点和haproxy的端口都是36443，有冲突 | 已沉淀或合并：[bootstrap-ha-colocation-constraints](../knowledge-pack/knowledge/bootstrap-ha-colocation-constraints.md) |
| 8 | bke-controller-manage这个pod频繁重启 | 已沉淀或合并：[FM-DEPLOY-007-PING-SLICE-MUTATION-PANIC](../knowledge-pack/failure-modes/FM-DEPLOY-007-PING-SLICE-MUTATION-PANIC.md) |
| 9 | 扩容时其中一个节点扩容失败，calico pod未能成功运行 | 暂缓：Calico 扩容失败未定位，根因仅为不可访问的外部链接。 |
| 10 | 引导节点前端界面进入失败，后端coredns pod异常，installer-website pod状态为CrashLoopBackOff（节点重启之后会出现） | 已沉淀或合并：[FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE](../knowledge-pack/failure-modes/FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE.md)、[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 11 | 从7个worker节点中删除1个后再扩容，扩容失败，显示超时，点击扩容后在引导节点kubectl get command和get machine发现没有新增的节点信息 | 已沉淀或合并：[FM-DEPLOY-044-SCALEOUT-REPLICAS-NOT-RESTORED](../knowledge-pack/failure-modes/FM-DEPLOY-044-SCALEOUT-REPLICAS-NOT-RESTORED.md) |
| 12 | openFuyao前端界面访问失败，引导节点在后端执行curl可以正常输出，其余节点不行 | 已沉淀或合并：[FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC](../knowledge-pack/failure-modes/FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 13 | 已安装集群扩容节点失败，一直在扩容中 Command exec failed: bootstrap failed to run kubectl plugin, when in... | 已沉淀或合并：[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 14 | 离线安装calico以及coredns问题合集 | 暂缓：仅有“问题合集”和外部 Wiki，缺少本地可审核的症状与根因。 |
| 15 | 离线安装引导节点共部署，业务集群的master节点是引导节点，扩容其他work节点，引导节点重启后，work节点无法连接到引导节点的40443端口，导致镜像拉取失败 | 已沉淀或合并：[FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC](../knowledge-pack/failure-modes/FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 16 | 具体现象：宿主机containerd拉起的容器网络不通 | 已沉淀或合并：[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 17 | 集群内部网络故障，Pod无法访问ClusterIP,calico无法正常启动 | 已沉淀或合并：[FM-DEPLOY-011-MISSING-DEFAULT-ROUTE-BREAKS-CLUSTERIP](../knowledge-pack/failure-modes/FM-DEPLOY-011-MISSING-DEFAULT-ROUTE-BREAKS-CLUSTERIP.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 18 | 引导节点部署的业务集群的kube-apiserver绑定的地址是对外地址，非带内地址 | 已沉淀或合并：[FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK](../knowledge-pack/failure-modes/FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK.md) |
| 19 | 引导节点初始化未指定hostIP，导致k3s拉起的集群的server ip不符合预期，集群拉起失败 | 已沉淀或合并：[FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK](../knowledge-pack/failure-modes/FM-DEPLOY-012-AUTO-IP-SELECTS-WRONG-NETWORK.md) |
| 20 | 引导节点拉起业务集群，coredns的pod状态异常 0/1 Running | 已沉淀或合并：[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 21 | 引导节点服务启动成功，外部访问30010端口web界面失败，但是本机上访问30010端口成功 | 已沉淀或合并：[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 22 | 集群扩容节点失败（扩容2work节点） | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 23 | 扩容失败尝试时间过长 | 已沉淀或合并：[FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED](../knowledge-pack/failure-modes/FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED.md)、[operation-performance-observations](../knowledge-pack/knowledge/operation-performance-observations.md) |
| 24 | kubelet无法正常启动 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 25 | 扩容失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 26 | 扩容失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 27 | kubelet挂了 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 28 | calico IP有问题，容器网络不通 | 已沉淀或合并：[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 29 | 引导节点coredns pod启动失败： Readiness probe failed: HTTP probe failed with statuscode: 503 Rea... | 跳过：记录明确说明现有 CoreDNS 报错不是根因，且问题按重复项处理。 |
| 30 | kubelet绑定的node-ip逻辑存在子串匹配误判的情况 | 已沉淀或合并：[FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED](../knowledge-pack/failure-modes/FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED.md) |
| 31 | balanced ip 无法重复使用 | 已沉淀或合并：[FM-DEPLOY-024-BALANCED-IP-NOT-CLEANED](../knowledge-pack/failure-modes/FM-DEPLOY-024-BALANCED-IP-NOT-CLEANED.md) |
| 32 | 引导节点创建业务集群失败，报错：bkeagent ping业务集群节点失败 | 已沉淀或合并：[FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION](../knowledge-pack/failure-modes/FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 33 | 业务集群创建成功后，mindcluster安装过程中mindIE pod拉起失败 | 已沉淀或合并：[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 34 | 业务集群成功创建后，扩容失败 ssh扩容节点，会报错找不到/usr/local/Ascend/ascend-toolkit/set_env.sh等 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 35 | 业务集群创建过程中，前端页面中集群「安装状态」日志不显示。业务集群最后创建成功。 | 暂缓：前端日志不显示未复现，缺少稳定根因。 |
| 36 | 首装openFuyao引导节点安装后，coredns未启动，修复后，全部pod都running，日志无报错，前端页面无法访问，console-service显示无访问记录 | 暂缓：前端不可访问未定位，仅通过重装恢复。 |
| 37 | 业务集群安装后，环境变量已变更为k8s相关配置；但共部署的引导节点kubectl依然指向k3s而不是k8s kubectl的kubeconfig依然指向k3s | 已沉淀或合并：[bootstrap-kubeconfig-contexts](../knowledge-pack/knowledge/bootstrap-kubeconfig-contexts.md) |
| 39 | 大EP局点负载均衡器因为屏蔽板载网卡的roc驱动后会对浮动IP有影响，以至于负载均衡的pod挂了 | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md) |
| 40 | 1.重定向有问题，coredns没有拉取到镜像； | 已沉淀或合并：[FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE](../knowledge-pack/failure-modes/FM-DEPLOY-009-OFFLINE-COREDNS-IMAGE-UNAVAILABLE.md)、[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 41 | 2.手动重定向后，coredns没有正常启动 | 已沉淀或合并：[FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP](../knowledge-pack/failure-modes/FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP.md) |
| 42 | 集群创建失败；bke工具报错节点ping不通 2025-12-17 01:56:27 _x001B_[33mWARN_x001B_[0m controllers/comman... | 已沉淀或合并：[FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION](../knowledge-pack/failure-modes/FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 43 | coredns没有正常启动 | 跳过：CoreDNS 未启动被标记为重复问题且根因未定位。 |
| 44 | /run/containerd/containerd.sock残留 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 45 | docker未卸载 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 46 | 123/124先装os，然后在187 上装openfuyao，拉起4个节点的集群, 这时候节点还是好的，然后在123/124上 装了昇腾软件，然后124就notready | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md) |
| 47 | 离线安装安装业务集群，worker节点kubelet挂载的node ip会默认指向master节点，导致kubelet无法正确上报节点状态。正确的表现是指向自身IP | 已沉淀或合并：[FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED](../knowledge-pack/failure-modes/FM-DEPLOY-013-KUBELET-NODE-IP-MISSELECTED.md) |
| 48 | 离线安装引导集群重启后，k3s容器拉起的pod无法拉取镜像源的镜像 | 已沉淀或合并：[FM-DEPLOY-016-REGISTRY-ENDPOINT-CHANGES-AFTER-RESTART](../knowledge-pack/failure-modes/FM-DEPLOY-016-REGISTRY-ENDPOINT-CHANGES-AFTER-RESTART.md)、[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 49 | 离线安装引导节点共部署，业务集群的master节点是引导节点，扩容其他work节点，引导节点重启后，work节点无法连接到引导节点的40443端口，导致镜像拉取失败 | 已沉淀或合并：[FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC](../knowledge-pack/failure-modes/FM-DEPLOY-010-FORWARD-POLICY-DROPS-TRAFFIC.md) |
| 50 | k8s集群安装后、昇腾组件安装后，部分昇腾pod挂了 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 51 | 安装昇腾组件后，磁盘压力过大集群崩溃，节点重启后，k3s崩溃起不来 | 已沉淀或合并：[FM-DEPLOY-040-K3S-RESTART-LOSES-REQUIRED-STATE](../knowledge-pack/failure-modes/FM-DEPLOY-040-K3S-RESTART-LOSES-REQUIRED-STATE.md) |
| 52 | 磁盘压力过大导致集群崩溃，重启后k8s集群中某工作节点状态为not ready，该节点上的Pod都挂起 | 暂缓：磁盘压力后的 NotReady/污点现象未复现，根因链不完整。 |
| 53 | 扩容节点信息填入失败：引导节点为A，填入节点B的ip，页面报错引导节点不能加入集群，请更换ip地址 | 已沉淀或合并：[FM-DEPLOY-041-FRONTEND-REJECTS-VALID-SCALEOUT-IP](../knowledge-pack/failure-modes/FM-DEPLOY-041-FRONTEND-REJECTS-VALID-SCALEOUT-IP.md) |
| 54 | 扩容失败，扩容节点连接失败 | 已沉淀或合并：[FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP](../knowledge-pack/failure-modes/FM-DEPLOY-014-COREDNS-SELF-FORWARD-LOOP.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 55 | 安装openFuyao后，安装又卸载docker，卸载docker时删除了/etc/docker路径，导致本地镜像仓无证书，无法访问。 | 已沉淀或合并：[FM-DEPLOY-017-REGISTRY-CERT-DELETED-WITH-DOCKER](../knowledge-pack/failure-modes/FM-DEPLOY-017-REGISTRY-CERT-DELETED-WITH-DOCKER.md) |
| 56 | numa distance功能不符合预期 | 已沉淀或合并：[numa-distance-behavior](../knowledge-pack/knowledge/numa-distance-behavior.md) |
| 57 | 2049端口被占用，导致安装预检失败 | 已沉淀或合并：[FM-DEPLOY-005-NFS-PORT-CONFLICT](../knowledge-pack/failure-modes/FM-DEPLOY-005-NFS-PORT-CONFLICT.md) |
| 58 | 配置残留，导致kubelet启动和fuyao不一致，安装失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 59 | 服务器重启导致k3s容器挂，集群崩溃；修复k3s容器后，由于coredns挂导致镜像域名无法解析，镜像无法拉取； | 已沉淀或合并：[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 60 | npu-operator卸载不完整；驱动还在 如果是npu-operator安装的，在卸载时候一起卸载 | 已沉淀或合并：[historical-product-scope-boundaries](../knowledge-pack/knowledge/historical-product-scope-boundaries.md) |
| 61 | npu-operator离线安装复杂 希望openFuyao提供完整的离线安装包（npu operator+openFuyao） 离线场景希望能识别机器是什么卡，安装对应驱动 | 已沉淀或合并：[historical-product-scope-boundaries](../knowledge-pack/knowledge/historical-product-scope-boundaries.md) |
| 62 | 安装失败 | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md)、[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 63 | 开启和关闭numa distance功能，效果是一样的，与测试案例预期不一致 | 已沉淀或合并：[numa-distance-behavior](../knowledge-pack/knowledge/numa-distance-behavior.md) |
| 64 | 服务器重启后registry重启失败，导致镜像无法拉取 | 已沉淀或合并：[FM-DEPLOY-042-REGISTRY-RESTART-FAILS-WITHOUT-SECRET](../knowledge-pack/failure-modes/FM-DEPLOY-042-REGISTRY-RESTART-FAILS-WITHOUT-SECRET.md)、[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 65 | 服务器重启后引导节点丢失 | 已沉淀或合并：[bootstrap-kubeconfig-contexts](../knowledge-pack/knowledge/bootstrap-kubeconfig-contexts.md) |
| 66 | rpm包安装失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |
| 67 | 银联所使用的volcano与NUMA亲和调度所需volcano产生冲突 | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md) |
| 68 | 安装失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 69 | bke manifest 组件tag为latest | 已沉淀或合并：[FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST](../knowledge-pack/failure-modes/FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST.md)、[release-artifact-consistency](../knowledge-pack/rules/release-artifact-consistency.md) |
| 70 | 创建集群卡在mastert join 一直过不去 | 已沉淀或合并：[FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION](../knowledge-pack/failure-modes/FM-DEPLOY-015-CLOCK-SKEW-BREAKS-CERTIFICATE-COMMUNICATION.md)、[node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |
| 71 | 在首次安装集群失败后，进行了各节点的bke reset操作。 后编辑之前的bc，进行重新创建，出现集群中有两个bkeagent问题，下发安装命令后报错。 | 已沉淀或合并：[FM-DEPLOY-018-RESET-LEAVES-DUPLICATE-BKEAGENT](../knowledge-pack/failure-modes/FM-DEPLOY-018-RESET-LEAVES-DUPLICATE-BKEAGENT.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 72 | 管理集群安装卡住，cluster-api组件没有安装完，两个pod只起来一个pod | 已沉淀或合并：[FM-DEPLOY-019-PRIVATE-REGISTRY-AUTH-CONFIG-MISSING](../knowledge-pack/failure-modes/FM-DEPLOY-019-PRIVATE-REGISTRY-AUTH-CONFIG-MISSING.md)、[offline-image-pull-diagnosis](../knowledge-pack/workflows/offline-image-pull-diagnosis.md) |
| 73 | 节点安装失败，报错：sudo echo $(uname -m sed 's/x86_64/amd64/;S/aarch64/arm64/;s/ Unknown$/amd64/') | 已沉淀或合并：[FM-DEPLOY-043-MALFORMED-SUDO-ARCH-COMMAND](../knowledge-pack/failure-modes/FM-DEPLOY-043-MALFORMED-SUDO-ARCH-COMMAND.md) |
| 74 | 节点安装失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 75 | 节点安装异常处理需手动处理 | 暂缓：只有“异常处理需手工处理”，没有症状、根因或步骤。 |
| 76 | 安装失败；且卸载重装失败 | 已沉淀或合并：[FM-DEPLOY-020-SECURITY-AGENT-BLOCKS-CONTAINERD-UNMOUNT](../knowledge-pack/failure-modes/FM-DEPLOY-020-SECURITY-AGENT-BLOCKS-CONTAINERD-UNMOUNT.md) |
| 77 | 不支持前端页面自定义配置远程接入非公共image仓 | 已沉淀或合并：[historical-product-scope-boundaries](../knowledge-pack/knowledge/historical-product-scope-boundaries.md) |
| 78 | v25.09 local harbor服务无法启动 | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md) |
| 79 | v25.09 登录后短时间内登出问题；3个alertmanager只有1个正常服务问题； | 已沉淀或合并：[FM-DEPLOY-025-CALICO-COREDNS-INSTALL-ORDER-RACE](../knowledge-pack/failure-modes/FM-DEPLOY-025-CALICO-COREDNS-INSTALL-ORDER-RACE.md) |
| 80 | 1021离线安装包无法通过addon的方式进行NUMA亲和组件安装 | 已沉淀或合并：[release-artifact-consistency](../knowledge-pack/rules/release-artifact-consistency.md) |
| 81 | 1021版本安装部署失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 82 | 1015版本安装部署失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md)、[failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 83 | v25.09引导节点镜像拉取失败 | 已沉淀或合并：[FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST](../knowledge-pack/failure-modes/FM-DEPLOY-021-UNPINNED-COMPONENT-VERSION-PULLS-LATEST.md)、[release-artifact-consistency](../knowledge-pack/rules/release-artifact-consistency.md) |
| 84 | v25.09 openFuyao+1015 NPU Operator，采集指标未获取到所需Pod | 已沉淀或合并：[runtime-compatibility-notes](../knowledge-pack/knowledge/runtime-compatibility-notes.md) |
| 85 | v25.09离线安装没有可选版本 | 已沉淀或合并：[FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY](../knowledge-pack/failure-modes/FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY.md)、[release-artifact-consistency](../knowledge-pack/rules/release-artifact-consistency.md) |
| 86 | v25.09版本安装后，mindIE etcd拉起失败 | 跳过：原记录明确标记为重复问题，未提供独立根因。 |
| 87 | v25.09业务集群拉起失败 | 已沉淀或合并：[clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) |

## 相比2512版本问题记录.csv

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 2 | 问题现象：如果pod处于imagePullBackoff等状态， | 暂缓：描述停留在 Pod ImagePullBackOff 等半句，没有完整症状和机制。 |
| 3 | 3m非高可用集群部署，master节点和cluster-api建联顺序和cluster-api纳管master节点顺序不一致，出现纳管时的节点未和cluster-api建联的... | 已沉淀或合并：[FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER](../knowledge-pack/failure-modes/FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER.md) |
| 4 | 在拉起集群/扩容场景时，对bkeNode资源的多次patch操作合并为一次，避免冲突 | 已沉淀或合并：[FM-DEPLOY-026-BKENODE-PATCH-CONFLICT](../knowledge-pack/failure-modes/FM-DEPLOY-026-BKENODE-PATCH-CONFLICT.md) |
| 6 | 管理集群拉取业务集群时，判断是否需要进行后置校验时遗漏了处于bootstrap阶段的节点，如果存在bootstrap阶段节点，后置校验会被跳过 | 已沉淀或合并：[FM-DEPLOY-027-POSTCHECK-SKIPS-BOOTSTRAP-NODES](../knowledge-pack/failure-modes/FM-DEPLOY-027-POSTCHECK-SKIPS-BOOTSTRAP-NODES.md) |
| 7 | 升级操作没有处理init容器，导致init容器tag无法升级时修改 | 已沉淀或合并：[FM-DEPLOY-028-UPGRADE-SKIPS-INIT-CONTAINERS](../knowledge-pack/failure-modes/FM-DEPLOY-028-UPGRADE-SKIPS-INIT-CONTAINERS.md) |
| 8 | 管理集群部署业务集群，业务集群上的前后置操作因权限不够无法执行 | 已沉淀或合并：[FM-DEPLOY-029-PREPOST-OPERATIONS-LACK-RBAC](../knowledge-pack/failure-modes/FM-DEPLOY-029-PREPOST-OPERATIONS-LACK-RBAC.md) |
| 9 | provider（安装部署调谐器） push bkeagent到节点后，provider会使用ping命令检查bkeagent连通性，但是因为超时时间设置过短bkeagent... | 暂缓：表中描述 bkeagent 等待超时，但关联 Issue #159 描述并发状态修改失败，来源冲突。 |
| 10 | 如果存在kubelet部署失败情况，kubelet状态获取不到，导致集群持续卡在部署阶段无反应 | 已沉淀或合并：[FM-DEPLOY-008-KUBELET-FAILURE-STATE-STUCK](../knowledge-pack/failure-modes/FM-DEPLOY-008-KUBELET-FAILURE-STATE-STUCK.md) |
| 11 | 优化bke init和bke reset时间过长，不影响部署 | 已沉淀或合并：[operation-performance-observations](../knowledge-pack/knowledge/operation-performance-observations.md) |
| 12 | 场景：在离线使用前台升级；问题：获取可升级版本列表为空 | 已沉淀或合并：[FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY](../knowledge-pack/failure-modes/FM-DEPLOY-022-OFFLINE-UPGRADE-VERSION-LIST-EMPTY.md) |
| 13 | 场景：离线使用前台升级；问题：使用openFuyao前端进行离线补丁包同步，报错 | 已沉淀或合并：[FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS](../knowledge-pack/failure-modes/FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS.md) |
| 14 | 场景：离线使用前台升级；使用openFuyao前端进行离线补丁包同步，报错 | 已沉淀或合并：[FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS](../knowledge-pack/failure-modes/FM-DEPLOY-023-OFFLINE-PATCH-SYNC-FAILS.md) |
| 15 | 容器健康检查中去掉calico相关容器 | 暂缓：只有健康检查去掉 Calico 容器的修改陈述，没有故障症状、根因和来源链接。 |
| 17 | 使用自定义的证书配置没有生效，集群的证书还是使用默认配置 | 已沉淀或合并：[FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED](../knowledge-pack/failure-modes/FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED.md) |
| 18 | bkeagent-deployer因为cp命令导致内存超出resource.limit限制而重启，如果一直处于OOMKilled状态会导致bkeagent组件无法升级 | 已沉淀或合并：[FM-DEPLOY-030-BKEAGENT-DEPLOYER-OOM-DURING-COPY](../knowledge-pack/failure-modes/FM-DEPLOY-030-BKEAGENT-DEPLOYER-OOM-DURING-COPY.md) |
| 20 | 问题描述：引导节点安装3m管理集群时，纳管自身管理时会出现概率失败，导致后续管理集群的扩缩容和升级操作均阻塞，无法执行 根因：纳管时会重新推送bkeagent、检查bkeag... | 已沉淀或合并：[FM-DEPLOY-031-SELF-MANAGEMENT-STATECODE-RACE](../knowledge-pack/failure-modes/FM-DEPLOY-031-SELF-MANAGEMENT-STATECODE-RACE.md) |
| 21 | 问题描述：引导集群安装3m管理集群时，用户自定义的后置操作，在管理集群的节点存在节点未执行的情况 根因和解决手段：详见wiki | 已沉淀或合并：[FM-DEPLOY-032-USER-POST-ACTION-NOT-EXECUTED-ON-ALL-NODES](../knowledge-pack/failure-modes/FM-DEPLOY-032-USER-POST-ACTION-NOT-EXECUTED-ON-ALL-NODES.md) |
| 23 | 问题描述：正常的集群中，当出现某个worker节点下电，会影响后续的节点扩容操作 根因：异常worker节点的bkeagent无法监控commands，扩容操作中会向集群所有... | 已沉淀或合并：[FM-DEPLOY-033-DOWN-NODE-BLOCKS-SCALE-OUT](../knowledge-pack/failure-modes/FM-DEPLOY-033-DOWN-NODE-BLOCKS-SCALE-OUT.md) |
| 24 | 问题描述：正常的管理集群中，当出现某个worker节点下电，节点状态变为notReady，缩容其它worker节点，目标worker节点和notReady节点都会被缩容 根因... | 已沉淀或合并：[FM-DEPLOY-034-SCALE-IN-DELETES-WRONG-NODE](../knowledge-pack/failure-modes/FM-DEPLOY-034-SCALE-IN-DELETES-WRONG-NODE.md) |
| 25 | 问题描述：执行kubectl apply -f bkecluster.yaml时会提示unknown filed "spec.clusterConfig.cluster.ch... | 已沉淀或合并：[FM-DEPLOY-035-CHARTREPO-CRD-VERSION-SKEW](../knowledge-pack/failure-modes/FM-DEPLOY-035-CHARTREPO-CRD-VERSION-SKEW.md)、[release-artifact-consistency](../knowledge-pack/rules/release-artifact-consistency.md) |
| 26 | 问题描述：扩容节点，kubectl get bc -A查询的集群状态中AGENT STATUS显示数据异常，扩容节点只会给新增节点发起ping命令，之后AGENT STATU... | 已沉淀或合并：[FM-DEPLOY-036-AGENT-STATUS-USES-INCOMPLETE-PING-SAMPLE](../knowledge-pack/failure-modes/FM-DEPLOY-036-AGENT-STATUS-USES-INCOMPLETE-PING-SAMPLE.md) |
| 27 | 问题描述：bke集群安装过程中，下载二进制文件（比如kubelet、containerd），读取的是httpRepo.domain+httpRepo.port，没有使用htt... | 已沉淀或合并：[FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED](../knowledge-pack/failure-modes/FM-DEPLOY-002-HTTP-REPO-PREFIX-IGNORED.md) |
| 28 | 问题描述：bke集群安装过程中，节点在安装kubelet过程中，systemctl start kubelet启动kubelet前会预拉etcd和kube-还有pause镜像... | 已沉淀或合并：[FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED](../knowledge-pack/failure-modes/FM-DEPLOY-001-KUBELET-PREPULL-BLOCKED.md) |
| 29 | 问题描述：引导节点部署管理集群，升级kubernetes的版本失败，报错预拉取etcd的镜像失败，阻塞集群的升级（原因：管理集群纳管自身时，没有给定etcd版本，导致使用了默... | 已沉淀或合并：[FM-DEPLOY-037-ETCD-VERSION-MISMATCH-BLOCKS-UPGRADE](../knowledge-pack/failure-modes/FM-DEPLOY-037-ETCD-VERSION-MISMATCH-BLOCKS-UPGRADE.md) |
| 31 | 问题描述：通过注释/etc/resolv.conf模拟master节点异常，在ensuremasterinit阶段失败3次之后（达到上限）仍然继续重试，一共失败6次后才显示失败状态 | 已沉淀或合并：[FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED](../knowledge-pack/failure-modes/FM-DEPLOY-038-RETRY-LIMIT-NOT-ENFORCED.md) |
| 32 | 问题描述：创建1master1worker集群通过注释/etc/resolv.conf模拟worker节点异常，期望在Ensureworkerjoin阶段节点加入失败，并添加... | 已沉淀或合并：[FM-DEPLOY-039-FAILED-WORKER-NOT-MARKED-NEEDSKIP](../knowledge-pack/failure-modes/FM-DEPLOY-039-FAILED-WORKER-NOT-MARKED-NEEDSKIP.md) |

## 工行-华鲲现网问题单-2606以后.xlsx

该工作簿同时包含问题合入表、现场记录、现网记录和任务跟踪表。以下纳入有明确问题描述的 45 条记录；纯计划、进度和版本出包记录不计为事故记录。任务跟踪表只纳入能够独立识别的问题项。

### 工行2512版本问题合入记录

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 2 | 多架构并发推送时 bkeagent 架构概率错配 | 新增 [FM-DEPLOY-045](../knowledge-pack/failure-modes/FM-DEPLOY-045-MIXED-ARCH-AGENT-BINARY-RACE.md) |
| 3 | 安装修改宿主机名，与 Kubernetes 节点命名诉求冲突 | 合并到 [FM-DEPLOY-046](../knowledge-pack/failure-modes/FM-DEPLOY-046-NODE-IDENTITY-DRIFT-BLOCKS-SELF-MANAGEMENT.md) |
| 4 | launcher 覆盖 node 文件造成身份不一致，纳管自身失败 | 合并到 [FM-DEPLOY-046](../knowledge-pack/failure-modes/FM-DEPLOY-046-NODE-IDENTITY-DRIFT-BLOCKS-SELF-MANAGEMENT.md) |
| 5 | bkeagent 按字段长度重写 node 文件，纳管失败 | 合并到 [FM-DEPLOY-046](../knowledge-pack/failure-modes/FM-DEPLOY-046-NODE-IDENTITY-DRIFT-BLOCKS-SELF-MANAGEMENT.md) |
| 6 | otherRepo、otherSource 只接受 IP，不接受域名 | 记录为 [custom-repository-resolution-behavior](../knowledge-pack/knowledge/custom-repository-resolution-behavior.md) |
| 7 | 健康检查未按实际选择的 Addon 判断 | 新增 [FM-DEPLOY-047](../knowledge-pack/failure-modes/FM-DEPLOY-047-ADDON-HEALTH-CHECK-MISMATCH.md) |
| 8 | 自定义仓安装会改写节点 /etc/hosts | 记录为 [custom-repository-resolution-behavior](../knowledge-pack/knowledge/custom-repository-resolution-behavior.md) |
| 9 | phaseStatus 并发修改导致 controller 越界重启 | 新增 [FM-DEPLOY-048](../knowledge-pack/failure-modes/FM-DEPLOY-048-PHASESTATUS-CONCURRENT-MUTATION-PANIC.md) |
| 10 | 未使用的 yum registry 暴露未授权 fileservice | 新增 [minimize-bootstrap-service-exposure](../knowledge-pack/rules/minimize-bootstrap-service-exposure.md) |
| 11 | 证书链场景向 Pod 注入错误根 CA | 新增 [FM-DEPLOY-049](../knowledge-pack/failure-modes/FM-DEPLOY-049-CERTIFICATE-CHAIN-ROOT-CA-MISMATCH.md) |

### 华鲲问题汇总

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 2 | Ubuntu 22 ARM 初始化时旧 k3s 容器未删除，同名新容器拉起失败 | 新增 [FM-DEPLOY-050](../knowledge-pack/failure-modes/FM-DEPLOY-050-STALE-K3S-CONTAINER-BLOCKS-BOOTSTRAP.md) |

### 6.25号现场支撑问题记录

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 2 | 自定义仓初始化时域名解析和配置保存行为 | 合并到 [custom-repository-resolution-behavior](../knowledge-pack/knowledge/custom-repository-resolution-behavior.md) |
| 3 | Addon 选择与健康检查不一致 | 合并到 [FM-DEPLOY-047](../knowledge-pack/failure-modes/FM-DEPLOY-047-ADDON-HEALTH-CHECK-MISMATCH.md) |
| 4 | push agent 失败后 BKENode 仍显示 Initialing | 新增 [FM-DEPLOY-051](../knowledge-pack/failure-modes/FM-DEPLOY-051-FAILED-NODE-STATUS-REMAINS-INITIALIZING.md) |
| 5 | HA 部署时续约锁异常使控制面组件瞬时重启 | 新增 [FM-DEPLOY-052](../knowledge-pack/failure-modes/FM-DEPLOY-052-LEADER-ELECTION-RENEWAL-TRANSIENT-RESTART.md) |
| 6 | 自定义仓安装改写 /etc/hosts | 合并到 [custom-repository-resolution-behavior](../knowledge-pack/knowledge/custom-repository-resolution-behavior.md) |
| 7 | 网络或密码过期使 push agent 超时且难定位 | 新增 [agent-delivery-and-ssh-diagnosis](../knowledge-pack/workflows/agent-delivery-and-ssh-diagnosis.md) |
| 8 | 调谐器日志碎片化 | 暂缓：属于可观测性需求，缺少可直接沉淀的日志规范与验证标准。 |
| 9 | 引导节点 /var 挂载空间不足导致调谐与扩容异常 | 新增 [FM-DEPLOY-053](../knowledge-pack/failure-modes/FM-DEPLOY-053-VAR-FILESYSTEM-EXHAUSTION-BREAKS-RECONCILIATION.md) |
| 10 | 私有仓认证配置失败导致集群部署失败 | 合并到 [FM-DEPLOY-019](../knowledge-pack/failure-modes/FM-DEPLOY-019-PRIVATE-REGISTRY-AUTH-CONFIG-MISSING.md) |
| 11 | 管理集群误删除后业务集群失去管理能力 | 暂缓：只有恢复能力需求，尚无已验证的重新纳管流程。 |
| 12 | 3 master 非高可用部署失败 | 合并到 [FM-DEPLOY-004](../knowledge-pack/failure-modes/FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER.md) |
| 13 | 静态 Pod 默认参数与 extraArgs 重复 | 记录为 [static-pod-extra-args-precedence](../knowledge-pack/knowledge/static-pod-extra-args-precedence.md) |
| 14 | Calico 失败但集群仍显示 Healthy | 合并到 [FM-DEPLOY-047](../knowledge-pack/failure-modes/FM-DEPLOY-047-ADDON-HEALTH-CHECK-MISMATCH.md) |
| 15 | 自定义证书文件未由 Ansible 放置 | 作为排除条件补充到 [FM-DEPLOY-003](../knowledge-pack/failure-modes/FM-DEPLOY-003-CUSTOM-CERT-CONFIG-IGNORED.md) |
| 16 | 历史 Machine 残留使新扩容节点被跳过 | 新增 [FM-DEPLOY-054](../knowledge-pack/failure-modes/FM-DEPLOY-054-STALE-MACHINE-RESOURCE-BLOCKS-SCALEOUT.md) |
| 17 | 证书链场景 ServiceAccount CA 错误 | 合并到 [FM-DEPLOY-049](../knowledge-pack/failure-modes/FM-DEPLOY-049-CERTIFICATE-CHAIN-ROOT-CA-MISMATCH.md) |
| 18 | phaseStatus 并发缩短导致 controller 越界 | 合并到 [FM-DEPLOY-048](../knowledge-pack/failure-modes/FM-DEPLOY-048-PHASESTATUS-CONCURRENT-MUTATION-PANIC.md) |
| 19 | 默认启动未使用且未授权的二进制源服务 | 合并到 [minimize-bootstrap-service-exposure](../knowledge-pack/rules/minimize-bootstrap-service-exposure.md) |
| 20 | HA 集群 admin.conf 指向单个 master 而非 F5 | 新增 [FM-DEPLOY-055](../knowledge-pack/failure-modes/FM-DEPLOY-055-ADMIN-KUBECONFIG-BYPASSES-HA-ENDPOINT.md) |
| 21 | stop/start containerd、kubelet 后控制面组件重启 | 暂缓：明确记录无定位日志，无法区分正常重建和故障机制。 |
| 22 | kubelet 配置丢失，加回后需重启机器才生效 | 暂缓：无定位日志，文件丢失与未重载根因均未确认。 |
| 23 | reset 后残留 apiserver 进程占用 6443 | 合并到 [clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) 和 [failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md) |
| 24 | reset 后默认 kubeconfig 残留且安装未覆盖 | 合并到 [clean-host-environment-prerequisites](../knowledge-pack/rules/clean-host-environment-prerequisites.md) 和 [failed-install-cleanup-and-retry](../knowledge-pack/workflows/failed-install-cleanup-and-retry.md)；权限根因仍为推测。 |

### 现网问题记录表

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 3 | 慢节点 agent 未就绪时 launcher 已被删除 | 新增 [FM-DEPLOY-056](../knowledge-pack/failure-modes/FM-DEPLOY-056-LAUNCHER-REMOVED-BEFORE-AGENT-READY.md) |
| 4 | 3 master 非 HA endpoint 与初始化节点不一致 | 合并到 [FM-DEPLOY-004](../knowledge-pack/failure-modes/FM-DEPLOY-004-NONHA-CONTROL-PLANE-ORDER.md) |
| 5 | 部署耗时增加 20 分钟 | 暂缓：根因在行内外部脚本，openFuyao 时间线正常。 |
| 6 | F5 地址与引导集群不通导致部署失败 | 合并到 [node-network-diagnosis](../knowledge-pack/workflows/node-network-diagnosis.md) |

### Sheet1 任务跟踪表中的问题项

| 行 | 问题摘要 | 处置 |
|---:|---|---|
| 16 | v26.03 四类问题闭环汇总 | 暂缓：一行合并多个问题且没有独立根因，已有明确条目应从原始问题单归档。 |
| 18 | Calico 3.31.3 在麒麟 V10 与部分海光 CPU 上段错误 | 新增 [FM-DEPLOY-057](../knowledge-pack/failure-modes/FM-DEPLOY-057-CALICO-SEGFAULT-ON-KYLIN-GLIBC.md) |
| 21 | 多次部署 HA 集群后 APIServer 连接超时 | 暂缓：只有初步现象，没有超时链路和根因。 |
| 34 | 存量测试定位到九个问题 | 暂缓：具体问题只存在于不可访问的外部材料，本行无法独立审核。 |
| 38 | bkeagent 过早切换监听使后置操作长期 Running | 新增 [FM-DEPLOY-058](../knowledge-pack/failure-modes/FM-DEPLOY-058-AGENT-LISTENER-SWITCH-INTERRUPTS-POSTACTION.md) |
| 100 | 南网镜像导入问题 | 暂缓：等待伙伴配合定位，缺少症状和根因。 |
| 118 | v26.03-rc.3 升级 v26.03 失败 | 暂缓：仅记录“需定位”，没有错误和根因。 |

## 分类原则

- 同一故障机制的重复记录合并，并保留多个来源行。
- 环境前置条件、发布约束进入 Rule；多步诊断与恢复进入 Workflow；兼容性和历史规格进入 Knowledge。
- 根因未定位、只有一次性恢复动作、明确重复或来源冲突的记录不强行生成 Failure Mode。
- 暂缓和跳过不删除原始资料，也不代表问题不重要，只表示当前不具备可复用知识的证据条件。
