#!/usr/bin/env python3
"""Build a deterministic association graph from Failure Mode frontmatter."""

from __future__ import annotations

import argparse
import hashlib
import re
from collections import defaultdict
from datetime import date
from pathlib import Path
from typing import Any

import yaml


FRONTMATTER = re.compile(r"^---\s*\n(.*?)\n---\s*\n", re.DOTALL)
GENERIC_KEYWORDS = {
    "安装",
    "部署",
    "失败",
    "异常",
    "节点",
    "集群",
    "状态",
    "问题",
}


def as_strings(value: Any) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list):
        value = [value]
    return sorted({str(item).strip() for item in value if str(item).strip()})


def read_failure_mode(path: Path, pack_root: Path) -> tuple[dict[str, Any], bytes]:
    raw = path.read_bytes()
    text = raw.decode("utf-8")
    match = FRONTMATTER.match(text)
    if not match:
        raise ValueError(f"{path} has no YAML frontmatter")

    data = yaml.safe_load(match.group(1))
    metadata = data.get("metadata", {})
    classification = data.get("classification", {})
    confidence = classification.get("confidence", {})
    scope = data.get("scope", {})
    retrieval = data.get("retrieval", {})

    failure_mode = {
        "id": metadata["id"],
        "title": metadata["title"],
        "status": metadata.get("status", "draft"),
        "path": path.relative_to(pack_root).as_posix(),
        "category": classification.get("category", "unspecified"),
        "confidence": confidence.get("level", "unspecified"),
        "summary": data.get("summary", ""),
        "facets": {
            "lifecycle": as_strings(scope.get("lifecycle")),
            "components": as_strings(scope.get("components")),
            "repositories": as_strings(scope.get("repositories")),
            "deploymentModes": as_strings(scope.get("deploymentModes")),
            "versions": as_strings(scope.get("versions")),
            "keywords": as_strings(retrieval.get("keywords")),
        },
    }
    return failure_mode, raw


def overlap(left: dict[str, Any], right: dict[str, Any], key: str) -> list[str]:
    return sorted(set(left["facets"][key]) & set(right["facets"][key]))


def relation(left: dict[str, Any], right: dict[str, Any]) -> dict[str, Any] | None:
    shared = {
        "repositories": overlap(left, right, "repositories"),
        "components": overlap(left, right, "components"),
        "lifecycle": overlap(left, right, "lifecycle"),
        "deploymentModes": overlap(left, right, "deploymentModes"),
        "versions": overlap(left, right, "versions"),
        "keywords": [
            word
            for word in overlap(left, right, "keywords")
            if word not in GENERIC_KEYWORDS and len(word) >= 2
        ],
    }

    score = 0
    score += min(len(shared["repositories"]) * 6, 12)
    score += min(len(shared["components"]) * 4, 12)
    score += min(len(shared["lifecycle"]) * 3, 9)
    score += min(len(shared["deploymentModes"]) * 2, 4)
    score += min(len(shared["versions"]) * 3, 6)
    score += min(len(shared["keywords"]), 2)

    same_category = left["category"] == right["category"]
    if same_category:
        score += 1

    reasons = {key: value for key, value in shared.items() if value}
    if same_category:
        reasons["category"] = [left["category"]]

    return {
        "id": right["id"],
        "score": score,
        "reasons": reasons,
    }


def build_indexes(failure_modes: list[dict[str, Any]]) -> dict[str, dict[str, list[str]]]:
    indexes: dict[str, defaultdict[str, list[str]]] = {
        "lifecycle": defaultdict(list),
        "components": defaultdict(list),
        "repositories": defaultdict(list),
        "deploymentModes": defaultdict(list),
        "versions": defaultdict(list),
    }
    for failure_mode in failure_modes:
        for index_name, values in failure_mode["facets"].items():
            if index_name not in indexes:
                continue
            for value in values:
                indexes[index_name][value].append(failure_mode["id"])

    return {
        name: {
            key: sorted(ids)
            for key, ids in sorted(values.items())
        }
        for name, values in indexes.items()
    }


