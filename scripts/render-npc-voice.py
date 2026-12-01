import base64
import io
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig


def render(voice, config, phrase):
    spoken = re.sub(r"\bCOP ([0-9,]+)", r"\1 Colombian pesos", phrase)
    with io.BytesIO() as buffer:
        with wave.open(buffer, "wb") as wav:
            voice.synthesize_wav(spoken, wav, config)
        result = subprocess.run(
            [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin",
                "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "24k",
                "-map_metadata", "-1", "-id3v2_version", "0", "-write_xing", "0",
                "-f", "mp3", "pipe:1",
            ],
            input=buffer.getvalue(),
            stdout=subprocess.PIPE,
            check=True,
        )
    return base64.b64encode(result.stdout).decode("ascii")


def main():
    model, source = map(Path, sys.argv[1:])
    voice = PiperVoice.load(model)
    config = SynthesisConfig(noise_scale=0, noise_w_scale=0)
    phrases = json.loads(source.read_text(encoding="utf-8"))
    json.dump({phrase: render(voice, config, phrase) for phrase in phrases}, sys.stdout)


if __name__ == "__main__":
    main()
