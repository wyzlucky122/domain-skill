/******************************************************************
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 ******************************************************************/

package dagexec

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/agiledragon/gomonkey/v2"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/runtime"
	ctrl "sigs.k8s.io/controller-runtime"
	"sigs.k8s.io/controller-runtime/pkg/client"
	"sigs.k8s.io/controller-runtime/pkg/client/fake"

	confv1beta1 "gopkg.openfuyao.cn/cluster-api-provider-bke/api/bkecommon/v1beta1"
	bkev1beta1 "gopkg.openfuyao.cn/cluster-api-provider-bke/api/capbke/v1beta1"
	"gopkg.openfuyao.cn/cluster-api-provider-bke/pkg/mergecluster"
	"gopkg.openfuyao.cn/cluster-api-provider-bke/pkg/phaseframe"
	"gopkg.openfuyao.cn/cluster-api-provider-bke/pkg/topology"
)

func TestRequeueAwareError(t *testing.T) {
	res, requeue := RequeueAwareError(nil)
	assert.False(t, requeue)
	assert.Equal(t, ctrl.Result{}, res)

	res, requeue = RequeueAwareError(errors.New("retry"))
	assert.True(t, requeue)
	assert.Equal(t, ctrl.Result{}, res)
}

func TestSchedulerMarkComponentCompleted(t *testing.T) {
	patches := gomonkey.NewPatches()
	defer patches.Reset()

	synced := false
	patches.ApplyFunc(mergecluster.SyncStatusUntilComplete, func(_ client.Client, _ *bkev1beta1.BKECluster, _ ...mergecluster.PatchFunc) error {
		synced = true
		return nil
	})

	sched := NewScheduler(Config{})
	node := &topology.ComponentNode{Name: "kubelet", Version: "v1.32.0"}
	bc := &bkev1beta1.BKECluster{
		ObjectMeta: metav1.ObjectMeta{Name: "c", Namespace: "ns"},
		Status: confv1beta1.BKEClusterStatus{
			DeclarativeUpgrade: &confv1beta1.DeclarativeUpgradeStatus{TargetVersion: "v2"},
		},
	}
	scheme := runtime.NewScheme()
	require.NoError(t, bkev1beta1.AddToScheme(scheme))
	phaseCtx := phaseframe.NewReconcilePhaseCtx(context.Background()).
		SetBKECluster(bc).
		SetClient(fake.NewClientBuilder().WithScheme(scheme).WithObjects(bc).WithStatusSubresource(bc).Build())

	require.NoError(t, sched.markComponentCompleted(phaseCtx, node))
	assert.True(t, synced)
	assert.NoError(t, sched.markComponentCompleted(nil, node))
}

func TestSchedulerMarkComponentFailed(t *testing.T) {
	patches := gomonkey.NewPatches()
	defer patches.Reset()

	var lastErr string
	patches.ApplyFunc(mergecluster.SyncStatusUntilComplete, func(_ client.Client, bc *bkev1beta1.BKECluster, fns ...mergecluster.PatchFunc) error {
		copy := bc.DeepCopy()
		for _, fn := range fns {
			fn(copy)
		}
		if copy.Status.DeclarativeUpgrade != nil {
			lastErr = copy.Status.DeclarativeUpgrade.LastError
		}
		return nil
	})

	sched := NewScheduler(Config{})
	node := &topology.ComponentNode{Name: "etcd", Version: "3.5.0"}
	bc := &bkev1beta1.BKECluster{
		ObjectMeta: metav1.ObjectMeta{Name: "c", Namespace: "ns"},
		Status: confv1beta1.BKEClusterStatus{
			DeclarativeUpgrade: &confv1beta1.DeclarativeUpgradeStatus{TargetVersion: "v2"},
		},
	}
	scheme := runtime.NewScheme()
	require.NoError(t, bkev1beta1.AddToScheme(scheme))
	phaseCtx := phaseframe.NewReconcilePhaseCtx(context.Background()).
		SetBKECluster(bc).
		SetClient(fake.NewClientBuilder().WithScheme(scheme).WithObjects(bc).WithStatusSubresource(bc).Build())

	require.NoError(t, sched.markComponentFailed(phaseCtx, node, errors.New("upgrade failed")))
	assert.Contains(t, lastErr, "upgrade failed")
	assert.NoError(t, sched.markComponentFailed(phaseCtx, node, nil))
	assert.NoError(t, sched.markComponentFailed(nil, node, errors.New("ignored")))
}

func TestSchedulerShouldSkipComponent(t *testing.T) {
	sched := NewScheduler(Config{})
	bc := &bkev1beta1.BKECluster{
		ObjectMeta: metav1.ObjectMeta{Name: "c", Namespace: "ns"},
		Status: confv1beta1.BKEClusterStatus{
			DeclarativeUpgrade: &confv1beta1.DeclarativeUpgradeStatus{
				TargetVersion: "v2",
				Completed: []confv1beta1.DeclarativeUpgradeComponentRecord{{
					Name:        "kubelet",
					Version:     "v1.32.0",
					CompletedAt: metav1.NewTime(time.Now()),
				}},
			},
		},
	}
	phaseCtx := phaseframe.NewReconcilePhaseCtx(context.Background()).SetBKECluster(bc)
	node := &topology.ComponentNode{Name: "kubelet", Version: "v1.32.0"}
	assert.True(t, sched.shouldSkipComponent(phaseCtx, node))
	assert.False(t, sched.shouldSkipComponent(phaseCtx, &topology.ComponentNode{Name: "etcd", Version: "3.5.0"}))
	assert.False(t, sched.shouldSkipComponent(nil, node))
}
