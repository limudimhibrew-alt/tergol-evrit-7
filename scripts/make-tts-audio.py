"""Makes the site's audio files once, slowly, within the free voice quota.

Reads tts-items.json, asks the site's own server (/api/tts) for each missing text,
saves it as MP3 in OUT_DIR, and commits to the tts-audio branch as it goes.
Safe to stop and rerun: texts that already have a file are skipped.
"""
import json, os, subprocess, sys, time, urllib.request, urllib.error

SERVER = os.environ.get('TTS_SERVER', 'https://tergol-evrit-grade7.onrender.com')
VOICE = os.environ.get('TTS_VOICE', 'noa')
OUT_DIR = sys.argv[2] if len(sys.argv) > 2 else 'tts'
LIMIT = int(os.environ.get('TTS_LIMIT', '100000'))
DEADLINE = time.time() + float(os.environ.get('TTS_MINUTES', '330')) * 60
items = json.load(open(sys.argv[1]))
os.makedirs(OUT_DIR, exist_ok=True)


def post(lines):
    body = json.dumps({'voiceProfile': VOICE, 'lines': [{'text': l['t'], 'voice': l['v']} for l in lines]}).encode()
    req = urllib.request.Request(SERVER + '/api/tts', body, {'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return 200, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as e:  # server asleep or network hiccup
        return 0, str(e).encode()


def commit(msg):
    subprocess.run(['git', '-C', OUT_DIR + '/..', 'add', '-A'], check=True)
    if subprocess.run(['git', '-C', OUT_DIR + '/..', 'diff', '--cached', '--quiet']).returncode:
        subprocess.run(['git', '-C', OUT_DIR + '/..', 'commit', '-q', '-m', msg], check=True)
        subprocess.run(['git', '-C', OUT_DIR + '/..', 'push', '-q', 'origin', 'HEAD:tts-audio'], check=True)


def write_manifest():
    have = sorted(f[:-4] for f in os.listdir(OUT_DIR) if f.endswith('.mp3'))
    json.dump({'voice': VOICE, 'ids': have}, open(os.path.join(OUT_DIR, 'manifest.json'), 'w'))
    return len(have)


# wake the server (free hosting sleeps)
for _ in range(20):
    try:
        urllib.request.urlopen(SERVER + '/api/health', timeout=60).read()
        break
    except Exception:
        time.sleep(10)

todo = [i for i in items if not os.path.exists(os.path.join(OUT_DIR, i['id'] + '.mp3'))][:LIMIT]
print(f'{len(items)} texts, {len(todo)} still need audio', flush=True)
made, busy_in_a_row = 0, 0
for item in todo:
    if time.time() > DEADLINE:
        break
    while True:
        status, data = post(item['lines'])
        if status == 429:
            busy_in_a_row += 1
            try:
                wait = int(json.loads(data).get('retryAfter', 30))
            except Exception:
                wait = 30
            if busy_in_a_row > 30:  # quota for today is used up
                break
            time.sleep(wait + 3)
            continue
        break
    if busy_in_a_row > 30:
        print('Daily quota reached; will continue on the next run.')
        break
    if status != 200:
        print('skip', item['id'], status, data[:120], flush=True)
        time.sleep(5)
        continue
    busy_in_a_row = 0
    try:
        mp3 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-ac', '1', '-b:a', '48k', '-f', 'mp3', 'pipe:1'],
                             input=data, capture_output=True, check=True).stdout
    except Exception as e:
        print('convert failed', item['id'], e, flush=True)
        continue
    open(os.path.join(OUT_DIR, item['id'] + '.mp3'), 'wb').write(mp3)
    made += 1
    if made % 15 == 0:
        n = write_manifest()
        commit(f'Audio: {n}/{len(items)} texts')
n = write_manifest()
commit(f'Audio: {n}/{len(items)} texts')
print(f'made {made}; {n}/{len(items)} texts have audio')
