# RR-476 · renders every clip of _work/jobs.json with the free Edge voices (edge-tts: no key, no account, no cost). One line per clip, the
# text exactly as written, saved as Edge sends it (24 kHz, mono, 48 kbit/s mp3), four at a time. A clip already rendered from the same text
# and voice is kept. Writes _work/rendered.json (text, voice, bytes, seconds).
#   python -I scripts/rr476/render_audio.py scripts/rr476/_work/jobs.json
import asyncio, hashlib, json, os, sys
import edge_tts, av

def seconds(path):
    with av.open(path) as c:
        return round(float(c.duration / 1_000_000), 2) if c.duration else 0.0

async def main():
    jobs_path = sys.argv[1]
    jobs = json.load(open(jobs_path, encoding="utf-8"))
    out_path = os.path.join(os.path.dirname(jobs_path), "rendered.json")
    done = json.load(open(out_path, encoding="utf-8")) if os.path.exists(out_path) else {}
    gate, failed = asyncio.Semaphore(4), []

    async def one(j):
        l = j["lines"][0]
        want = hashlib.sha256(f"{l['voice']}|{l['text']}".encode()).hexdigest()
        if done.get(j["key"], {}).get("from") == want and os.path.exists(j["file"]):
            return
        async with gate:
            os.makedirs(os.path.dirname(j["file"]), exist_ok=True)
            err = None
            for attempt in range(5):
                try:
                    await edge_tts.Communicate(l["text"], l["voice"]).save(j["file"])
                    if os.path.getsize(j["file"]) > 0:
                        done[j["key"]] = {"from": want, "voice": l["voice"], "bytes": os.path.getsize(j["file"]), "durationSec": seconds(j["file"])}
                        json.dump(done, open(out_path, "w", encoding="utf-8"), indent=1)
                        if len(done) % 50 == 0:
                            print(f"{len(done)} clips", flush=True)
                        return
                except Exception as e:
                    err = e
                await asyncio.sleep(2 + attempt * 4)
            failed.append(j["key"])
            print(f"FAILED {j['key']} {l['voice']}: {err!r}", flush=True)

    await asyncio.gather(*(one(j) for j in jobs))
    print(f"rendered {len(done)} of {len(jobs)}, {len(failed)} failed, {round(sum(x['durationSec'] for x in done.values()) / 60, 1)} min, {round(sum(x['bytes'] for x in done.values()) / 1e6, 1)} MB")
    sys.exit(1 if failed else 0)

asyncio.run(main())
