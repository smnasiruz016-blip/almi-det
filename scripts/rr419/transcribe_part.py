# RR-419 DET-11 · the listen check's ears, in parallel: worker K of N transcribes every N-th clip of jobs.json that is not already in
# scripts/rr419/transcripts.json, with offline faster-whisper (CPU, no network), into its own file _work/transcripts.partK.json.
# merge with: python -I scripts/rr419/transcribe_part.py --merge N
#   python -I scripts/rr419/transcribe_part.py scripts/rr419/_work/jobs.json K N [--model small]
import json, os, sys
os.environ.setdefault("HF_HUB_OFFLINE", "1")

MAIN = os.path.join("scripts", "rr419", "transcripts.json")
WORK = os.path.join("scripts", "rr419", "_work")

def merge(n):
    out = json.load(open(MAIN, encoding="utf-8")) if os.path.exists(MAIN) else {"model": "faster-whisper small", "clips": {}}
    for k in range(n):
        p = os.path.join(WORK, f"transcripts.part{k}.json")
        if os.path.exists(p):
            out["clips"].update(json.load(open(p, encoding="utf-8"))["clips"])
    out["clips"] = dict(sorted(out["clips"].items()))
    json.dump(out, open(MAIN, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"merged: {len(out['clips'])} clips")

def main():
    if sys.argv[1] == "--merge":
        return merge(int(sys.argv[2]))
    from faster_whisper import WhisperModel
    jobs = json.load(open(sys.argv[1], encoding="utf-8"))
    k, n = int(sys.argv[2]), int(sys.argv[3])
    name = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "small"
    done = json.load(open(MAIN, encoding="utf-8"))["clips"] if os.path.exists(MAIN) else {}
    part = os.path.join(WORK, f"transcripts.part{k}.json")
    out = json.load(open(part, encoding="utf-8")) if os.path.exists(part) else {"model": f"faster-whisper {name}", "clips": {}}
    model = WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)
    for i, j in enumerate(jobs):
        if i % n != k or j["key"] in done or j["key"] in out["clips"]:
            continue
        segs, _ = model.transcribe(j["file"], language="en", beam_size=5, vad_filter=False)
        out["clips"][j["key"]] = " ".join(s.text.strip() for s in segs)
        json.dump(out, open(part, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"  heard {j['key']}", flush=True)
    print(f"worker {k}/{n}: {len(out['clips'])} clips")

main()
