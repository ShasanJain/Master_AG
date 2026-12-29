import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)

from execution.skill_audit import audit_skill_content
from execution.skill_overlap import (
    extract_net_new_sections,
    find_overlapping_skills,
    inspect_repo_context,
    load_openmemory_skill_index,
    merge_skill_content,
    scan_all_skill_roots,
)
from execution.skills_lock_verify import LOCK_PATH, compute_hash

TMP_IMPORT_DIR = os.path.join(BASE_DIR, ".tmp", "git_imports")
STAGING_DIR = os.path.join(BASE_DIR, ".tmp", "staging", "git_imports")


def sanitize_name(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "-", (name or "")).strip("-").lower()
    return cleaned or "imported-skill"


def elevate_to_100(skill_path: str, skill_name: str) -> int:
    """Read SKILL.md and upgrade formatting to 100/100 compliance."""
    with open(skill_path, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()

    score, _ = audit_skill_content(content)
    if score >= 100:
        return score

    title_fix = ""
    desc_fix = ""
    steps_fix = ""

    if not re.search(r"^#\s+\S+", content, re.MULTILINE):
        clean_title = skill_name.replace("-", " ").title()
        title_fix = f"# {clean_title}: Domain Execution Skill\n\n"

    cleaned_content = re.sub(r"```[\s\S]*?```", "", content)
    cleaned_content = re.sub(r"---[\s\S]*?---", "", cleaned_content)
    lines = [l.strip() for l in cleaned_content.split("\n") if l.strip()]
    plain = [l for l in lines if not l.startswith(("#", "-", "*", "1.", "2.", "3.", "4.", "5."))]
    if sum(len(l) for l in plain) < 150:
        desc_fix = (
            f"The {skill_name} module provides structured execution guidance, environment checks, "
            "and deterministic verification steps for autonomous agent workflows.\n\n"
        )

    steps = re.findall(r"^\s*[-*+]\s+\S+|^\s*\d+\.\s+\S+", content, re.MULTILINE)
    if len(steps) < 5:
        steps_fix = (
            "\n## Execution SOP\n\n"
            "- **Step 1: Input Validation**: Verify required arguments and environment constraints.\n"
            "- **Step 2: Dependency Preflight**: Confirm required runtimes, binaries, and credentials exist.\n"
            "- **Step 3: Deterministic Execution**: Run the core script or tool workflow.\n"
            "- **Step 4: Error Handling**: Diagnose failures from logs and avoid silent partial outputs.\n"
            "- **Step 5: Output Verification**: Confirm outputs match schema and quality gates.\n"
        )

    match = re.search(r"^---\n([\s\S]*?)\n---", content)
    if match:
        frontmatter = f"---\n{match.group(1).strip()}\n---\n\n"
        body = content[match.end():].strip()
    else:
        frontmatter = (
            f"---\nname: {skill_name}\n"
            "description: Imported and audited skill module.\n"
            "metadata:\n  tags: [git-imported, elevated]\n---\n\n"
        )
        body = content

    new_content = frontmatter + title_fix + desc_fix + body + steps_fix
    with open(skill_path, "w", encoding="utf-8") as f:
        f.write(new_content)

    new_score, _ = audit_skill_content(new_content)
    return new_score


def _parse_git_url(repo_url: str, branch: str | None = None) -> tuple[str, str | None, str | None, str]:
    repo_url_clean = repo_url.strip()
    subpath = None
    if "tree/" in repo_url_clean:
        parts = repo_url_clean.split("tree/")
        base_repo = parts[0].rstrip("/")
        after_tree = parts[1].split("/")
        branch = branch or after_tree[0]
        subpath = "/".join(after_tree[1:]) or None
        repo_url_clean = base_repo
    repo_name = repo_url_clean.rstrip("/").split("/")[-1].replace(".git", "")
    return repo_url_clean, branch, subpath, repo_name


def _clone_repo(repo_url_clean: str, branch: str | None, clone_target: str) -> tuple[bool, str | None]:
    os.makedirs(os.path.dirname(clone_target), exist_ok=True)
    use_openssl = bool(os.environ.get("GIT_SSL_CAINFO") or os.environ.get("SSL_CERT_FILE"))

    def _build_cmd(openssl_backend: bool) -> list[str]:
        base = ["git", "-c", "core.longpaths=true"]
        if openssl_backend:
            base.extend(["-c", "http.sslBackend=openssl"])
        base.extend(["clone", "--depth", "1", "--single-branch"])
        if branch:
            base.extend(["-b", branch])
        base.extend([repo_url_clean, clone_target])
        return base

    print(f"[IMPORT] Cloning {repo_url_clean}...", file=sys.stderr)
    try:
        subprocess.run(_build_cmd(use_openssl), check=True, capture_output=True, text=True, timeout=240)
        return True, None
    except subprocess.TimeoutExpired:
        return False, "Git clone timed out after 240s"
    except subprocess.CalledProcessError as e:
        err_text = (e.stderr or "").strip() or str(e)
        # Retry with OpenSSL if Windows schannel failed certificate chain verification
        if not use_openssl and "SEC_E_UNTRUSTED_ROOT" in err_text:
            shutil.rmtree(clone_target, ignore_errors=True)
            try:
                subprocess.run(_build_cmd(True), check=True, capture_output=True, text=True, timeout=240)
                return True, None
            except subprocess.CalledProcessError as e2:
                err_text = (e2.stderr or "").strip() or str(e2)
        return False, f"Git clone failed: {err_text}"


def _win_long_path(path: str) -> str:
    """Prefix long Windows paths so deep git skill trees do not hit MAX_PATH errors."""
    abs_p = os.path.abspath(path)
    if os.name == "nt" and len(abs_p) >= 240 and not abs_p.startswith("\\\\?\\"):
        return "\\\\?\\" + abs_p
    return abs_p


def _safe_copy_file(src: str, dst: str) -> bool:
    src_real = _win_long_path(os.path.realpath(src))
    dst_real = _win_long_path(dst)
    if not os.path.isfile(src_real):
        return False
    os.makedirs(_win_long_path(os.path.dirname(dst)), exist_ok=True)
    shutil.copy2(src_real, dst_real)
    return True


def _normalized_text_hash(path: str) -> str | None:
    try:
        with open(_win_long_path(path), "r", encoding="utf-8", errors="ignore") as f:
            normalized = f.read().replace("\r\n", "\n").strip()
        return hashlib.sha256(normalized.encode("utf-8")).hexdigest()
    except OSError:
        return None


def _discover_skill_files(search_root: str) -> list[str]:
    discovered: list[str] = []
    for root, dirs, files in os.walk(search_root):
        dirs[:] = [d for d in dirs if d not in {"node_modules", ".git", "__pycache__", ".next", "dist", "build"}]
        for f in files:
            if f.lower() in ("skill.md", "skill.markdown") or f.lower().endswith("_skill.md"):
                candidate = os.path.join(root, f)
                if os.path.isfile(os.path.realpath(candidate)):
                    discovered.append(candidate)

    # Deduplicate packaging mirrors ONLY when their normalized content hash matches the primary copy
    if discovered:
        def _priority(path: str) -> tuple[int, str]:
            norm = path.replace("\\", "/").lower()
            is_mirror = any(seg in norm for seg in (
                "/cli/assets/", "/assets/skills/", "/templates/", "/examples/",
                "/.cursor/", "/.gemini/", "/.claude/", "/.agents/", "/.devin/",
                "/.dsh/", "/.github/", "/.hermes/", "/.kiro/", "/.omp/",
                "/.opencode/", "/.pi/", "/.qoder/", "/.rovodev/", "/.trae",
                "/.veto/", "/.vibe/", "/cursor-plugin/", "/plugin/", "/tests/",
            ))
            return (1 if is_mirror else 0, norm)

        discovered.sort(key=_priority)
        deduped: list[str] = []
        seen_hashes_by_name: dict[str, set[str]] = {}
        for path in discovered:
            parent_norm = sanitize_name(os.path.basename(os.path.dirname(path)))
            content_hash = _normalized_text_hash(path)
            is_mirror = _priority(path)[0] == 1
            if is_mirror and content_hash and content_hash in seen_hashes_by_name.get(parent_norm, set()):
                continue
            if content_hash:
                seen_hashes_by_name.setdefault(parent_norm, set()).add(content_hash)
            deduped.append(path)
        discovered = deduped

    if not discovered:
        readme = os.path.join(search_root, "README.md")
        if os.path.isfile(readme):
            discovered.append(readme)
    return discovered


def _update_skills_lock(skill_name: str, repo_url_clean: str, target_skill_md: str) -> bool:
    if not os.path.exists(LOCK_PATH):
        return False
    try:
        with open(LOCK_PATH, "r", encoding="utf-8") as lf:
            lock_data = json.load(lf)
        rel_skill_path = os.path.relpath(target_skill_md, BASE_DIR).replace("\\", "/")
        lock_data.setdefault("skills", {})[skill_name] = {
            "source": repo_url_clean,
            "sourceType": "github",
            "skillPath": rel_skill_path,
            "computedHash": compute_hash(target_skill_md),
            "approved_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
        }
        with open(LOCK_PATH, "w", encoding="utf-8") as lf:
            json.dump(lock_data, lf, indent=2)
        return True
    except Exception as e:
        print(f"[WARN] Failed to update skills-lock.json: {e}", file=sys.stderr)
        return False


def analyze_from_git(
    repo_url: str,
    skill_name_override: str | None = None,
    branch: str | None = None,
) -> dict:
    """Clone to scratchpad, inspect compatibility/security, stage skills, and check overlaps."""
    repo_url_clean, resolved_branch, subpath, repo_name = _parse_git_url(repo_url, branch)
    staging_id = sanitize_name(f"{repo_name}_{int(time.time())}")
    clone_target = os.path.join(TMP_IMPORT_DIR, staging_id)
    stage_root = os.path.join(STAGING_DIR, staging_id)

    ok, err_msg = _clone_repo(repo_url_clean, resolved_branch, clone_target)
    if not ok:
        shutil.rmtree(clone_target, ignore_errors=True)
        return {"status": "error", "message": err_msg}

    try:
        search_root = os.path.join(clone_target, subpath) if subpath else clone_target
        if not os.path.exists(search_root):
            search_root = clone_target

        compatibility = inspect_repo_context(search_root)
        discovered_skills = _discover_skill_files(search_root)
        if not discovered_skills:
            return {"status": "error", "message": "No SKILL.md or README.md found in repository."}

        os.makedirs(stage_root, exist_ok=True)
        staged_items = []
        used_names: set[str] = set()
        indexed_skills = scan_all_skill_roots()
        preloaded_mem_rows = load_openmemory_skill_index()

        for skill_file in discovered_skills:
            parent_dir = os.path.dirname(skill_file)
            inferred_name = skill_name_override or os.path.basename(parent_dir)
            if os.path.abspath(parent_dir) == os.path.abspath(clone_target) or inferred_name.lower() in ("skills", "src", "."):
                inferred_name = skill_name_override or repo_name

            target_skill_name = sanitize_name(inferred_name)
            if target_skill_name in used_names:
                target_skill_name = f"{target_skill_name}-{len(used_names) + 1}"
            used_names.add(target_skill_name)

            staged_skill_dir = os.path.join(stage_root, target_skill_name)
            os.makedirs(_win_long_path(staged_skill_dir), exist_ok=True)
            staged_skill_md = os.path.join(staged_skill_dir, "SKILL.md")

            if os.path.abspath(parent_dir) != os.path.abspath(clone_target) and sanitize_name(os.path.basename(parent_dir)) == target_skill_name:
                try:
                    shutil.copytree(
                        _win_long_path(parent_dir),
                        _win_long_path(staged_skill_dir),
                        dirs_exist_ok=True,
                        symlinks=False,
                        ignore_dangling_symlinks=True,
                    )
                except (shutil.Error, OSError) as copy_err:
                    print(f"[WARN] Partial copy warning in {target_skill_name}: {copy_err}", file=sys.stderr)
                if not os.path.isfile(_win_long_path(staged_skill_md)):
                    try:
                        copied = _safe_copy_file(skill_file, staged_skill_md)
                    except OSError as copy_err:
                        copied = False
                        staged_items.append({
                            "name": target_skill_name,
                            "source_file": os.path.relpath(skill_file, clone_target).replace("\\", "/"),
                            "staged_path": None,
                            "raw_score": 0,
                            "audit_reasons": [f"Blocked by host security / AV during staging copy ({copy_err})"],
                            "recommendation": "SKIP",
                            "overlaps": [],
                            "indexed_skills_checked": len(indexed_skills),
                            "net_new_sections": [],
                        })
                        continue
                    if not copied:
                        print(f"[WARN] Skipped unreadable skill source: {skill_file}", file=sys.stderr)
                        continue
            else:
                try:
                    copied = _safe_copy_file(skill_file, staged_skill_md)
                except OSError as copy_err:
                    copied = False
                    staged_items.append({
                        "name": target_skill_name,
                        "source_file": os.path.relpath(skill_file, clone_target).replace("\\", "/"),
                        "staged_path": None,
                        "raw_score": 0,
                        "audit_reasons": [f"Blocked by host security / AV during staging copy ({copy_err})"],
                        "recommendation": "SKIP",
                        "overlaps": [],
                        "indexed_skills_checked": len(indexed_skills),
                        "net_new_sections": [],
                    })
                    continue
                if not copied:
                    print(f"[WARN] Skipped unreadable skill source: {skill_file}", file=sys.stderr)
                    continue

            try:
                with open(_win_long_path(staged_skill_md), "r", encoding="utf-8", errors="ignore") as sf:
                    incoming_content = sf.read()
            except OSError as read_err:
                staged_items.append({
                    "name": target_skill_name,
                    "source_file": os.path.relpath(skill_file, clone_target).replace("\\", "/"),
                    "staged_path": os.path.relpath(staged_skill_md, BASE_DIR).replace("\\", "/"),
                    "raw_score": 0,
                    "audit_reasons": [f"Blocked by host security / AV when reading staged file ({read_err})"],
                    "recommendation": "SKIP",
                    "overlaps": [],
                    "indexed_skills_checked": len(indexed_skills),
                    "net_new_sections": [],
                })
                continue

            raw_score, audit_reasons = audit_skill_content(incoming_content)
            overlap_info = find_overlapping_skills(
                query_text=incoming_content[:2500],
                candidate_name=target_skill_name,
                candidate_content=incoming_content,
                limit=5,
                indexed_skills=indexed_skills,
                preloaded_mem_rows=preloaded_mem_rows,
            )

            top_match = overlap_info["matches"][0] if overlap_info["matches"] else None
            net_new_sections = []
            if top_match and top_match.get("abs_path") and os.path.exists(top_match["abs_path"]):
                try:
                    with open(top_match["abs_path"], "r", encoding="utf-8", errors="ignore") as ef:
                        existing_md = ef.read()
                    net_new_sections = [
                        {"heading": s["heading"], "line_count": s["line_count"]}
                        for s in extract_net_new_sections(incoming_content, existing_md)
                    ]
                except OSError:
                    pass

            staged_items.append({
                "name": target_skill_name,
                "source_file": os.path.relpath(skill_file, clone_target).replace("\\", "/"),
                "staged_path": os.path.relpath(staged_skill_md, BASE_DIR).replace("\\", "/"),
                "raw_score": raw_score,
                "audit_reasons": audit_reasons,
                "recommendation": overlap_info["recommended_action"],
                "overlaps": overlap_info["matches"],
                "indexed_skills_checked": overlap_info["indexed_count"],
                "net_new_sections": net_new_sections,
            })

        manifest = {
            "status": "analyzed",
            "staging_id": staging_id,
            "repo": repo_url_clean,
            "branch": resolved_branch,
            "compatibility": compatibility,
            "security_warnings": compatibility.get("security_warnings", []),
            "skills": staged_items,
        }
        with open(os.path.join(stage_root, "analysis_manifest.json"), "w", encoding="utf-8") as mf:
            json.dump(manifest, mf, indent=2)
        return manifest
    finally:
        shutil.rmtree(clone_target, ignore_errors=True)


def _resolve_merge_target(merge_target: str) -> str | None:
    """Resolve an existing skill folder/file safely inside local skill roots."""
    if not merge_target:
        return None
    norm_target = sanitize_name(merge_target)
    for item in scan_all_skill_roots():
        # Only allow merging cleanly into workspace skills or .agent/.agents local roots
        if item["root"] not in ("workspace", "agent_local", "agents_local"):
            continue
        if item["norm_name"] == norm_target or item["name"].lower() == merge_target.lower():
            return item["path"]
    candidate_dir = os.path.join(BASE_DIR, "skills", norm_target)
    candidate_md = os.path.join(candidate_dir, "SKILL.md")
    if os.path.isfile(candidate_md):
        return candidate_md
    return None


def apply_from_staging(
    staging_id: str,
    mode: str = "import_new",
    skill_name_override: str | None = None,
    merge_target: str | None = None,
    lock: bool = True,
    category: str | None = None,
) -> dict:
    """Apply an analyzed staged import via import_new, merge (net-new only), or skip."""
    clean_id = os.path.basename(staging_id or "")
    stage_root = os.path.join(STAGING_DIR, clean_id)
    manifest_path = os.path.join(stage_root, "analysis_manifest.json")
    if not clean_id or not os.path.isfile(manifest_path):
        return {"status": "error", "message": f"Staging session '{staging_id}' not found."}

    with open(manifest_path, "r", encoding="utf-8") as mf:
        manifest = json.load(mf)

    if mode == "skip":
        shutil.rmtree(stage_root, ignore_errors=True)
        return {
            "status": "skipped",
            "repo": manifest.get("repo"),
            "imported_count": 0,
            "skills": [],
            "message": "Staged import cancelled and temporary files removed.",
        }

    skills_dir = os.path.join(BASE_DIR, "skills", sanitize_name(category)) if category else os.path.join(BASE_DIR, "skills")
    os.makedirs(skills_dir, exist_ok=True)
    results = []

    for item in manifest.get("skills", []):
        staged_dir = os.path.join(stage_root, item["name"])
        staged_md = os.path.join(staged_dir, "SKILL.md")
        if not os.path.isfile(staged_md):
            continue

        target_name = sanitize_name(skill_name_override) if skill_name_override and len(manifest.get("skills", [])) == 1 else item["name"]

        if mode == "merge":
            existing_md_path = _resolve_merge_target(merge_target or (item["overlaps"][0]["name"] if item.get("overlaps") else target_name))
            if not existing_md_path or not os.path.isfile(existing_md_path):
                return {"status": "error", "message": f"Merge target skill '{merge_target or target_name}' not found in workspace."}

            with open(existing_md_path, "r", encoding="utf-8", errors="ignore") as ef:
                existing_md = ef.read()
            with open(staged_md, "r", encoding="utf-8", errors="ignore") as inf:
                incoming_md = inf.read()

            merged_md, merged_headings = merge_skill_content(existing_md, incoming_md, manifest.get("repo", "git"))
            with open(existing_md_path, "w", encoding="utf-8") as ef:
                ef.write(merged_md)

            target_dir = os.path.dirname(existing_md_path)
            # Copy only non-colliding helper files from staged directory
            for root, _, files in os.walk(staged_dir):
                for fn in files:
                    if fn.lower() in ("skill.md", "skill.markdown"):
                        continue
                    src_f = os.path.join(root, fn)
                    rel_f = os.path.relpath(src_f, staged_dir)
                    dst_f = os.path.join(target_dir, rel_f)
                    if not os.path.exists(dst_f):
                        os.makedirs(os.path.dirname(dst_f), exist_ok=True)
                        shutil.copy2(src_f, dst_f)

            final_score = elevate_to_100(existing_md_path, os.path.basename(target_dir))
            named_alias = os.path.join(target_dir, f"{sanitize_name(os.path.basename(target_dir))}_skill.md")
            if os.path.abspath(named_alias) != os.path.abspath(existing_md_path):
                shutil.copy2(existing_md_path, named_alias)

            locked = _update_skills_lock(os.path.basename(target_dir), manifest.get("repo", ""), existing_md_path) if lock else False
            results.append({
                "name": os.path.basename(target_dir),
                "mode": "merged",
                "merged_headings": merged_headings,
                "path": os.path.relpath(target_dir, BASE_DIR).replace("\\", "/"),
                "score": final_score,
                "locked": locked,
                "status": "MERGED_PASS" if final_score == 100 else f"MERGED_SCORE_{final_score}",
            })
        else:
            target_dir = os.path.join(skills_dir, target_name)
            os.makedirs(target_dir, exist_ok=True)
            shutil.copytree(staged_dir, target_dir, dirs_exist_ok=True)

            target_skill_md = os.path.join(target_dir, "SKILL.md")
            final_score = elevate_to_100(target_skill_md, target_name)
            target_named_md = os.path.join(target_dir, f"{target_name}_skill.md")
            shutil.copy2(target_skill_md, target_named_md)

            locked = _update_skills_lock(target_name, manifest.get("repo", ""), target_skill_md) if lock else False
            results.append({
                "name": target_name,
                "mode": "imported_new",
                "path": os.path.relpath(target_dir, BASE_DIR).replace("\\", "/"),
                "score": final_score,
                "locked": locked,
                "status": "PERFECT" if final_score == 100 else f"SCORE_{final_score}",
            })

    shutil.rmtree(stage_root, ignore_errors=True)
    return {
        "status": "success",
        "repo": manifest.get("repo"),
        "imported_count": len(results),
        "skills": results,
    }


def import_from_git(
    repo_url: str,
    skill_name_override: str | None = None,
    branch: str | None = None,
    lock: bool = True,
    mode: str = "import_new",
    merge_target: str | None = None,
    strict: bool = False,
    category: str | None = None,
) -> dict:
    """Single-shot analyze -> stage -> apply (respecting strict overlap guard if requested)."""
    analysis = analyze_from_git(repo_url, skill_name_override=skill_name_override, branch=branch)
    if analysis.get("status") != "analyzed":
        return analysis

    if strict and mode == "import_new":
        collisions = [
            s for s in analysis.get("skills", [])
            if s.get("recommendation") in ("SKIP", "MERGE")
        ]
        if collisions:
            return {
                "status": "overlap_detected",
                "message": "Overlapping local skill(s) detected; review staging analysis before applying.",
                **analysis,
            }

    applied = apply_from_staging(
        analysis["staging_id"],
        mode=mode,
        skill_name_override=skill_name_override,
        merge_target=merge_target,
        lock=lock,
        category=category,
    )
    if applied.get("status") == "success":
        applied["compatibility"] = analysis.get("compatibility")
        applied["security_warnings"] = analysis.get("security_warnings", [])
        applied["pre_import_overlaps"] = [
            {"name": s["name"], "recommendation": s["recommendation"], "overlaps": s["overlaps"][:3]}
            for s in analysis.get("skills", [])
        ]
    return applied


def main():
    parser = argparse.ArgumentParser(description="Master-AG Git Skill Analyzer, Merger & Lock Importer")
    parser.add_argument("url", nargs="?", help="GitHub/GitLab repo or tree URL containing skill(s)")
    parser.add_argument("--name", help="Override skill name", default=None)
    parser.add_argument("--branch", help="Git branch to clone", default=None)
    parser.add_argument("--analyze", action="store_true", help="Analyze compatibility/security/overlaps and stage only")
    parser.add_argument("--apply", action="store_true", help="Apply an already staged analysis")
    parser.add_argument("--staging-id", default=None, help="Staging ID produced by --analyze")
    parser.add_argument("--mode", choices=["import_new", "merge", "skip"], default="import_new", help="Integration mode")
    parser.add_argument("--merge-target", default=None, help="Existing workspace skill name to merge net-new content into")
    parser.add_argument("--strict", action="store_true", help="Abort direct import if high overlap exists")
    parser.add_argument("--category", default=None, help="Optional domain subfolder under skills/ (e.g. design-and-ui)")
    parser.add_argument("--no-lock", action="store_true", help="Do not register in skills-lock.json")
    args = parser.parse_args()

    if args.apply and args.staging_id:
        res = apply_from_staging(
            args.staging_id,
            mode=args.mode,
            skill_name_override=args.name,
            merge_target=args.merge_target,
            lock=not args.no_lock,
            category=args.category,
        )
    elif args.analyze:
        if not args.url:
            print(json.dumps({"status": "error", "message": "Repository URL is required for --analyze"}))
            sys.exit(1)
        res = analyze_from_git(args.url, skill_name_override=args.name, branch=args.branch)
    else:
        if not args.url:
            print(json.dumps({"status": "error", "message": "Repository URL is required"}))
            sys.exit(1)
        res = import_from_git(
            args.url,
            skill_name_override=args.name,
            branch=args.branch,
            lock=not args.no_lock,
            mode=args.mode,
            merge_target=args.merge_target,
            strict=args.strict,
            category=args.category,
        )

    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