def build_graph(pack_root: Path, top_k: int, minimum_score: int) -> dict[str, Any]:
    failure_mode_dir = pack_root / "failure-modes"
    failure_modes: list[dict[str, Any]] = []
    digest = hashlib.sha256()

    for path in sorted(failure_mode_dir.glob("FM-*.md")):
        failure_mode, raw = read_failure_mode(path, pack_root)
        failure_modes.append(failure_mode)
        digest.update(path.name.encode("utf-8"))
        digest.update(b"\0")
        digest.update(raw)
        digest.update(b"\0")

    ids = [item["id"] for item in failure_modes]
    if len(ids) != len(set(ids)):
        raise ValueError("Failure Mode IDs must be unique")

    edge_count = 0
    for source in failure_modes:
        related = []
        for target in failure_modes:
            if source["id"] == target["id"]:
                continue
            candidate = relation(source, target)
            if candidate and candidate["score"] >= minimum_score:
                related.append(candidate)
        related.sort(key=lambda item: (-item["score"], item["id"]))
        source["relatedFailureModes"] = related[:top_k]
        edge_count += len(source["relatedFailureModes"])

    indexes = build_indexes(failure_modes)
    return {
        "apiVersion": "knowledge.openfuyao.io/v1alpha1",
        "kind": "FailureModeGraph",
        "metadata": {
            "name": "openfuyao-install-deploy-failure-mode-graph",
            "version": "0.1.0",
            "status": "draft",
            "generatedAt": date.today().isoformat(),
            "sourceDigest": f"sha256:{digest.hexdigest()}",
        },
        "semantics": {
            "edgeType": "candidate-association",
            "causal": False,
            "description": (
                "邻接关系表示两个 Failure Mode 值得联合检查，不表示已确认因果关系。"
                "正式结论必须读取原 FM 并结合目标代码、配置、日志或测试验证。"
            ),
            "scoreWeights": {
                "sharedRepository": 6,
                "sharedComponent": 4,
                "sharedLifecycle": 3,
                "sharedDeploymentMode": 2,
                "sharedVersion": 3,
                "sharedKeyword": 1,
                "sameCategory": 1,
            },
            "minimumScore": minimum_score,
            "maxNeighborsPerFailureMode": top_k,
        },
        "statistics": {
            "failureModeCount": len(failure_modes),
            "directedAssociationCount": edge_count,
            "lifecycleCount": len(indexes["lifecycle"]),
            "componentCount": len(indexes["components"]),
            "repositoryCount": len(indexes["repositories"]),
            "deploymentModeCount": len(indexes["deploymentModes"]),
            "versionCount": len(indexes["versions"]),
        },
        "indexes": indexes,
        "failureModes": failure_modes,
    }


def parse_args() -> argparse.Namespace:
    script_dir = Path(__file__).resolve().parent
    default_pack = script_dir.parent / "knowledge-pack"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack-root", type=Path, default=default_pack)
    parser.add_argument(
        "--output",
        type=Path,
        default=default_pack / "references" / "failure-mode-graph.yaml",
    )
    parser.add_argument("--top-k", type=int, default=6)
    parser.add_argument("--minimum-score", type=int, default=4)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    pack_root = args.pack_root.resolve()
    output = args.output.resolve()
    graph = build_graph(pack_root, args.top_k, args.minimum_score)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        yaml.safe_dump(
            graph,
            allow_unicode=True,
            sort_keys=False,
            width=120,
        ),
        encoding="utf-8",
    )
    print(
        f"generated {output} with "
        f"{graph['statistics']['failureModeCount']} Failure Modes and "
        f"{graph['statistics']['directedAssociationCount']} directed associations"
    )


if __name__ == "__main__":
    main()
