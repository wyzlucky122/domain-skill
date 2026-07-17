# 安装流程

本文通过流程图简要介绍openFuyao Cluster API安装流程。

**图 1** 安装流程图

![安装流程图](figures/installation_process.png)

**表 1** 安装流程图说明

| 流程 | 说明 |
| :--- | :--- |
| 安装须知 |Cluster API安装前需要准备的环境以及相关配置，安装过程中请用户根据实际情况进行规划，详情请参见[安装须知](../installation_guide/before_you_start.md)。 |
| 安装包完整性校验 | 获取到安装包后需要对安装包内容完整性进行检查，详情请参见[安装包完整性校验](../installation_guide/installation_package_integrity_verification.md)。 |
| 在线安装引导集群 |通过在线方式安装引导集群，详情请参见[在线安装引导集群](../installation_guide/online_bootstrap_cluster_installation.md)。|
| 离线安装引导集群 |通过离线方式安装引导集群，详情请参见[离线安装引导集群](../installation_guide/offline_bootstrap_cluster_installation.md)。|
| 管理面安装业务集群 |推荐操作。通过openFuyao管理面安装业务集群，详情请参见[管理面安装业务集群](../installation_guide/service_cluster_installation_on_the_management_plane.md)。|
| Linux后端安装业务集群 |通过Linux后端安装业务集群，详情请参见[Linux后端安装业务集群](../installation_guide/service_cluster_deployment_guide_(linux_backend).md)。|
| 离线组件增量安装（可选） |可选操作。离线环境下安装业务集群后，增量安装新的扩展组件，详情请参见[离线组件增量安装](../installation_guide/offline_incremental_component_installation.md)。|
