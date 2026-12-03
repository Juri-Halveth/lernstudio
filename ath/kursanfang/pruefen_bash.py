"""Gezielte Gegenproben; Spielen benoetigt Python nicht. Aufruf: python -B pruefen_bash.py"""
import hashlib
import fcntl
import json
import os
import pty
import re
import struct
import subprocess
import tempfile
import termios
from pathlib import Path

SCRIPT = Path(__file__).with_name("leviathan-klasse.sh")
START = "printf 'Hallo!\\n'\n"
ANSWERS = "5\n3\n2\n5\n3\n2\n1\n4\n2\n8\n"


def require(ok, message):
    if not ok:
        raise AssertionError(message)


def run(state, text="", *args):
    return subprocess.run(["bash", str(SCRIPT), "--state", str(state), *args], input=text,
                          capture_output=True, text=True, timeout=15)


def main():
    checks = []
    with tempfile.TemporaryDirectory(prefix="halveth-classroom-") as temp:
        root = Path(temp)
        state = root / "Lernen mit Leerzeichen" / "fortschritt.state"
        demo = run(state, "", "--demo")
        require(demo.returncode == 0 and not state.exists(), "Demo saved progress")
        require("[Demoantwort]" in demo.stdout and "\x1b" not in demo.stdout, "Non-TTY output unsuitable")
        require("$((5 / 2)) = 2; $((5 % 2)) = 1 Rest." in demo.stdout, "Integer lesson mismatch")
        checks.append("demo_without_progress_and_plain_non_tty_output")

        practice = run(state, "falsch\nHilfe\n" + START + "4\n" + ANSWERS, "--no-animation", "--no-color")
        require(practice.returncode == 0 and state.read_text().endswith("completed=5\n"), "Full course not saved")
        require("Das passt noch nicht" in practice.stdout and "Kopiere printf" in practice.stdout, "Retry/help absent")
        checks.append("wrong_answer_help_retry_and_full_linear_course")

        status = run(state, "", "--status")
        complete = run(state)
        require(status.returncode == 0 and "5 von 5" in status.stdout, "Status mismatch")
        require(complete.returncode == 0 and "Alle fuenf" in complete.stdout and "Tippe genau" not in complete.stdout,
                "Completed course restart mismatch")
        checks.append("saved_completion_status")

        paused_state = root / "pause.state"
        paused = run(paused_state, START + "q\n")
        require(paused.returncode == 0 and paused_state.read_text().endswith("completed=1\n"), "Pause lost completed station")
        resumed = run(paused_state, ANSWERS)
        require(resumed.returncode == 0 and "Station 0" not in resumed.stdout and paused_state.read_text().endswith("completed=5\n"),
                "Resume failed")
        checks.append("pause_and_resume_after_completed_station")

        empty_state = root / "eof.state"
        eof = run(empty_state)
        require(eof.returncode == 0 and not empty_state.exists(), "EOF saved incomplete station")
        checks.append("eof_without_false_completion")

        marker = root / "must-not-exist"
        poisoned = root / "poison.state"
        bad = "HALVETH_LEARN_PROBE_V1\ncompleted=$(touch " + str(marker) + ")\n"
        poisoned.write_text(bad)
        rejected = run(poisoned, "", "--status")
        require(rejected.returncode == 2 and poisoned.read_text() == bad and not marker.exists(), "State was executed or overwritten")
        checks.append("malformed_state_rejected_and_preserved")

        untrusted = run(empty_state, "$(touch " + str(marker) + ")\nq\n")
        require(untrusted.returncode == 0 and not marker.exists() and not empty_state.exists(), "Learner text executed")
        checks.append("learner_input_is_data")

        transient = run(empty_state, START + ANSWERS, "--no-save")
        require(transient.returncode == 0 and not empty_state.exists(), "No-save wrote progress")
        checks.append("practice_without_saving")

        exported = root / "Meine Lernnotiz.json"
        packet_run = run(state, "", "--export", str(exported))
        require(packet_run.returncode == 0, packet_run.stderr)
        packet = json.loads(exported.read_text())
        require(packet["schema"] == "lernstudio.learning-packet.v1" and packet["publication"] == "LOCAL_DRAFT_ONLY"
                and packet["lessonId"] == "math-2-3", "Packet fields mismatch")
        original_bytes = exported.read_bytes()
        duplicate_export = run(state, "", "--export", str(exported))
        require(duplicate_export.returncode == 2 and exported.read_bytes() == original_bytes, "Export replaced file")
        checks.append("learning_note_export_and_no_overwrite")

        incomplete = root / "Noch keine Station.json"
        fresh_export = run(empty_state, "", "--export", str(incomplete))
        require(fresh_export.returncode == 0 and json.loads(incomplete.read_text())["lessonId"] is None, "Incomplete export implied completion")
        demo_export = run(state, "", "--demo", "--export", str(root / "demo.json"))
        require(demo_export.returncode == 2 and not (root / "demo.json").exists(), "Demo emitted evidence")
        checks.append("incomplete_note_and_demo_export_boundary")

        # Exercise real PTYs. A misleading COLUMNS variable must not overrule
        # their actual width; unknown width (0) requires ordinary lines.
        for width in (40, 80, 0):
            master, slave = pty.openpty()
            fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 24, width, 0, 0))
            env = dict(os.environ, TERM="xterm", NO_COLOR="", COLUMNS="9999")
            process = subprocess.Popen(["bash", str(SCRIPT), "--demo", "--state", str(empty_state)],
                                       stdin=slave, stdout=slave, stderr=slave, env=env)
            os.close(slave)
            chunks = []
            try:
                while True:
                    try:
                        chunk = os.read(master, 8192)
                    except OSError:
                        break
                    if not chunk:
                        break
                    chunks.append(chunk)
            finally:
                os.close(master)
            require(process.wait(timeout=15) == 0, "PTY demo failed")
            rendered = b"".join(chunks).decode("utf-8")
            plain = re.sub(r"\x1b\[[0-9;]*m", "", rendered.replace("\r\n", "\n"))
            frames = re.findall(r"\r([^\r\n]*)", plain)
            require("Schichten: 8" in plain and not empty_state.exists(), "PTY demo incomplete or saved")
            if width:
                require(frames and all(len(frame) < width for frame in frames), "Moving frame wrapped")
                require(("\rTeilungen:" in plain) == (width == 80), "Paper model width fallback failed")
            else:
                require(not frames, "Unknown width still used carriage-return animation")
            checks.append(f"pty_{width}_columns_no_wrapping_or_demo_progress")

    version = subprocess.run(["bash", "--version"], capture_output=True, text=True, check=True).stdout.splitlines()[0]
    print(json.dumps({"passed": len(checks), "checks": checks, "bash": version,
                      "script_sha256": hashlib.sha256(SCRIPT.read_bytes()).hexdigest(),
                      "scope": "Linux subprocess and PTY; no new Windows/Git Bash or macOS run; no claim of comprehension or certification"},
                     ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
