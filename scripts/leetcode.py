"""
整理 LeetCode 解題紀錄，存成 data/leetcode.json，給興趣頁的 LeetCode 區塊用。

資料來源：
- LeetCode 公開的 GraphQL（不用登入）：解題數、難度分布、標籤統計、提交日曆、每題的題名 / 難度 / 標籤
- GitHub 上的 myLeetCode repo：哪些題目有程式碼（檔名就是題號，例如 2913.cpp），
  以及檔案開頭註解裡自己寫的說明（全部選填）：
      /*
       * @approach 雜湊表：邊走邊查 target - x 有沒有出現過
       * @complexity O(n) / O(n)
       * @note 一開始寫成兩層迴圈，後來才想到用 map
       */

題目資料查過就存在 json 裡，下次只查新的題目。GitHub Action 每天跑一次（.github/workflows/leetcode.yml），
本機也可以跑：  python scripts/leetcode.py
"""
import json
import os
import re
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

LC_USER = "i6bpDvBt7B"  # LeetCode 的帳號名稱（個人頁網址 leetcode.com/u/<這個>）
GH_REPO = "partner0487/myLeetCode"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "leetcode.json"
FIELDS = ("approach", "complexity", "note")  # 檔案註解裡認得的 @欄位


def post_graphql(query, variables=None):
    """LeetCode 的 GraphQL；一次查太多東西會被擋（403），所以每個查詢分開送，失敗就等一下重試"""
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    for attempt in range(4):
        req = urllib.request.Request("https://leetcode.com/graphql", data=body, headers={
            "Content-Type": "application/json",
            "Referer": f"https://leetcode.com/u/{LC_USER}/",
            "User-Agent": "Mozilla/5.0",
        })
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
            if data.get("errors"):
                raise RuntimeError(data["errors"])
            return data["data"]
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))


def github(url, raw=False):
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json"})
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token and "api.github.com" in url:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace") if raw else json.load(r)


def profile():
    d = post_graphql("""query($u:String!){matchedUser(username:$u){
        profile{ranking}
        submitStats{acSubmissionNum{difficulty count submissions} totalSubmissionNum{difficulty count submissions}}}
        allQuestionsCount{difficulty count}}""", {"u": LC_USER})
    stats = d["matchedUser"]["submitStats"]
    solved = {x["difficulty"].lower(): x["count"] for x in stats["acSubmissionNum"]}
    ac = next(x["submissions"] for x in stats["acSubmissionNum"] if x["difficulty"] == "All")
    total = next(x["submissions"] for x in stats["totalSubmissionNum"] if x["difficulty"] == "All")
    return {
        "solved": solved,
        "questions": {x["difficulty"].lower(): x["count"] for x in d["allQuestionsCount"]},
        "ranking": d["matchedUser"]["profile"]["ranking"],
        "submissions": total,
        "acceptance": round(ac / total * 100, 1) if total else None,
    }


def tags():
    d = post_graphql("""query($u:String!){matchedUser(username:$u){tagProblemCounts{
        advanced{tagName tagSlug problemsSolved} intermediate{tagName tagSlug problemsSolved}
        fundamental{tagName tagSlug problemsSolved}}}}""", {"u": LC_USER})
    out = []
    for level, items in d["matchedUser"]["tagProblemCounts"].items():
        out += [{"name": t["tagName"], "slug": t["tagSlug"], "level": level, "count": t["problemsSolved"]}
                for t in items if t["problemsSolved"]]
    return sorted(out, key=lambda t: (-t["count"], t["name"]))


def calendar():
    """每天的提交次數 {"2026-08-25": 3, ...}；LeetCode 一次只給一年，每個有活動的年份各查一次"""
    q = """query($u:String!,$y:Int){matchedUser(username:$u){userCalendar(year:$y){
        activeYears streak totalActiveDays submissionCalendar}}}"""
    first = post_graphql(q, {"u": LC_USER, "y": None})["matchedUser"]["userCalendar"]
    days = {}
    for year in first["activeYears"]:
        cal = post_graphql(q, {"u": LC_USER, "y": year})["matchedUser"]["userCalendar"]
        for ts, n in json.loads(cal["submissionCalendar"]).items():
            day = datetime.fromtimestamp(int(ts), timezone.utc).date().isoformat()  # LeetCode 用 UTC 的日期
            days[day] = days.get(day, 0) + n
    return {"days": dict(sorted(days.items())), "maxStreak": first["streak"], "activeDays": first["totalActiveDays"]}


def question(qid, cache):
    if qid in cache:
        return cache[qid]
    d = post_graphql("""query($k:String){questionList(categorySlug:"",limit:5,skip:0,filters:{searchKeywords:$k}){
        data{questionFrontendId title titleSlug difficulty topicTags{name slug}}}}""", {"k": qid})
    for q in d["questionList"]["data"]:
        if q["questionFrontendId"] == qid:
            cache[qid] = {"title": q["title"], "slug": q["titleSlug"], "difficulty": q["difficulty"],
                          "tags": [t["name"] for t in q["topicTags"]]}
            return cache[qid]
    print(f"  找不到題號 {qid}")
    return None


def notes(source):
    """讀檔案開頭註解裡的 @approach / @complexity / @note"""
    head = source[:3000]
    out = {}
    for field in FIELDS:
        m = re.search(rf"@{field}[ \t]+(.+)", head)
        if m:
            out[field] = m.group(1).strip().rstrip("*/").strip()
    return out


def problems(cache):
    tree = github(f"https://api.github.com/repos/{GH_REPO}/git/trees/HEAD?recursive=1")
    files = sorted((m.group(1), item["path"]) for item in tree["tree"]
                   if item["type"] == "blob" and (m := re.fullmatch(r"(?:.*/)?(\d+)\.cpp", item["path"])))
    out = []
    for qid, path in sorted(files, key=lambda f: int(f[0])):
        q = question(qid, cache)
        if not q:
            continue
        src = github(f"https://raw.githubusercontent.com/{GH_REPO}/HEAD/{path}", raw=True)
        out.append({"id": int(qid), **q, "code": f"https://github.com/{GH_REPO}/blob/main/{path}", **notes(src)})
    return out


def main():
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    cache = {str(p["id"]): {k: p[k] for k in ("title", "slug", "difficulty", "tags")} for p in old.get("problems", [])}
    data = {
        "username": LC_USER,
        **profile(),
        "tags": tags(),
        "calendar": calendar(),
        "problems": problems(cache),
    }
    # 沒有「更新時間」欄位：資料沒變就不會產生新的 commit
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(data['problems'])} 題有程式碼，LeetCode 上共解 {data['solved']['all']} 題 → {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
